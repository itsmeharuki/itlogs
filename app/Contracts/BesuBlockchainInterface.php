<?php

namespace App\Contracts;

/**
 * Abstraction over the Hyperledger Besu ledger.
 *
 * All blockchain state reads/writes MUST flow through implementations of this
 * contract. Swap the binding in AppServiceProvider when connecting to a live
 * Besu node via web3.php - no domain code changes required.
 */
interface BesuBlockchainInterface
{
    /**
     * Anchor the initial batch mint to the ledger.
     *
     * @param  array<string, mixed>  $metadata
     */
    public function recordBatchCreation(string $batchId, string $stateHash, array $metadata = []): string;

    /**
     * Anchor a custody transfer (accepted / rejected) to the ledger.
     *
     * @param  array<string, mixed>  $metadata
     */
    public function recordTransfer(string $batchId, string $action, string $stateHash, array $metadata = []): string;

    /**
     * Anchor a regulatory recall to the ledger.
     *
     * @param  array<string, mixed>  $metadata
     */
    public function recordRecall(string $batchId, string $stateHash, array $metadata = []): string;

    /**
     * Retrieve the latest committed state hash for a batch.
     */
    public function getStateHash(string $batchId): ?string;

    /**
     * Retrieve the full transaction history recorded for a batch.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getTransactions(string $batchId): array;

    /**
     * Report whether the ledger node is reachable.
     */
    public function isHealthy(): bool;
}
