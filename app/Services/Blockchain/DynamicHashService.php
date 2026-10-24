<?php

namespace App\Services\Blockchain;

use App\Models\BatchInventory;
use App\Models\EggBatch;
use Illuminate\Support\Collection;

/**
 * Dynamically recomputes the canonical SHA-256 state hash of an egg batch
 * from LIVE database fields. No static hash is ever persisted in MySQL;
 * the computed value is compared against the anchor stored in the Besu ledger.
 *
 * Hash compatibility:
 *
 * - A lot held by a single holder (the common, whole-batch case) uses the
 *   original canonical form, so anchors written before quantity-based custody
 *   keep verifying — no false TAMPERED verdicts on existing production lots.
 *
 * - A lot that has been split across holders hashes its holdings positions
 *   (digest of "holder_id:quantity") together with the immutable static
 *   fields. Any direct tamper with a position quantity or holder breaks the
 *   comparison.
 */
final class DynamicHashService
{
    /**
     * Compute the canonical SHA-256 hash for a batch.
     *
     * @param  Collection<int, BatchInventory>|null  $positions
     */
    public function computeBatchHash(EggBatch $batch, ?Collection $positions = null): string
    {
        $positions ??= $batch->holdings()->get();

        $active = $positions
            ->filter(fn ($position): bool => (int) $position->quantity_trays > 0)
            ->map(fn ($position): array => [(int) $position->user_id, (int) $position->quantity_trays])
            ->sortBy(fn (array $position): string => $position[0].':'.$position[1])
            ->values();

        if ($active->count() <= 1) {
            return hash('sha256', $this->legacyCanonical($batch));
        }

        $positionsDigest = hash('sha256', $active
            ->map(fn (array $position): string => $position[0].':'.$position[1])
            ->implode('|'));

        $canonical = implode('|', [
            'split-v2',
            $positionsDigest,
            $batch->id,
            (string) $batch->farm_id,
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

    /**
     * Original pre-split canonical payload (pipe-delimited):
     * id|farm_id|current_owner_id|laying_date|laying_time_batch|shelf_life_days|
     * expiry_date|quantity_trays|total_egg_count|egg_grade|shell_quality|
     * flock_id|coop_number|hen_age_weeks|health_cert_no|status
     */
    private function legacyCanonical(EggBatch $batch): string
    {
        return implode('|', [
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
    }
}
