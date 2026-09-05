<?php

namespace App\Services;

use App\Http\Resources\EggBatchResource;
use App\Models\CustodyLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * Builds the automatic in/out inventory lists for distributors and
 * retailers from custody logs. Inventory movement is scan-driven, so the
 * same custody-log mapping must be shared by both workspaces.
 */
class InventoryService
{
    /**
     * Items that entered the user's custody via an accepted transfer.
     *
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null}>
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
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null}>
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
     * Map custody logs into inventory items (batch + movement date + counterparty).
     *
     * @param  Builder<CustodyLog>  $query
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null}>
     */
    private function logItems(Builder $query, string $counterparty): array
    {
        return $query
            ->with(['batch.farm:id,name', 'batch.currentOwner:id,name', 'fromUser:id,name', 'toUser:id,name'])
            ->latest('created_at')
            ->get()
            ->map(function (CustodyLog $log) use ($counterparty): array {
                $batch = $log->batch;

                return [
                    'batch' => $batch ? (new EggBatchResource($batch))->resolve() : null,
                    'moved_at' => $log->created_at?->toIso8601String(),
                    'counterparty' => $counterparty === 'from'
                        ? $log->fromUser?->name
                        : $log->toUser?->name,
                ];
            })
            ->values()
            ->all();
    }
}