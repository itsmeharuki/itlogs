<?php

namespace App\Services\Blockchain;

use App\Contracts\BesuBlockchainInterface;
use Illuminate\Support\Facades\Cache;

/**
 * Cache-backed mock of a Hyperledger Besu ledger.
 *
 * Committed transaction states are stored in the application cache with
 * deterministic 0x... transaction hashes so the full dynamic-verification
 * pipeline can be developed and demoed WITHOUT a live Besu RPC connection.
 * Swap the AppServiceProvider binding for a web3.php-backed implementation
 * when the real network is available.
 */
final class MockBesuBlockchainService implements BesuBlockchainInterface
{
    private const TTL_SECONDS = 31536000; // 1 year

    private const LEDGER_KEY_PREFIX = 'besu:ledger:';

    private const NONCE_KEY_PREFIX = 'besu:nonce:';

    /**
     * @param  array<string, mixed>  $metadata
     */
    public function recordBatchCreation(string $batchId, string $stateHash, array $metadata = []): string
    {
        return $this->commit($batchId, 'MINTED', $stateHash, $metadata);
    }

    /**
     * @param  array<string, mixed>  $metadata
     */
    public function recordTransfer(string $batchId, string $action, string $stateHash, array $metadata = []): string
    {
        return $this->commit($batchId, $action, $stateHash, $metadata);
    }

    /**
     * @param  array<string, mixed>  $metadata
     */
    public function recordRecall(string $batchId, string $stateHash, array $metadata = []): string
    {
        return $this->commit($batchId, 'RECALLED', $stateHash, $metadata);
    }

    public function getStateHash(string $batchId): ?string
    {
        $ledger = Cache::get($this->ledgerKey($batchId), []);

        if ($ledger === []) {
            return null;
        }

        $latest = end($ledger);

        return is_array($latest) ? $latest['state_hash'] : null;
    }

    public function getTransactions(string $batchId): array
    {
        return Cache::get($this->ledgerKey($batchId), []);
    }

    public function isHealthy(): bool
    {
        // Mock node is always reachable.
        return true;
    }

    /**
     * Append a deterministic transaction to the mock ledger.
     *
     * @param  array<string, mixed>  $metadata
     */
    private function commit(string $batchId, string $action, string $stateHash, array $metadata): string
    {
        $nonceKey = self::NONCE_KEY_PREFIX.$batchId;
        $nonce = (int) Cache::get($nonceKey, 0) + 1;

        Cache::put($nonceKey, $nonce, self::TTL_SECONDS);

        $txHash = '0x'.strtoupper(hash('sha256', $batchId.'|'.$action.'|'.$nonce));

        $ledger = Cache::get($this->ledgerKey($batchId), []);
        $ledger[] = [
            'tx_hash' => $txHash,
            'action' => $action,
            'state_hash' => $stateHash,
            'nonce' => $nonce,
            'committed_at' => now()->toIso8601String(),
            ...$metadata,
        ];

        Cache::put($this->ledgerKey($batchId), $ledger, self::TTL_SECONDS);

        return $txHash;
    }

    private function ledgerKey(string $batchId): string
    {
        return self::LEDGER_KEY_PREFIX.$batchId;
    }
}
