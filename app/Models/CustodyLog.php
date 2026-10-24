<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $egg_batch_id
 * @property int|null $from_user_id
 * @property int $to_user_id
 * @property string $action
 * @property string|null $temperature_celsius
 * @property string|null $humidity_percentage
 * @property int $breakage_count
 * @property string|null $vehicle_plate_no
 * @property int $quantity_trays
 * @property string|null $rejection_reason
 * @property string|null $besu_tx_hash
 * @property string|null $ip_address
 * @property string|null $user_agent
 * @property Carbon $created_at
 * @property-read EggBatch|null $batch
 */
#[Fillable([
    'egg_batch_id',
    'from_user_id',
    'to_user_id',
    'action',
    'quantity_trays',
    'temperature_celsius',
    'humidity_percentage',
    'breakage_count',
    'vehicle_plate_no',
    'rejection_reason',
    'besu_tx_hash',
    'ip_address',
    'user_agent',
])]
class CustodyLog extends Model
{
    use HasUuids;

    public const ACTION_MINTED = 'MINTED';

    public const ACTION_ACCEPTED = 'ACCEPTED';

    public const ACTION_REJECTED = 'REJECTED';

    public const ACTION_RECALLED = 'RECALLED';

    public const ACTIONS = [
        self::ACTION_MINTED,
        self::ACTION_ACCEPTED,
        self::ACTION_REJECTED,
        self::ACTION_RECALLED,
    ];

    /**
     * Indicates if the model should be timestamped.
     *
     * Immutable event log: only created_at is meaningful.
     *
     * @var bool
     */
    public $timestamps = false;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'breakage_count' => 'integer',
            'quantity_trays' => 'integer',
            'temperature_celsius' => 'decimal:2',
            'humidity_percentage' => 'decimal:2',
        ];
    }

    /**
     * @return BelongsTo<EggBatch, $this>
     */
    public function batch(): BelongsTo
    {
        return $this->belongsTo(EggBatch::class, 'egg_batch_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function fromUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'from_user_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function toUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'to_user_id');
    }
}
