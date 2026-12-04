<?php

namespace App\Services\Audit;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;

/**
 * Writes operational audit entries.
 *
 * Only non-sensitive fields are recorded. Passwords, OTPs, tokens, secrets
 * and private keys are stripped before anything is stored, and failed
 * operations are recorded with result=failure rather than as successes.
 */
class AuditLogger
{
    /**
     * Attribute names that must never reach the audit log.
     *
     * @var array<int, string>
     */
    private const REDACTED = [
        'password',
        'password_confirmation',
        'current_password',
        'code',
        'token',
        'remember_token',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'private_key',
        'api_key',
        'secret',
    ];

    /**
     * Record one audit entry.
     *
     * @param  array<string, mixed>|null  $oldValues
     * @param  array<string, mixed>|null  $newValues
     */
    public function record(
        string $action,
        ?User $actor = null,
        ?int $farmId = null,
        ?string $subjectType = null,
        ?string $subjectId = null,
        ?array $oldValues = null,
        ?array $newValues = null,
        string $result = AuditLog::RESULT_SUCCESS,
    ): AuditLog {
        $request = app()->bound('request') ? app(Request::class) : null;

        return AuditLog::create([
            'actor_id' => $actor?->id,
            'farm_id' => $farmId ?? $actor?->id,
            'action' => $action,
            'subject_type' => $subjectType,
            'subject_id' => $subjectId,
            'old_values' => $this->clean($oldValues),
            'new_values' => $this->clean($newValues),
            'result' => $result,
            'ip_address' => $request?->ip(),
            'user_agent' => $request?->userAgent(),
            'created_at' => now(),
        ]);
    }

    /**
     * Remove sensitive keys from an attribute array.
     *
     * @param  array<string, mixed>|null  $values
     * @return array<string, mixed>|null
     */
    private function clean(?array $values): ?array
    {
        if ($values === null) {
            return null;
        }

        return Arr::except($values, self::REDACTED);
    }
}
