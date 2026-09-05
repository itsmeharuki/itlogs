<?php

namespace App\Actions\Batch;

use App\Contracts\BesuBlockchainInterface;
use App\Models\CustodyLog;
use App\Models\EggBatch;
use App\Models\User;
use App\Services\Blockchain\DynamicHashService;
use Illuminate\Support\Facades\DB;

final class TransferCustodyAction
{
    public function __construct(
        private readonly DynamicHashService $hashService,
        private readonly BesuBlockchainInterface $besu,
    ) {}

    /**
     * Accept custody of a batch and move it to the given lifecycle status.
     *
     * @param  array<string, mixed>  $metrics
     */
    public function accept(EggBatch $batch, User $actor, string $nextStatus, array $metrics): EggBatch
    {
        return DB::transaction(function () use ($batch, $actor, $nextStatus, $metrics): EggBatch {
            $from = $batch->currentOwner;

            $batch->forceFill([
                'current_owner_id' => $actor->id,
                'status' => $nextStatus,
            ])->save();

            $stateHash = $this->hashService->computeBatchHash($batch);
            $txHash = $this->besu->recordTransfer($batch->id, CustodyLog::ACTION_ACCEPTED, $stateHash, [
                'from' => $from?->name,
                'to' => $actor->name,
                'status' => $nextStatus,
            ]);

            $this->writeLog($batch, $from?->id, $actor->id, CustodyLog::ACTION_ACCEPTED, $txHash, $metrics);

            return $batch->fresh(['farm', 'currentOwner', 'custodyLogs']);
        });
    }

    /**
     * Reject a batch during pickup. Ownership stays with the current holder.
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

            $this->writeLog($batch, $from?->id, $actor->id, CustodyLog::ACTION_REJECTED, $txHash, $metrics, $reason);

            return $batch->fresh(['farm', 'currentOwner', 'custodyLogs']);
        });
    }

    /**
     * @param  array<string, mixed>  $metrics
     */
    private function writeLog(
        EggBatch $batch,
        ?int $fromUserId,
        int $toUserId,
        string $action,
        string $txHash,
        array $metrics,
        ?string $rejectionReason = null,
    ): void {
        CustodyLog::create([
            'egg_batch_id' => $batch->id,
            'from_user_id' => $fromUserId,
            'to_user_id' => $toUserId,
            'action' => $action,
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
