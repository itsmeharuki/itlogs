<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * A signed, append-only stock correction.
 *
 * @property int $id
 * @property string $egg_batch_id
 * @property int $farm_id
 * @property int $actor_id
 * @property string $actor_role
 * @property int $quantity_delta
 * @property int $previous_quantity
 * @property int $new_quantity
 * @property string $reason
 * @property string|null $notes
 * @property string|null $idempotency_key
 * @property string|null $besu_tx_hash
 * @property Carbon|null $created_at
 * @property-read EggBatch|null $batch
 * @property-read User|null $actor
 */
class InventoryAdjustment extends Model
{
    public const REASON_DAMAGED = 'damaged';

    public const REASON_BROKEN = 'broken';

    public const REASON_EXPIRED = 'expired';

    public const REASON_MISSING = 'missing';

    public const REASON_COUNT_CORRECTION = 'count_correction';

    public const REASON_OTHER = 'other';

    /**
     * @var bool
     */
    public $timestamps = false;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'egg_batch_id',
        'farm_id',
        'actor_id',
        'actor_role',
        'quantity_delta',
        'previous_quantity',
        'new_quantity',
        'reason',
        'notes',
        'idempotency_key',
        'besu_tx_hash',
        'created_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantity_delta' => 'integer',
            'previous_quantity' => 'integer',
            'new_quantity' => 'integer',
            'created_at' => 'datetime',
        ];
    }

    /**
     * @return array<int, string>
     */
    public static function reasons(): array
    {
        return array_keys((array) config('policies.inventory.reasons', []));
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
    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}
