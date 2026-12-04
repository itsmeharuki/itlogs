<?php

use App\Http\Middleware\AntiDdos;
use App\Http\Middleware\EnforceInactivityTimeout;
use App\Http\Middleware\EnsureAccountIsActive;
use App\Http\Middleware\EnsureLoginOtpVerified;
use App\Http\Middleware\EnsureProfileIsComplete;
use App\Http\Middleware\EnsureUserRole;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\PreventAuthenticatedAccess;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Per-IP flood protection that applies to every request (web + api).
        $middleware->append(AntiDdos::class);

        $middleware->encryptCookies(except: ['sidebar_state']);

        $middleware->alias([
            'role' => EnsureUserRole::class,
            'guest' => PreventAuthenticatedAccess::class,
            'profile' => EnsureProfileIsComplete::class,
            'account.active' => EnsureAccountIsActive::class,
            'inactivity' => EnforceInactivityTimeout::class,
            'otp.session' => EnsureLoginOtpVerified::class,
        ]);

        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
