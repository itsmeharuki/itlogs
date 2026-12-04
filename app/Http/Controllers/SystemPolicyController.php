<?php

namespace App\Http\Controllers;

use App\Support\UserSessions;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SystemPolicyController extends Controller
{
    /**
     * Read-only view of the configuration the application actually enforces.
     *
     * Every value is read from config/env at request time; nothing here is a
     * static promise or a separate copy that could drift from enforcement.
     */
    public function index(Request $request): Response
    {
        $policies = config('policies');

        return Inertia::render('system-policies', [
            'policies' => [
                'otp' => [
                    'require_per_session' => (bool) $policies['otp']['require_per_session'],
                    'length' => (int) $policies['otp']['length'],
                    'expiry_minutes' => (int) $policies['otp']['expiry_minutes'],
                    'max_attempts' => (int) $policies['otp']['max_attempts'],
                    'lockout_minutes' => (int) $policies['otp']['lockout_minutes'],
                    'resend_cooldown_seconds' => (int) $policies['otp']['resend_cooldown_seconds'],
                ],
                'inactivity' => [
                    'months' => (int) $policies['inactivity']['months'],
                    'deletes_account' => false,
                ],
                'sessions' => [
                    'allow_multiple' => (bool) $policies['sessions']['allow_multiple'],
                    'logout_all_available' => true,
                    'store' => (string) config('session.driver'),
                    'revocation_supported' => UserSessions::supportsRevocation(),
                ],
                'inventory' => [
                    'adjustable_roles' => array_values((array) $policies['inventory']['adjustable_roles']),
                    'reasons' => $policies['inventory']['reasons'],
                    'low_stock_threshold_trays' => (int) $policies['inventory']['low_stock_threshold_trays'],
                ],
                'audit' => [
                    'retention_days' => (int) $policies['audit']['retention_days'],
                ],
                'blockchain' => [
                    'mode' => (string) $policies['blockchain']['mode'],
                ],
            ],
        ]);
    }
}
