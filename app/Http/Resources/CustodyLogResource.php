<?php

namespace App\Http\Resources;

use App\Models\CustodyLog;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CustodyLogResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var CustodyLog $log */
        $log = $this->resource;

        $from = $log->fromUser;
        $to = $log->toUser;

        return [
            'id' => $log->id,
            'action' => $log->action,
            'from_user' => $from ? [
                'id' => $from->id,
                'name' => $from->name,
            ] : null,
            'to_user' => $to ? [
                'id' => $to->id,
                'name' => $to->name,
            ] : null,
            'temperature_celsius' => $log->temperature_celsius !== null
                ? (float) $log->temperature_celsius
                : null,
            'humidity_percentage' => $log->humidity_percentage !== null
                ? (float) $log->humidity_percentage
                : null,
            'breakage_count' => $log->breakage_count,
            'quantity_trays' => $log->quantity_trays,
            'vehicle_plate_no' => $log->vehicle_plate_no,
            'rejection_reason' => $log->rejection_reason,
            'besu_tx_hash' => $log->besu_tx_hash,
            'created_at' => $log->created_at->toIso8601String(),
        ];
    }
}
