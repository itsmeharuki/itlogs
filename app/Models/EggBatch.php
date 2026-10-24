<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property int $farm_id
 * @property int $current_owner_id
 * @property Carbon $laying_date
 * @property Carbon $laying_time_batch
 * @property int $shelf_life_days
 * @property Carbon $expiry_date
 * @property int $quantity_trays
 * @property int $total_egg_count
 * @property string $egg_grade
 * @property string $shell_quality
 * @property string $flock_id
 * @property string $coop_number
 * @property int $hen_age_weeks
 * @property string $health_cert_no
 * @property string $status
 * @property string|null $besu_tx_hash
 * @property string|null $qr_signature
 * @property-read string $reference_code
 * @property-read User|null $farm
 * @property-read User|null $currentOwner
 * @property-read Carbon|null $created_at
 * @property-read Carbon|null $updated_at
 * @property-read Carbon|null $deleted_at
 */
#[Fillable([
    'farm_id',
    'current_owner_id',
    'laying_date',
    'laying_time_batch',
    'shelf_life_days',
    'expiry_date',
    'quantity_trays',
    'total_egg_count',
    'egg_grade',
    'shell_quality',
    'flock_id',
    'coop_number',
    'hen_age_weeks',
    'health_cert_no',
    'status',
    'besu_tx_hash',
    'qr_signature',
])]
class EggBatch extends Model
{
    use HasUuids, SoftDeletes;

    public const STATUS_CREATED = 'CREATED';

    public const STATUS_IN_CUSTODY = 'IN_CUSTODY';

    public const STATUS_DELIVERED = 'DELIVERED';

    public const STATUS_REJECTED = 'REJECTED';

    public const STATUS_RECALLED = 'RECALLED';

    public const GRADES = ['PEEWEE', 'SMALL', 'MEDIUM', 'LARGE', 'XL', 'JUMBO'];

    public const SHELL_QUALITIES = ['GRADE_A', 'GRADE_B'];

    public const STATUSES = [
        self::STATUS_CREATED,
        self::STATUS_IN_CUSTODY,
        self::STATUS_DELIVERED,
        self::STATUS_REJECTED,
        self::STATUS_RECALLED,
    ];

    public const EGGS_PER_TRAY = 30;

    public const DEFAULT_SHELF_LIFE_DAYS = 30;

    /**
     * Freshness windows (in days from today) used across the dashboard,
     * shelf filters and history stats. One definition, everywhere.
     */
    public const FRESH_THRESHOLD_DAYS = 10;

    public const NEAR_EXPIRY_DAYS = 3;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'laying_date' => 'date',
            'laying_time_batch' => 'datetime',
            'expiry_date' => 'date',
            'shelf_life_days' => 'integer',
            'quantity_trays' => 'integer',
            'total_egg_count' => 'integer',
            'hen_age_weeks' => 'integer',
        ];
    }

    /**
     * Human-friendly display reference derived from the random tail of the
     * time-ordered UUID (e.g. ITL-3F2A9C81). The prefix of UUIDv7 ids is
     * timestamp-based and would collide for batches minted within the same
     * second, so the random suffix is used instead.
     *
     * @return Attribute<string, never>
     */
    protected function referenceCode(): Attribute
    {
        return Attribute::get(fn (): string => $this->displayCode());
    }

    private function displayCode(): string
    {
        return 'ITL-'.strtoupper(substr($this->id, -8));
    }

    /**
     * Free-text search across the identifiers printed on the tray label.
     *
     * @param  array<int, string>  $columns
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeSearch(Builder $query, string $term, array $columns = ['id', 'flock_id', 'health_cert_no']): Builder
    {
        return $query->where(function (Builder $q) use ($term, $columns): void {
            foreach ($columns as $column) {
                $q->orWhere($column, 'LIKE', "%{$term}%");
            }
        });
    }

    /**
     * Batches far enough from expiry to be considered fresh. Named
     * farFromExpiry (not fresh) to avoid colliding with Model::fresh().
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeFarFromExpiry(Builder $query): Builder
    {
        return $query->where('expiry_date', '>=', now()->addDays(self::FRESH_THRESHOLD_DAYS)->toDateString());
    }

    /**
     * Batches expiring within the near-expiry window but not yet expired.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeNearExpiry(Builder $query): Builder
    {
        return $query->where('expiry_date', '>=', now()->toDateString())
            ->where('expiry_date', '<', now()->addDays(self::NEAR_EXPIRY_DAYS)->toDateString());
    }

    /**
     * Batches already past their expiry date.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeExpired(Builder $query): Builder
    {
        return $query->where('expiry_date', '<', now()->toDateString());
    }

    /**
     * Batches that are not yet expired (fresh or near expiry).
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeNotExpired(Builder $query): Builder
    {
        return $query->where('expiry_date', '>=', now()->toDateString());
    }

    /**
     * Batches expiring within a custom number of days (used by the chat
     * assistant's role-specific expiry reports).
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeExpiringWithin(Builder $query, int $days): Builder
    {
        return $query->where('expiry_date', '>=', now()->toDateString())
            ->where('expiry_date', '<', now()->addDays($days)->toDateString());
    }

    /**
     * Eager-load the relations needed to render a full custody trail.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeWithCustodyTrail(Builder $query): Builder
    {
        return $query->with([
            'farm:id,name',
            'currentOwner:id,name',
            'custodyLogs.fromUser:id,name,role',
            'custodyLogs.toUser:id,name,role',
        ]);
    }

    /**
     * Batches that passed through the given user's hands at any point.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeHandledBy(Builder $query, int $userId): Builder
    {
        return $query->whereHas('custodyLogs', function (Builder $q) use ($userId): void {
            $q->where('from_user_id', $userId)
                ->orWhere('to_user_id', $userId);
        });
    }

    /**
     * Whole days until expiry (negative once expired). Single source of
     * truth for freshness counts used by the API resource and the chat
     * assistant's inventory/expiry commands.
     *
     * @return Attribute<int, never>
     */
    protected function daysRemaining(): Attribute
    {
        return Attribute::get(fn (): int => (int) now()->startOfDay()->diffInDays($this->expiry_date, false));
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function farm(): BelongsTo
    {
        return $this->belongsTo(User::class, 'farm_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function currentOwner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'current_owner_id');
    }

    /**
     * @return HasMany<CustodyLog, $this>
     */
    public function custodyLogs(): HasMany
    {
        return $this->hasMany(CustodyLog::class, 'egg_batch_id')->orderBy('created_at', 'asc');
    }

    /**
     * Current quantity positions — one row per (batch, holder).
     *
     * @return HasMany<BatchInventory, $this>
     */
    public function holdings(): HasMany
    {
        return $this->hasMany(BatchInventory::class, 'egg_batch_id');
    }

    /**
     * The quantity of this lot the given user currently holds.
     */
    public function quantityHeldBy(int $userId): int
    {
        return (int) $this->holdings()->where('user_id', $userId)->value('quantity_trays');
    }

    /**
     * Total trays currently held across all holders (conservation check).
     */
    public function totalHeldQuantity(): int
    {
        return (int) $this->holdings()->sum('quantity_trays');
    }

    /**
     * @return HasMany<BatchShare, $this>
     */
    public function shares(): HasMany
    {
        return $this->hasMany(BatchShare::class, 'egg_batch_id');
    }

    /**
     * @return HasMany<RetailShare, $this>
     */
    public function retailShares(): HasMany
    {
        return $this->hasMany(RetailShare::class, 'egg_batch_id');
    }
}
