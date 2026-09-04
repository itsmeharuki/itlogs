<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Anti-DDoS / Global Request Throttle
    |--------------------------------------------------------------------------
    |
    | Every web request from the same IP is limited per minute. This is the
    | first app-level line of defense against floods and scraping. Tune the
    | values in your production .env file (they are intentionally NOT listed
    | in .env.example so the settings stay private).
    |
    */

    'ddos' => [
        'enabled' => (bool) env('DDOS_ENABLED', true),
        'requests_per_minute' => (int) env('DDOS_REQUESTS_PER_MINUTE', 120),
    ],

    /*
    |--------------------------------------------------------------------------
    | Login Anti-Abuse (failed password attempts)
    |--------------------------------------------------------------------------
    |
    | After N failed login attempts from the same device/network the login is
    | locked server-side AND in the UI for lockout_minutes. The counter is
    | keyed by the visitor IP address so changing the email / username cannot
    | bypass the lock.
    |
    */

    'login' => [
        'max_attempts' => (int) env('AUTH_MAX_ATTEMPTS', 3),
        'lockout_minutes' => (int) env('AUTH_LOCKOUT_MINUTES', 10),
    ],

    /*
    |--------------------------------------------------------------------------
    | Registration Anti-Abuse (sign-up requests per IP)
    |--------------------------------------------------------------------------
    |
    | Each POST to /register counts as an attempt. Once the IP hits
    | max_attempts it is locked out of creating new accounts.
    |
    */

    'register' => [
        'max_attempts' => (int) env('REGISTER_MAX_ATTEMPTS', 5),
        'lockout_minutes' => (int) env('REGISTER_LOCKOUT_MINUTES', 10),
    ],

    /*
    |--------------------------------------------------------------------------
    | Lock key scope
    |--------------------------------------------------------------------------
    |
    | By default the lock is keyed purely by the visitor IP ("device / network
    | address") so no amount of account switching can dodge it. When behind a
    | NAT that hosts many genuine users, set AUTH_LOCK_INCLUDE_USER_AGENT=true
    | to also mix the browser signature into the key.
    |
    */

    'lock_key_include_user_agent' => (bool) env('AUTH_LOCK_INCLUDE_USER_AGENT', false),

];
