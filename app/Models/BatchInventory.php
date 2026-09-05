<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A quantity of an egg-batch lot physically held by a user.
 *
 * This is the source of truth for inventory: a batch may be split across
 * several holders (farm keeps part, distributor takes part, etc.). Each row
 * is one (batch, holder) position. Quantities always conserve — a transfer
 * decrements the source row and increments (or creates) the destination row.
 *
 * @property string $egg_batch_id
 * @property int $user_id
 * @property int $quantity_trays
 * @property-read EggBatch $batch
 * @property-read User $user
 */
class BatchInventory extends Model
{
    /**
     * @var string
     */
    protected $table = 'batch_inventory';

    /**
     * @var array<int, string>
     */
    protected $fillable = ['egg_batch_id', 'user_id', 'quantity_trays'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantity_trays' => 'integer',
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
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
