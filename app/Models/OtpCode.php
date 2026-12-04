<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $code
 * @property string $purpose
 * @property int $attempts
 * @property Carbon $expires_at
 * @property Carbon|null $consumed_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class OtpCode extends Model
{
    public const PURPOSE_EMAIL_VERIFICATION = 'email_verification';

    /**
     * Challenge issued at every new password session. Kept separate from the
     * one-time email verification so neither can satisfy the other.
     */
    public const PURPOSE_LOGIN = 'login';

    protected $fillable = [
        'user_id',
        'code',
        'purpose',
        'session_id',
        'attempts',
        'expires_at',
        'consumed_at',
    ];

    protected function casts(): array
    {
        return [
            'attempts' => 'integer',
            'expires_at' => 'datetime',
            'consumed_at' => 'datetime',
        ];
    }

    /**
     * Scope to the latest active (unconsumed, unexpired) code for a user.
     *
     * @param  Builder<OtpCode>  $query
     * @return Builder<OtpCode>
     */
    public function scopeActiveForUser(Builder $query, int $userId, string $purpose, ?string $sessionId = null): Builder
    {
        return $query
            ->where('user_id', $userId)
            ->where('purpose', $purpose)
            ->when($sessionId !== null, fn (Builder $q) => $q->where('session_id', $sessionId))
            ->whereNull('consumed_at')
            ->where('expires_at', '>', now())
            ->latest('id');
    }
}
