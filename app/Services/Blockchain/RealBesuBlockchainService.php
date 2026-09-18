<?php

namespace App\Services\Blockchain;

use App\Contracts\BesuBlockchainInterface;
use App\Exceptions\BlockchainException;
use JsonException;
use kornrunner\Ethereum\Transaction as RawTransaction;
use Web3\Contract;
use Web3\Contracts\Ethabi;
use Web3\Eth;
use Web3\Providers\HttpProvider;
use Web3\RequestManagers\HttpRequestManager;
use Web3\Utils;

/**
 * Live Hyperledger Besu implementation of the ledger contract.
 *
 * Besu does NOT support `eth_sendTransaction` — every state change must be
 * signed locally and submitted with `eth_sendRawTransaction`. Transactions are
 * therefore signed here with the funded account from config and sent to the
 * deployed EggBatch contract via web3.php.
 *
 * Nothing is ever silently swallowed: if the node is unreachable or a
 * transaction is rejected, a BlockchainException is raised so the surrounding
 * DB transaction rolls back instead of persisting an unanchored batch.
 *
 * web3.php dispatches JSON-RPC methods through __call(), which static analysis
 * cannot resolve, so the eth_* calls below are intentionally untyped to
 * PHPStan.
 */
final class RealBesuBlockchainService implements BesuBlockchainInterface
{
    private const ZERO_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

    /** keccak256 signatures of the contract's events, used to filter logs. */
    private const EVENT_TOPICS = [
        'BatchCreated(string,bytes32,address,uint256,string)',
        'BatchTransferred(string,bytes32,address,uint256,string)',
        'BatchRecalled(string,bytes32,address,string)',
    ];

    private Eth $eth;

    private Contract $contract;

    private string $toAddress;

    /**
     * @param  array<int, array<string, mixed>>  $abi
     */
    public function __construct(
        private readonly string $rpcUrl,
        private readonly int $chainId,
        private readonly string $fromAddress,
        private readonly string $privateKey,
        string $contractAddress,
        array $abi,
        private readonly int $timeout = 10,
        private readonly int $gasLimit = 2000000,
        private readonly int $receiptTimeout = 30,
    ) {
        if ($contractAddress === '') {
            throw BlockchainException::notConfigured('BLOCKCHAIN_CONTRACT_ADDRESS');
        }

        if ($abi === []) {
            throw BlockchainException::notConfigured('the EggBatch ABI');
        }

        if ($privateKey === '') {
            throw BlockchainException::notConfigured('BLOCKCHAIN_PRIVATE_KEY');
        }

        // HttpRequestManager defaults to a 1 second timeout, which is far too
        // short for a local node that is also mining.
        $provider = new HttpProvider(new HttpRequestManager($rpcUrl, $timeout));

        try {
            $abiJson = json_encode($abi, JSON_THROW_ON_ERROR);
        } catch (JsonException $e) {
            throw BlockchainException::notConfigured('a valid EggBatch ABI ('.$e->getMessage().')');
        }

        $this->eth = new Eth($provider);
        $this->contract = (new Contract($provider, $abiJson))->at($contractAddress);
        $this->toAddress = Utils::stripZero($contractAddress);
    }

    /**
     * Anchor the initial batch mint to the ledger.
     *
     * @param  array<string, mixed>  $metadata
     */
    public function recordBatchCreation(string $batchId, string $stateHash, array $metadata = []): string
    {
        return $this->send('createBatch', [
            $batchId,
            $this->toBytes32($stateHash),
            (string) (int) ($metadata['quantity_trays'] ?? 0),
            'MINTED',
        ]);
    }

    /**
     * Anchor a custody transfer (accepted / rejected) to the ledger.
     *
     * @param  array<string, mixed>  $metadata
     */
    public function recordTransfer(string $batchId, string $action, string $stateHash, array $metadata = []): string
    {
        return $this->send('transferBatch', [
            $batchId,
            $this->toBytes32($stateHash),
            (string) (int) ($metadata['quantity_trays'] ?? 0),
            $action,
        ]);
    }

    /**
     * Anchor a regulatory recall to the ledger.
     *
     * @param  array<string, mixed>  $metadata
     */
    public function recordRecall(string $batchId, string $stateHash, array $metadata = []): string
    {
        return $this->send('recallBatch', [
            $batchId,
            $this->toBytes32($stateHash),
            'RECALLED',
        ]);
    }

