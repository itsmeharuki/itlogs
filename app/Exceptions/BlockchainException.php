<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Raised when the ledger cannot be reached or a transaction cannot be
 * anchored. Batch writes are transactional, so this rolls the whole operation
 * back rather than persisting a batch that was never anchored.
 */
final class BlockchainException extends RuntimeException
{
    public static function notConfigured(string $missing): self
    {
        return new self(
            "Besu is not fully configured: {$missing} is missing. ".
            'Run `node scripts/deploy_eggbatch.js` and check your .env blockchain settings.'
        );
    }

    public static function unreachable(string $rpcUrl, string $reason): self
    {
        return new self(
            "Could not reach the Besu node at {$rpcUrl} ({$reason}). ".
            'Start Besu and confirm the RPC HTTP API is enabled.'
        );
    }

    public static function callFailed(string $method, string $reason): self
    {
        return new self("Ledger call {$method} failed: {$reason}");
    }
}
