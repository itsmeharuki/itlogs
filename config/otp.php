<?php

return [

    /*
    |--------------------------------------------------------------------------
    | OTP Expiration (minutes)
    |--------------------------------------------------------------------------
    |
    | How many minutes an OTP code remains valid after being sent.
    | This controls the actual server-side expiry of the code.
    |
    */

    'expiration_minutes' => (int) env('OTP_EXPIRATION_MINUTES', 10),

    /*
    |--------------------------------------------------------------------------
    | OTP Page Expiration Timer (seconds)
    |--------------------------------------------------------------------------
    |
    | How many seconds the OTP verification page countdown runs before
    | the user is automatically redirected to the registration page.
    | This is a client-side UX timer that should be less than or equal to
    | expiration_minutes.
    |
    */

    'expiration_seconds' => (int) env('OTP_EXPIRATION_SECONDS', 300),

    /*
    |--------------------------------------------------------------------------
    | Maximum Verification Attempts
    |--------------------------------------------------------------------------
    |
    | The maximum number of failed verification attempts allowed per OTP code
    | before it is locked and a new code must be requested.
    |
    */

    'max_attempts' => (int) env('OTP_MAX_ATTEMPTS', 5),

    /*
    |--------------------------------------------------------------------------
    | OTP Code Length (digits)
    |--------------------------------------------------------------------------
    |
    | The number of digits in the generated OTP code.
    |
    */

    'code_length' => (int) env('OTP_CODE_LENGTH', 6),

];
