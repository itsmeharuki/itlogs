<?php

return [

    /*
    |--------------------------------------------------------------------------
    | OTP Page Expiration Timer (seconds)
    |--------------------------------------------------------------------------
    |
    | How many seconds the OTP verification page countdown runs before
    | the user is automatically redirected to the registration page.
    | This is a client-side UX timer — the server-side OTP code expiry is
    | controlled by OtpService::EXPIRES_IN_MINUTES.
    |
    */

    'expiration_seconds' => (int) env('OTP_EXPIRATION_SECONDS', 60),

];
