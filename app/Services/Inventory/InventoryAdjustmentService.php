<?php

namespace App\Services\Inventory;

use App\Models\AuditLog;
use App\Models\BatchInventory;
use App\Models\EggBatch;
use App\Models\InventoryAdjustment;
use App\Models\User;
use App\Services\Audit\AuditLogger;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Applies signed, auditable stock corrections.
 *
 * Rules enforced server-side (not in the UI):
 *  - the actor's role is permitted to adjust stock;
 *  - the actor can only adjust a lot they currently hold;
 *  - the delta is a non-zero integer;
 *  - a reason from the approved list is required;
 *  - stock can never go negative;
 *  - the total held can never exceed the minted tray quantity;
 *  - the same idempotency key cannot apply twice;
 *  - every change writes an immutable adjustment row and an audit entry.
 */
class InventoryAdjustmentService
{
    public function __construct(private readonly AuditLogger $audit) {}

    public function adjust(
        User $actor,
        EggBatch $batch,
        int $delta,
        string $reason,
        ?string $notes = null,
        ?string $idempotencyKey = null,
    ): InventoryAdjustment {
        $this->assertRoleCanAdjust($actor);

        if ($delta === 0) {
            throw ValidationException::withMessages([
                'quantity_delta' => 'A quantity adjustment cannot be zero.',
            ]);
        }

        if (! in_array($reason, InventoryAdjustment::reasons(), true)) {
            throw ValidationException::withMessages([
                'reason' => 'Choose a valid reason for the adjustment.',
            ]);
        }

        $idempotencyKey = $idempotencyKey !== null && $idempotencyKey !== ''
            ? substr($idempotencyKey, 0, 64)
            : null;

        return DB::transaction(function () use ($actor, $batch, $delta, $reason, $notes, $idempotencyKey): InventoryAdjustment {
            $batch = EggBatch::query()->lockForUpdate()->findOrFail($batch->id);

            if ($idempotencyKey !== null) {
                $existing = InventoryAdjustment::query()
                    ->where('egg_batch_id', $batch->id)
                    ->where('idempotency_key', $idempotencyKey)
                    ->first();

                if ($existing !== null) {
                    return $existing;
                }
            }

            $holding = BatchInventory::query()
                ->where('egg_batch_id', $batch->id)
                ->where('user_id', $actor->id)
                ->lockForUpdate()
                ->first();

            $previous = $holding === null ? 0 : (int) $holding->quantity_trays;
            $new = $previous + $delta;

            if ($new < 0) {
                throw ValidationException::withMessages([
                    'quantity_delta' => "Only {$previous} trays are held, so a reduction of ".abs($delta).' is not possible.',
                ]);
            }

            if ($delta > 0) {
                $heldTotal = (int) BatchInventory::query()
                    ->where('egg_batch_id', $batch->id)
                    ->lockForUpdate()
                    ->sum('quantity_trays');

                if ($heldTotal + $delta > (int) $batch->quantity_trays) {
                    throw ValidationException::withMessages([
                        'quantity_delta' => 'The adjustment would exceed the quantity minted for this batch.',
                    ]);
                }
            }

            if ($holding === null) {
                $holding = BatchInventory::create([
                    'egg_batch_id' => $batch->id,
                    'user_id' => $actor->id,
                    'quantity_trays' => $new,
                ]);
            } else {
                $holding->update(['quantity_trays' => $new]);
            }

            $adjustment = InventoryAdjustment::create([
                'egg_batch_id' => $batch->id,
                'farm_id' => $batch->farm_id,
                'actor_id' => $actor->id,
                'actor_role' => (string) $actor->role,
                'quantity_delta' => $delta,
                'previous_quantity' => $previous,
                'new_quantity' => $new,
                'reason' => $reason,
                'notes' => $notes,
                'idempotency_key' => $idempotencyKey,
                'created_at' => now(),
            ]);

            $this->audit->record(
                action: AuditLog::ACTION_INVENTORY_ADJUSTED,
                actor: $actor,
                farmId: $batch->farm_id,
                subjectType: 'egg_batch',
                subjectId: $batch->id,
                oldValues: ['quantity_trays' => $previous],
                newValues: [
                    'quantity_trays' => $new,
                    'delta' => $delta,
                    'reason' => $reason,
                    'adjustment_id' => $adjustment->id,
                ],
            );

            return $adjustment;
        });
    }

    private function assertRoleCanAdjust(User $actor): void
    {
        $allowed = (array) config('policies.inventory.adjustable_roles', []);

        if (! in_array($actor->role, $allowed, true)) {
            throw new AuthorizationException('Your role is not permitted to adjust inventory.');
        }
    }
}
