<?php

namespace App\Actions;

use App\Contracts\BesuBlockchainInterface;
use App\Models\CustodyLog;
use App\Models\EggBatch;
use App\Models\User;
use App\Services\DynamicHashService;
use Illuminate\Support\Facades\DB;

final class TriggerRecallAction
{
    public function __construct(
        private readonly DynamicHashService $hashService,
        private readonly BesuBlockchainInterface $besu,
    ) {}

    /**
     * Initiate a regulatory emergency recall for a batch.
     */
    public function handle(EggBatch $batch, User $auditor, ?string $reason): EggBatch
    {
        return DB::transaction(function () use ($batch, $auditor, $reason): EggBatch {
            $owner = $batch->currentOwner;

            $batch->forceFill(['status' => EggBatch::STATUS_RECALLED])->save();

            $stateHash = $this->hashService->computeBatchHash($batch);
            $txHash = $this->besu->recordRecall($batch->id, $stateHash, [
                'owner' => $owner?->name,
                'reason' => $reason,
            ]);

            CustodyLog::create([
                'egg_batch_id' => $batch->id,
                'from_user_id' => $owner?->id,
                'to_user_id' => $auditor->id,
                'action' => CustodyLog::ACTION_RECALLED,
                'breakage_count' => 0,
                'rejection_reason' => $reason,
                'besu_tx_hash' => $txHash,
                'ip_address' => request()->ip(),
                'user_agent' => substr((string) request()->userAgent(), 0, 500) ?: null,
            ]);

            return $batch->fresh(['farm', 'currentOwner', 'custodyLogs']);
        });
    }
}
