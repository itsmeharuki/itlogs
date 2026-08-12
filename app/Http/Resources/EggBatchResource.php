<?php

namespace App\Http\Resources;

use App\Models\EggBatch;
use App\Services\QrCodeGeneratorService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EggBatchResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var EggBatch $batch */
        $batch = $this->resource;

        $farm = $batch->farm;
        $owner = $batch->currentOwner;

        return [
            'id' => $batch->id,
            'reference_code' => $batch->reference_code,
            'farm' => $farm ? [
                'id' => $farm->id,
                'name' => $farm->name,
            ] : null,
            'current_owner' => $owner ? [
                'id' => $owner->id,
                'name' => $owner->name,
            ] : null,
            'laying_date' => $batch->laying_date->toDateString(),
            'laying_time_batch' => $batch->laying_time_batch->format('H:i'),
            'shelf_life_days' => $batch->shelf_life_days,
            'expiry_date' => $batch->expiry_date->toDateString(),
            'quantity_trays' => $batch->quantity_trays,
            'total_egg_count' => $batch->total_egg_count,
            'egg_grade' => $batch->egg_grade,
            'shell_quality' => $batch->shell_quality,
            'flock_id' => $batch->flock_id,
            'coop_number' => $batch->coop_number,
            'hen_age_weeks' => $batch->hen_age_weeks,
            'health_cert_no' => $batch->health_cert_no,
            'status' => $batch->status,
            'besu_tx_hash' => $batch->besu_tx_hash,
            'trace_url' => app(QrCodeGeneratorService::class)->traceUrl($batch),
            'days_remaining' => (int) now()->startOfDay()->diffInDays($batch->expiry_date, false),
            'created_at' => $batch->created_at->toIso8601String(),
        ];
    }
}
