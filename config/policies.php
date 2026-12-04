<?php

/*
|--------------------------------------------------------------------------
| System Policies
|--------------------------------------------------------------------------
|
| The single source of truth for the business rules the application
| enforces. The read-only System Policies page renders these values from
| config, so it can never drift from what the code actually applies.
|
| Values marked "proposed" in the policy register are operational defaults
| pending written confirmation from JCD Poultry Farm; changing them here (or
| through the environment) changes enforcement everywhere at once.
|
*/

return [

    'otp' => [
        // Every new password session must pass a fresh OTP, independent of the
        // one-time email verification performed at registration.
        'require_per_session' => (bool) env('POLICY_OTP_PER_SESSION', true),
        'length' => (int) env('OTP_CODE_LENGTH', 6),
        'expiry_minutes' => (int) env('OTP_EXPIRATION_MINUTES', 10),
        'max_attempts' => (int) env('OTP_MAX_ATTEMPTS', 5),
        'lockout_minutes' => (int) env('OTP_LOCKOUT_MINUTES', 15),
        'resend_cooldown_seconds' => (int) env('OTP_RESEND_COOLDOWN_SECONDS', 60),
    ],

    'inactivity' => [
        // Exact calendar-month boundary. Before the boundary no forced logout
        // happens under this policy; at or beyond it the session is revoked.
        'months' => (int) env('POLICY_INACTIVITY_MONTHS', 3),
        'deletes_account' => false,
    ],

    'sessions' => [
        // Multiple independently authenticated device/browser sessions are
        // allowed; each must complete its own OTP challenge.
        'allow_multiple' => (bool) env('POLICY_ALLOW_MULTIPLE_SESSIONS', true),
        'logout_all_available' => true,
        'store' => env('SESSION_DRIVER', 'database'),
    ],

    'inventory' => [
        // Roles permitted to adjust stock they currently hold. Negative
        // adjustments can never take a holding below zero.
        'adjustable_roles' => ['farm', 'distributor', 'retailer'],
        'reasons' => [
            'damaged' => 'Damaged eggs',
            'broken' => 'Broken eggs',
            'expired' => 'Expired / pulled from shelf',
            'missing' => 'Missing stock',
            'count_correction' => 'Physical count correction',
            'other' => 'Other (explain in remarks)',
        ],
        'low_stock_threshold_trays' => (int) env('POLICY_LOW_STOCK_THRESHOLD_TRAYS', 10),
    ],

    'audit' => [
        'retention_days' => (int) env('POLICY_AUDIT_RETENTION_DAYS', 0),
    ],

    'blockchain' => [
        'mode' => filter_var(env('BLOCKCHAIN_USE_REAL', false), FILTER_VALIDATE_BOOLEAN) ? 'besu' : 'mock',
    ],

];
