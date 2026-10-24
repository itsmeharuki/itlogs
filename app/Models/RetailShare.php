<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RetailShare extends Model
{
    protected $fillable = [
        'egg_batch_id',
        'retailer_id',
        'scanned_at',
    ];

    protected function casts(): array
    {
        return [
            'scanned_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<EggBatch, $this> */
    public function batch(): BelongsTo
    {
        return $this->belongsTo(EggBatch::class, 'egg_batch_id');
    }

    /** @return BelongsTo<User, $this> */
    public function retailer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'retailer_id');
    }
}
