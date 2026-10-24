<?php

namespace App\Services;

use App\Http\Resources\EggBatchResource;
use App\Models\BatchInventory;
use App\Models\CustodyLog;
use App\Models\EggBatch;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * Builds the automatic in/out inventory lists and current-stock views for
 * distributors and retailers. Custody movement is scan-driven and
 * quantity-based, so every list is derived from the same custody-log and
 * holdings mapping (single source of truth for inventory).
 */
class InventoryService
{
    /**
     * Items that entered the user's custody via an accepted transfer.
     *
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>
     */
    public function incomingItems(User $user): array
    {
        return $this->logItems(
            CustodyLog::query()
                ->where('to_user_id', $user->id)
                ->where('action', CustodyLog::ACTION_ACCEPTED),
            'from',
        );
    }

    /**
     * Items that left the user's custody via an accepted transfer.
     *
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>
     */
    public function outgoingItems(User $user): array
    {
        return $this->logItems(
            CustodyLog::query()
                ->where('from_user_id', $user->id)
                ->where('action', CustodyLog::ACTION_ACCEPTED),
            'to',
        );
    }

    /**
     * Current physical stock of a distributor: every holding with trays left.
     *
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>
     */
    public function distributorOnHand(User $user): array
    {
        return $this->holdingItems(
            BatchInventory::query()->where('user_id', $user->id),
            $user,
        );
    }

    /**
     * Current physical stock of a farm: every holding with trays left whose
     * lot is still active (rejected/recalled lots leave the inventory).
     *
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>
     */
    public function farmOnHand(User $user): array
    {
        return $this->holdingItems(
            BatchInventory::query()
                ->where('user_id', $user->id)
                ->whereHas('batch', fn (Builder $q) => $q->whereNotIn('status', [
                    EggBatch::STATUS_REJECTED,
                    EggBatch::STATUS_RECALLED,
                ])),
            $user,
        );
    }

    /**
     * Items that entered a farm's stock via minting (MINTED custody logs).
     *
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>
     */
    public function farmIncomingItems(User $user): array
    {
        return $this->logItems(
            CustodyLog::query()
                ->where('to_user_id', $user->id)
                ->where('action', CustodyLog::ACTION_MINTED),
            'self',
        );
    }

    /**
     * Current sellable stock of a retailer: holdings whose lot is not expired.
     *
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>
     */
    public function retailerOnShelf(User $user): array
    {
        return $this->holdingItems(
            BatchInventory::query()
                ->where('user_id', $user->id)
                ->whereIn('egg_batch_id', EggBatch::query()->notExpired()->select('id')),
            $user,
        );
    }

    /**
     * Retailer stock that expired and must be pulled from the shelf.
     *
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>
     */
    public function retailerExpired(User $user): array
    {
        return $this->holdingItems(
            BatchInventory::query()
                ->where('user_id', $user->id)
                ->whereIn('egg_batch_id', EggBatch::query()->expired()->select('id')),
            $user,
        );
    }

    /**
     * Map custody logs into inventory items (batch + quantity + movement
     * date + counterparty). $counterparty names which side of the log the
     * counterparty is read from ('from', 'to') or 'self' for origin events
     * (minting) that have no counterparty.
     *
     * @param  Builder<CustodyLog>  $query
     * @param  'from'|'to'|'self'  $counterparty
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>
     */
    private function logItems(Builder $query, string $counterparty): array
    {
        return $query
            ->with(['batch.farm:id,name', 'batch.currentOwner:id,name', 'fromUser:id,name', 'toUser:id,name'])
            ->latest('created_at')
            ->get()
            ->map(function (CustodyLog $log) use ($counterparty): array {
                $batch = $log->batch;
                $counterpartyName = $counterparty === 'self'
                    ? null
                    : ($counterparty === 'from' ? $log->fromUser?->name : $log->toUser?->name);

                return [
                    'batch' => $batch ? (new EggBatchResource($batch))->resolve() : null,
                    'moved_at' => $log->created_at->toIso8601String(),
                    'counterparty' => $counterpartyName,
                    'quantity_trays' => (int) $log->quantity_trays,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * Map current holdings into current-stock items. Counterparty / date come
     * from the most recent accepted inbound transfer of that lot.
     *
     * @param  Builder<BatchInventory>  $query
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>
     */
    private function holdingItems(Builder $query, User $user): array
    {
        return $query
            ->where('quantity_trays', '>', 0)
            ->with(['batch.farm:id,name', 'batch.currentOwner:id,name'])
            ->latest('updated_at')
            ->get()
            ->map(function (BatchInventory $holding) use ($user): array {
                $batch = $holding->batch;
                $lastIn = $batch !== null
                    ? CustodyLog::query()
                        ->where('egg_batch_id', $batch->id)
                        ->where('to_user_id', $user->id)
                        ->where('action', CustodyLog::ACTION_ACCEPTED)
                        ->latest('created_at')
                        ->first()
                    : null;

                return [
                    'batch' => $batch ? (new EggBatchResource($batch))->resolve() : null,
                    'moved_at' => $lastIn?->created_at?->toIso8601String() ?? $batch?->created_at?->toIso8601String(),
                    'counterparty' => $lastIn->fromUser->name ?? $batch?->farm->name,
                    'quantity_trays' => (int) $holding->quantity_trays,
                ];
            })
            ->values()
            ->all();
    }
}
