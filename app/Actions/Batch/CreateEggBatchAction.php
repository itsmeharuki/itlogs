<?php

namespace App\Actions\Batch;

use App\Contracts\BesuBlockchainInterface;
use App\Models\BatchInventory;
use App\Models\CustodyLog;
use App\Models\EggBatch;
use App\Models\User;
use App\Services\Blockchain\DynamicHashService;
use App\Services\Blockchain\QrCodeGeneratorService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

final class CreateEggBatchAction
{
    public function __construct(
        private readonly DynamicHashService $hashService,
        private readonly BesuBlockchainInterface $besu,
        private readonly QrCodeGeneratorService $qr,
    ) {}

    /**
     * Mint a new egg batch at farm origin.
     *
     * @param  array<string, mixed>  $data
     */
    public function handle(array $data, User $farmer): EggBatch
    {
        return DB::transaction(function () use ($data, $farmer): EggBatch {
            $requestId = $data['mint_request_id'] ?? null;
            if ($requestId !== null) {
                // Serialize submissions from the same farm before writing to Besu.
                User::query()->whereKey($farmer->id)->lockForUpdate()->firstOrFail();

                $existing = EggBatch::query()
                    ->where('farm_id', $farmer->id)
                    ->where('mint_request_id', $requestId)
                    ->first();

                if ($existing !== null) {
                    return $existing;
                }
            }

            $shelfLifeDays = (int) ($data['shelf_life_days'] ?? EggBatch::DEFAULT_SHELF_LIFE_DAYS);
            $quantityTrays = (int) $data['quantity_trays'];
            $layingDate = Carbon::parse($data['laying_date']);

            $batch = new EggBatch([
                'farm_id' => $farmer->id,
                'current_owner_id' => $farmer->id,
                'laying_date' => $data['laying_date'],
                'laying_time_batch' => $data['laying_time_batch'],
                'shelf_life_days' => $shelfLifeDays,
                'expiry_date' => $layingDate->addDays($shelfLifeDays)->toDateString(),
                'quantity_trays' => $quantityTrays,
                'total_egg_count' => $quantityTrays * EggBatch::EGGS_PER_TRAY,
                'egg_grade' => $data['egg_grade'],
                'shell_quality' => $data['shell_quality'],
                'flock_id' => $data['flock_id'],
                'coop_number' => $data['coop_number'],
                'hen_age_weeks' => (int) $data['hen_age_weeks'],
                'health_cert_no' => $data['health_cert_no'],
                'status' => EggBatch::STATUS_CREATED,
            ]);
            $batch->forceFill(['mint_request_id' => $requestId])->save();

            // The farm holds the full quantity at origin.
            BatchInventory::create([
                'egg_batch_id' => $batch->id,
                'user_id' => $farmer->id,
                'quantity_trays' => $quantityTrays,
            ]);

            // Dynamic hash of live fields -> anchored to the mock Besu ledger.
            $stateHash = $this->hashService->computeBatchHash($batch);
            $txHash = $this->besu->recordBatchCreation($batch->id, $stateHash, [
                'farm' => $farmer->name,
                'quantity_trays' => $quantityTrays,
            ]);

            $batch->forceFill([
                'besu_tx_hash' => $txHash,
                'qr_signature' => $this->qr->signatureFor($batch->id),
            ])->save();

            CustodyLog::create([
                'egg_batch_id' => $batch->id,
                'from_user_id' => null,
                'to_user_id' => $farmer->id,
                'action' => CustodyLog::ACTION_MINTED,
                'quantity_trays' => $quantityTrays,
                'breakage_count' => 0,
                'besu_tx_hash' => $txHash,
                'ip_address' => request()->ip(),
                'user_agent' => substr((string) request()->userAgent(), 0, 500) ?: null,
            ]);

            return $batch->fresh(['farm', 'currentOwner', 'holdings.user:id,name,role', 'custodyLogs']);
        });
    }
}
