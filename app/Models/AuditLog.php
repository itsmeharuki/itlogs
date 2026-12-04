<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Append-only operational audit record.
 *
 * @property int $id
 * @property int|null $actor_id
 * @property int|null $farm_id
 * @property string $action
 * @property string|null $subject_type
 * @property string|null $subject_id
 * @property array<string, mixed>|null $old_values
 * @property array<string, mixed>|null $new_values
 * @property string $result
 * @property string|null $ip_address
 * @property Carbon|null $created_at
 * @property-read User|null $actor
 */
class AuditLog extends Model
{
    public const RESULT_SUCCESS = 'success';

    public const RESULT_FAILURE = 'failure';

    public const ACTION_BATCH_CREATED = 'batch.created';

    public const ACTION_BATCH_UPDATED = 'batch.updated';

    public const ACTION_BATCH_DELETED = 'batch.deleted';

    public const ACTION_INVENTORY_ADJUSTED = 'inventory.adjusted';

    public const ACTION_INVENTORY_ADJUSTMENT_DENIED = 'inventory.adjustment_denied';

    public const ACTION_ACCOUNT_SUSPENDED = 'account.suspended';

    public const ACTION_ACCOUNT_REACTIVATED = 'account.reactivated';

    public const ACTION_SESSION_REVOKED = 'session.revoked';

    /**
     * Audit entries are immutable; only created_at is meaningful.
     *
     * @var bool
     */
    public $timestamps = false;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'actor_id',
        'farm_id',
        'action',
        'subject_type',
        'subject_id',
        'old_values',
        'new_values',
        'result',
        'ip_address',
        'user_agent',
        'created_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'old_values' => 'array',
            'new_values' => 'array',
            'created_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function farm(): BelongsTo
    {
        return $this->belongsTo(User::class, 'farm_id');
    }
}
