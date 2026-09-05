<?php

namespace App\Actions\Batch;

use App\Contracts\BesuBlockchainInterface;
use App\Exceptions\BatchTransferException;
use App\Models\BatchInventory;
use App\Models\CustodyLog;
use App\Models\EggBatch;
use App\Models\User;
use App\Services\Blockchain\DynamicHashService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

final class TransferCustodyAction
{
    public function __construct(
        private readonly DynamicHashService $hashService,
        private readonly BesuBlockchainInterface $besu,
    ) {}

    /**
     * Move a quantity of trays from the current holder to the receiving actor.
     *
     * This is the ONE custody-transfer workflow for every leg
     * (farm → distributor, distributor → retailer, farm → retailer). The
     * receiver scans the lot label; the backend resolves the physical source,
     * validates available quantity under a row lock, and moves the trays
     * atomically — inventory, ownership summary, ledger anchor and history log
     * all commit or none do.
     *
     * @param  array<string, mixed>  $metrics
     */
    public function accept(
        EggBatch $batch,
        User $receiver,
        string $nextStatus,
        array $metrics,
        ?int $quantityTrays = null,
        ?int $sourceUserId = null,
    ): EggBatch {
        return DB::transaction(function () use ($batch, $receiver, $nextStatus, $metrics, $quantityTrays, $sourceUserId): EggBatch {
            // Serialize concurrent transfers of the same lot: two scans racing
            // cannot both claim the same trays.
            $positions = $batch->holdings()
                ->with('user:id,name,role')
                ->lockForUpdate()
                ->get();

            $source = $this->resolveSource($batch, $positions, $nextStatus, $sourceUserId);
            $available = (int) $source->quantity_trays;
            $quantity = $quantityTrays ?? $available;

            if ($quantity <= 0) {
                throw new BatchTransferException("Batch {$batch->reference_code} has no trays available to transfer.");
            }

            if ($quantity > $available) {
                throw new BatchTransferException(
                    "Only {$available} trays of batch {$batch->reference_code} are available — you requested {$quantity}."
                );
            }

            // Source inventory decreases…
            $remaining = $available - $quantity;
            if ($remaining > 0) {
                $source->forceFill(['quantity_trays' => $remaining])->save();
            } else {
                $source->delete();
            }

            // …destination inventory increases (never creates new stock).
            $destination = BatchInventory::firstOrNew([
                'egg_batch_id' => $batch->id,
                'user_id' => $receiver->id,
            ]);
            $destination->quantity_trays = (int) $destination->quantity_trays + $quantity;
            $destination->save();

            // Ownership summary + lifecycle stage, derived from holdings.
            $freshPositions = $batch->holdings()->with('user:id,role')->get();
            $status = $this->deriveStatus($freshPositions);

            $batch->forceFill([
                'current_owner_id' => $receiver->id,
                'status' => $status,
            ])->save();

            $stateHash = $this->hashService->computeBatchHash($batch, $freshPositions);
            $txHash = $this->besu->recordTransfer($batch->id, CustodyLog::ACTION_ACCEPTED, $stateHash, [
                'from' => $source->user?->name ?? 'Farm',
                'to' => $receiver->name,
                'quantity_trays' => $quantity,
                'status' => $status,
            ]);

            $this->writeLog($batch, $source->user_id, $receiver->id, CustodyLog::ACTION_ACCEPTED, $quantity, $txHash, $metrics);

            return $batch->fresh(['farm', 'currentOwner', 'holdings.user:id,name,role', 'custodyLogs']);
        });
    }

    /**
     * Reject a batch during pickup. Ownership and inventory stay untouched;
     * the rejection is recorded on the ledger. Legacy whole-lot behaviour.
     *
     * @param  array<string, mixed>  $metrics
     */
    public function reject(EggBatch $batch, User $actor, string $reason, array $metrics): EggBatch
    {
        return DB::transaction(function () use ($batch, $actor, $reason, $metrics): EggBatch {
            $from = $batch->currentOwner;

            $batch->forceFill(['status' => EggBatch::STATUS_REJECTED])->save();

            $stateHash = $this->hashService->computeBatchHash($batch);
            $txHash = $this->besu->recordTransfer($batch->id, CustodyLog::ACTION_REJECTED, $stateHash, [
                'from' => $from?->name,
                'to' => $actor->name,
                'reason' => $reason,
            ]);

            $this->writeLog($batch, $from?->id, $actor->id, CustodyLog::ACTION_REJECTED, 0, $txHash, $metrics, $reason);

            return $batch->fresh(['farm', 'currentOwner', 'custodyLogs']);
        });
    }