    /**
     * Read the latest anchored state hash for a batch.
     *
     * Returns the bare 64 character hex digest (no 0x prefix) so it can be
     * compared directly with PHP's hash('sha256', ...) output. Returns null
     * when the batch has never been anchored.
     */
    public function getStateHash(string $batchId): ?string
    {
        // The public trace page must still render while the node is down, so an
        // unreachable node yields no hash instead of an error page.
        // isHealthy() reports the outage and the batch shows as unverified.
        if (! $this->isHealthy()) {
            return null;
        }

        $result = $this->read('getBatchStateHash', [$batchId]);

        $hash = $this->normaliseBytes32($result[0] ?? null);

        return $hash === null || $hash === self::ZERO_HASH ? null : $hash;
    }

    /**
     * Every anchoring event recorded for a batch, oldest first.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getTransactions(string $batchId): array
    {
        // topics are positional: position 0 accepts any of the event
        // signatures, position 1 is the batch id (the first indexed param of
        // every event), so one query returns every anchoring event.
        $topics = [
            array_map(Utils::sha3(...), self::EVENT_TOPICS),
            Utils::sha3($batchId),
        ];

        $logs = null;
        $error = null;

        $this->eth->getLogs([
            'fromBlock' => '0x0',
            'toBlock' => 'latest',
            'address' => $this->contract->getToAddress(),
            'topics' => $topics,
        ], function ($err, $result) use (&$logs, &$error): void {
            $error = $err;
            $logs = $result;
        });

        if ($error !== null) {
            throw BlockchainException::callFailed('eth_getLogs', $this->errorMessage($error));
        }

        if (! is_array($logs)) {
            return [];
        }

        return array_map(fn ($log): array => [
            'tx_hash' => $log->transactionHash ?? null,
            'block_number' => $log->blockNumber ?? null,
            'log_index' => $log->logIndex ?? null,
            'event' => $log->topics[0] ?? null,
            'batch_id' => $batchId,
        ], $logs);
    }

    /**
     * Report whether the ledger node is reachable.
     *
     * Uses eth_blockNumber: unlike eth_coinbase this is guaranteed to hit the
     * node, so an unreachable node cannot be reported as healthy. web3.php
     * formats the result as a BigInteger, and leaves it null when the call was
     * never dispatched, so a null result means the node did not answer.
     */
    public function isHealthy(): bool
    {
        $blockNumber = null;
        $error = null;

        $this->eth->blockNumber(function ($err, $result) use (&$blockNumber, &$error): void {
            $error = $err;
            $blockNumber = $result;
        });

        return $error === null && $blockNumber !== null;
    }

    /**
     * The account anchoring transactions, e.g. for display on a health page.
     */
    public function fromAddress(): string
    {
        return $this->fromAddress;
    }

    /**
     * ABI-encode a call, sign it locally, and submit it as a raw transaction.
     *
     * @param  array<int, mixed>  $params
     */
    private function send(string $method, array $params): string
    {
        $raw = $this->sign($this->encodeCall($method, $params));

        $hash = null;
        $error = null;

        $this->eth->sendRawTransaction('0x'.$raw, function ($err, $result) use (&$hash, &$error): void {
            $error = $err;
            $hash = $result;
        });

        if ($error !== null) {
            throw BlockchainException::callFailed($method, $this->errorMessage($error));
        }

        if (! is_string($hash) || $hash === '') {
            throw BlockchainException::callFailed($method, 'the node returned no transaction hash');
        }

        $this->confirm($hash, $method);

        return $hash;
    }

    /**
     * Wait until the anchoring transaction is mined.
     *
     * A hash alone proves nothing: the transaction may still be pending (so a
     * read right after it returns the previous state) or may have reverted. The
     * receipt settles both, and a reverted anchor is reported as a failure so
     * the surrounding DB transaction rolls back.
     */
    private function confirm(string $txHash, string $method): void
    {
        $deadline = microtime(true) + $this->receiptTimeout;

        while (microtime(true) < $deadline) {
            $receipt = null;
            $error = null;

            $this->eth->getTransactionReceipt($txHash, function ($err, $result) use (&$receipt, &$error): void {
                $error = $err;
                $receipt = $result;
            });

            if ($error !== null) {
                throw BlockchainException::callFailed('eth_getTransactionReceipt', $this->errorMessage($error));
            }

            if ($receipt !== null) {
                $status = $receipt->status ?? null;
                $normalised = is_object($status) && method_exists($status, 'toString')
                    ? $status->toString()
                    : (string) $status;

                if ($normalised === '0' || $normalised === '0x0') {
                    throw BlockchainException::callFailed(
                        $method,
                        "transaction {$txHash} reverted on chain (status 0)",
                    );
                }

                return;
            }

            usleep(500_000);
        }

        throw BlockchainException::callFailed(
            $method,
            "transaction {$txHash} was submitted but not mined within {$this->receiptTimeout}s",
        );
    }

