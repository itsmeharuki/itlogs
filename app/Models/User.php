<?php

namespace App\Models;

use App\Services\Auth\OtpService;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string|null $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property Carbon|null $privacy_consented_at
 * @property string $account_status
 * @property Carbon|null $suspended_at
 * @property string|null $suspension_reason
 * @property Carbon|null $last_activity_at
 * @property string $password
 * @property string|null $role
 * @property string|null $region
 * @property string|null $city
 * @property string|null $province
 * @property string|null $barangay
 * @property string|null $mobile
 * @property string|null $business_name
 * @property string|null $business_email
 * @property string|null $auth_provider
 * @property string|null $auth_provider_id
 * @property string|null $avatar
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'name',
    'email',
    'password',
    'role',
    'region',
    'city',
    'province',
    'barangay',
    'mobile',
    'business_name',
    'business_email',
    'auth_provider',
    'auth_provider_id',
    'avatar',
])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token', 'email_identity', 'auth_provider_id'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected static function booted(): void
    {
        static::saving(function (self $user): void {
            if (! $user->exists || $user->isDirty('email')) {
                $user->setAttribute('email_identity', self::emailIdentity($user->email));
            }
        });
    }

    public static function emailIdentity(string $email): string
    {
        $email = mb_strtolower(trim($email));
        if (preg_match('/^([^@]+)@(gmail|googlemail)\.com$/', $email, $matches)) {
            $email = str_replace('.', '', explode('+', $matches[1], 2)[0]).'@gmail.com';
        }

        return hash('sha256', $email);
    }

    public function sendEmailVerificationNotification(): void
    {
        app(OtpService::class)->send($this);
    }

    public const STATUS_ACTIVE = 'active';

    public const STATUS_SUSPENDED = 'suspended';

    public const ROLE_FARM = 'farm';

    public const ROLE_LOGISTICS = 'distributor';

    public const ROLE_RETAIL = 'retailer';

    public const ROLES = [
        self::ROLE_FARM,
        self::ROLE_LOGISTICS,
        self::ROLE_RETAIL,
    ];

    /**
     * Roles a user may select during profile completion.
     *
     * @var array<string, string>
     */
    public const SELF_SELECTABLE_ROLES = [
        self::ROLE_FARM => 'Farm',
        self::ROLE_LOGISTICS => 'Distributor',
        self::ROLE_RETAIL => 'Retailer',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'privacy_consented_at' => 'datetime',
            'suspended_at' => 'datetime',
            'last_activity_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Suspended accounts cannot authenticate or hold an active session.
     */
    public function isSuspended(): bool
    {
        return $this->account_status === self::STATUS_SUSPENDED;
    }

    /**
     * Suspend the account. Data is preserved; only access is revoked.
     */
    public function suspend(?string $reason = null): void
    {
        $this->forceFill([
            'account_status' => self::STATUS_SUSPENDED,
            'suspended_at' => now(),
            'suspension_reason' => $reason,
        ])->save();
    }

    /**
     * Restore access to a suspended account.
     */
    public function reactivate(): void
    {
        $this->forceFill([
            'account_status' => self::STATUS_ACTIVE,
            'suspended_at' => null,
            'suspension_reason' => null,
        ])->save();
    }

    /**
     * Whether the user has finished their profile (role + identity fields).
     */
    public function hasCompletedProfile(): bool
    {
        return $this->role !== null
            && filled($this->name)
            && filled($this->region)
            && filled($this->city)
            && filled($this->province)
            && filled($this->barangay)
            && filled($this->mobile)
            && filled($this->business_name);
    }

    /**
     * Whether the account was created through a social provider.
     */
    public function usesSocialAuth(): bool
    {
        return filled($this->auth_provider);
    }
}