    /**
     * Resolve which current holder physically supplies the scanned trays.
     *
     * - Distributor leg: only the originating farm can supply.
     * - Retail leg: any distributor holding part of the lot, or the farm
     *   (direct farm-to-shelf sales).
     *
     * @param  Collection<int, BatchInventory>  $positions
     */
    private function resolveSource(
        EggBatch $batch,
        Collection $positions,
        string $nextStatus,
        ?int $sourceUserId,
    ): BatchInventory {
        $active = $positions->filter(fn (BatchInventory $position): bool => (int) $position->quantity_trays > 0);

        $eligible = $nextStatus === EggBatch::STATUS_DELIVERED
            ? $active->filter(fn (BatchInventory $position): bool => in_array(
                $position->user?->role,
                [User::ROLE_FARM, User::ROLE_LOGISTICS],
                true,
            ))
            : $active->filter(fn (BatchInventory $position): bool => $position->user_id === $batch->farm_id);

        if ($eligible->isEmpty()) {
            throw new BatchTransferException(
                "Batch {$batch->reference_code} has no available stock from its supplier right now."
            );
        }

        if ($sourceUserId !== null) {
            $chosen = $eligible->firstWhere('user_id', $sourceUserId);

            if ($chosen === null) {
                throw new BatchTransferException('The selected supplier has no stock of this batch.');
            }

            return $chosen;
        }

        if ($eligible->count() > 1) {
            throw new BatchTransferException(
                'This batch is held by multiple suppliers — specify which one delivered it.'
            );
        }

        return $eligible->first();
    }

    /**
     * Farthest lifecycle stage reached by any holding of the lot. Used for
     * display and gating summaries; holdings remain the inventory truth.
     *
     * @param  Collection<int, BatchInventory>  $positions
     */
    public function deriveStatus(Collection $positions): string
    {
        $hasRetail = $positions->contains(
            fn (BatchInventory $position): bool => (int) $position->quantity_trays > 0
                && $position->user?->role === User::ROLE_RETAIL
        );

        $hasDistributor = $positions->contains(
            fn (BatchInventory $position): bool => (int) $position->quantity_trays > 0
                && $position->user?->role === User::ROLE_LOGISTICS
        );

        if ($hasRetail) {
            return EggBatch::STATUS_DELIVERED;
        }

        if ($hasDistributor) {
            return EggBatch::STATUS_IN_CUSTODY;
        }

        return EggBatch::STATUS_CREATED;
    }

    /**
     * @param  array<string, mixed>  $metrics
     */
    private function writeLog(
        EggBatch $batch,
        ?int $fromUserId,
        int $toUserId,
        string $action,
        int $quantityTrays,
        string $txHash,
        array $metrics,
        ?string $rejectionReason = null,
    ): void {
        CustodyLog::create([
            'egg_batch_id' => $batch->id,
            'from_user_id' => $fromUserId,
            'to_user_id' => $toUserId,
            'action' => $action,
            'quantity_trays' => $quantityTrays,
            'temperature_celsius' => $metrics['temperature_celsius'] ?? null,
            'humidity_percentage' => $metrics['humidity_percentage'] ?? null,
            'breakage_count' => (int) ($metrics['breakage_count'] ?? 0),
            'vehicle_plate_no' => $metrics['vehicle_plate_no'] ?? null,
            'rejection_reason' => $rejectionReason,
            'besu_tx_hash' => $txHash,
            'ip_address' => request()->ip(),
            'user_agent' => substr((string) request()->userAgent(), 0, 500) ?: null,
        ]);
    }
}