    /**
     * Perform a read-only contract call.
     *
     * @param  array<int, mixed>  $params
     * @return array<int, mixed>
     */
    private function read(string $method, array $params): array
    {
        $result = null;
        $error = null;

        $this->contract->call(...[
            $method,
            ...$params,
            function ($err, $res) use (&$result, &$error): void {
                $error = $err;
                $result = $res;
            },
        ]);

        if ($error !== null) {
            throw BlockchainException::callFailed($method, $this->errorMessage($error));
        }

        return is_array($result) ? $result : [];
    }

    /**
     * Build the `0x`-less calldata for a contract method.
     *
     * @param  array<int, mixed>  $params
     */
    private function encodeCall(string $method, array $params): string
    {
        $function = null;

        foreach ($this->contract->getFunctions() as $candidate) {
            if (($candidate['name'] ?? null) === $method) {
                $function = $candidate;
                break;
            }
        }

        if ($function === null) {
            throw BlockchainException::callFailed($method, 'the method is not in the contract ABI');
        }

        /** @var Ethabi $ethabi */
        $ethabi = $this->contract->getEthabi();

        // encodeFunctionSignature() is 0x-prefixed while encodeParameters() is
        // not; both are stripped because the raw transaction carries the whole
        // payload without a 0x prefix.
        $selector = Utils::stripZero($ethabi->encodeFunctionSignature(Utils::jsonMethodToString($function)));
        $encoded = Utils::stripZero($ethabi->encodeParameters($function, $params));

        return $selector.$encoded;
    }

    /**
     * Sign calldata with the configured account.
     *
     * Gas is free on the development network, so the gas price is zero. Zero
     * values must be passed as "0" (not "00"): RLP encodes a leading-zero pair
     * as the byte 0x00, which Besu rejects as a non-canonical transaction.
     */
    private function sign(string $data): string
    {
        $transaction = new RawTransaction(
            dechex($this->nextNonce()),
            '0',
            dechex($this->gasLimit),
            $this->toAddress,
            '0',
            $data,
        );

        return $transaction->getRaw(Utils::stripZero($this->privateKey), $this->chainId);
    }

    /**
     * Next nonce for the signing account, counting pending transactions.
     */
    private function nextNonce(): int
    {
        $nonce = null;
        $error = null;

        $this->eth->getTransactionCount(
            $this->fromAddress,
            'pending',
            function ($err, $result) use (&$nonce, &$error): void {
                $error = $err;
                $nonce = $result;
            },
        );

        if ($error !== null) {
            throw BlockchainException::unreachable($this->rpcUrl, $this->errorMessage($error));
        }

        // web3.php formats the nonce as a phpseclib BigInteger.
        if (is_object($nonce) && method_exists($nonce, 'toString')) {
            return (int) $nonce->toString();
        }

        return (int) $nonce;
    }

    /**
     * Normalise the SHA-256 digest into the `bytes32` the contract expects.
     */
    private function toBytes32(string $stateHash): string
    {
        $hex = strtolower(Utils::stripZero($stateHash));

        if (! ctype_xdigit($hex) || strlen($hex) !== 64) {
            throw BlockchainException::callFailed(
                'encodeCall',
                "state hash must be a 64 character hex digest, got '{$stateHash}'",
            );
        }

        return '0x'.$hex;
    }

    /**
     * Convert a decoded contract value back into a bare hex digest.
     *
     * web3.php returns an all-zero bytes32 as the literal string "0".
     */
    private function normaliseBytes32(mixed $value): ?string
    {
        if (! is_string($value) || $value === '' || $value === '0') {
            return null;
        }

        $hex = strtolower(Utils::stripZero($value));

        if (! ctype_xdigit($hex)) {
            $hex = bin2hex($value);
        }

        return str_pad($hex, 64, '0', STR_PAD_LEFT);
    }

    private function errorMessage(mixed $error): string
    {
        return is_object($error) && method_exists($error, 'getMessage')
            ? $error->getMessage()
            : (string) $error;
    }
}
