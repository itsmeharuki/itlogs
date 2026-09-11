<?php

namespace App\Http\Resources;

use App\Models\CustodyLog;
use App\Models\User;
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

        return [
            'id' => $log->id,
            'action' => $log->action,
            'from_user' => $this->handler($log->fromUser),
            'to_user' => $this->handler($log->toUser),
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

    /**
     * Serialize a handler with the profile fields the public timeline
     * renders. Returns null when the log has no handler (e.g. system rows).
     *
     * @return array<string, mixed>|null
     */
    private function handler(?User $user): ?array
    {
        if ($user === null) {
            return null;
        }

        return [
            'id' => $user->id,
            'name' => $user->name,
            'role' => $user->role,
            'business_name' => $user->business_name,
            'location' => collect([$user->city, $user->province])
                ->filter()
                ->implode(', ') ?: null,
            'barangay' => $user->barangay,
            'region' => $user->region,
        ];
    }
}
