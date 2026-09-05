<?php

namespace App\Services\Blockchain;

use App\Models\EggBatch;

/**
 * Dynamically recomputes the canonical SHA-256 state hash of an egg batch
 * from LIVE database fields. No static hash is ever persisted in MySQL;
 * the computed value is compared against the anchor stored in the Besu ledger.
 */
final class DynamicHashService
{
    /**
     * Compute the canonical SHA-256 hash for a batch.
     *
     * Every integrity-critical field participates so that ANY direct database
     * modification (grade, quantity, owner, status, dates, certs, flock
     * details) produces a mismatch against the ledger anchor.
     *
     * Canonical payload (pipe-delimited):
     * id|farm_id|current_owner_id|laying_date|laying_time_batch|shelf_life_days|
     * expiry_date|quantity_trays|total_egg_count|egg_grade|shell_quality|
     * flock_id|coop_number|hen_age_weeks|health_cert_no|status
     */
    public function computeBatchHash(EggBatch $batch): string
    {
        $canonical = implode('|', [
            $batch->id,
            (string) $batch->farm_id,
            (string) $batch->current_owner_id,
            $batch->laying_date->format('Y-m-d'),
            $batch->laying_time_batch->format('H:i'),
            (string) $batch->shelf_life_days,
            $batch->expiry_date->format('Y-m-d'),
            (string) $batch->quantity_trays,
            (string) $batch->total_egg_count,
            $batch->egg_grade,
            $batch->shell_quality,
            $batch->flock_id,
            $batch->coop_number,
            (string) $batch->hen_age_weeks,
            $batch->health_cert_no,
            $batch->status,
        ]);

        return hash('sha256', $canonical);
    }
}
