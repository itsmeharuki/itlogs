<?php

namespace App\Services\Blockchain;

use App\Models\EggBatch;

/**
 * Generates HMAC-signed tray label URLs that consumers scan to verify a batch.
 *
 * The signature is derived from APP_KEY so labels cannot be forged by parties
 * who do not know the application secret.
 */
final class QrCodeGeneratorService
{
    /**
     * Compute the HMAC-SHA256 signature for a batch id.
     */
    public function signatureFor(string $batchId): string
    {
        return hash_hmac('sha256', $batchId, (string) config('app.key'));
    }

    /**
     * Build the full consumer-facing trace URL: /trace/{id}?signature=...
     */
    public function traceUrl(EggBatch $batch): string
    {
        return route('trace.show', $batch).'?signature='.$this->signatureFor($batch->id);
    }

    /**
     * Verify an HMAC signature against a batch id (timing-safe).
     */
    public function verify(string $batchId, ?string $signature): bool
    {
        if ($signature === null || $signature === '') {
            return false;
        }

        return hash_equals($this->signatureFor($batchId), $signature);
    }
}
