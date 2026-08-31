<?php

use App\Http\Controllers\Auth\OAuthController;
use App\Http\Controllers\Auth\OtpVerificationController;
use App\Http\Controllers\Auth\ProfileCompletionController;
use App\Http\Controllers\AddressController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\ConsumerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FarmBatchController;
use App\Http\Controllers\HistoryController;
use App\Http\Controllers\LogisticsController;
use App\Http\Controllers\RecallController;
use App\Http\Controllers\RetailController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    Route::inertia('/', 'welcome')->name('home');
    Route::inertia('/about', 'about')->name('about');
    Route::inertia('/contact', 'contact')->name('contact');
    Route::inertia('/privacy', 'privacy')->name('privacy');
    Route::inertia('/terms', 'terms')->name('terms');
});

// Email OTP verification (manual signup) - rate limited per security rules
Route::middleware('auth')->group(function () {
    // The 'verified' middleware looks for 'verification.notice' — point it to OTP.
    Route::get('/verify', [OtpVerificationController::class, 'show'])->name('verification.notice');
    Route::get('/verify/otp', [OtpVerificationController::class, 'show'])->name('verification.otp.show');
    Route::post('/verify', [OtpVerificationController::class, 'verify'])
        ->middleware('throttle:5,1')
        ->name('verification.otp.verify');
    Route::post('/verify/resend', [OtpVerificationController::class, 'resend'])
        ->middleware('throttle:3,5')
        ->name('verification.otp.resend');
    Route::get('/verify/otp/expired', [OtpVerificationController::class, 'logoutAndRedirect'])
        ->name('verification.otp.expired');

    // Profile completion store — used by the CompleteProfileModal on the dashboard.
    Route::post('/complete-profile', [ProfileCompletionController::class, 'store'])
        ->middleware('throttle:10,1')
        ->name('profile.complete.store');
});

// Social sign-in (Google) - Authorization Code flow
Route::middleware('guest')->group(function () {
    Route::get('/auth/{provider}', [OAuthController::class, 'redirect'])->name('oauth.redirect');
    Route::get('/auth/{provider}/callback', [OAuthController::class, 'callback'])->name('oauth.callback');
});

// Public consumer verification (zero login) - rate limited
Route::middleware('guest')->group(function () {
    Route::get('/trace', [ConsumerController::class, 'lookup'])
        ->middleware('throttle:60,1')
        ->name('trace.lookup');
    Route::get('/trace/{batch}/inspect', [ConsumerController::class, 'inspect'])
        ->middleware('throttle:60,1')
        ->name('trace.inspect');
    Route::get('/trace/{batch}', [ConsumerController::class, 'show'])
        ->middleware('throttle:60,1')
        ->name('trace.show');
});

// Dashboard + shared pages — auth + verified only.
// Incomplete profiles see the CompleteProfileModal (no separate page).
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Full-page chat (mobile) — requires complete profile
    Route::get('/chat', fn () => \Inertia\Inertia::render('chat/index'))->name('chat.index')->middleware('profile');

    // Philippine Address API (PSGC)
    Route::get('/api/address/regions', [AddressController::class, 'regions'])->name('address.regions');
    Route::get('/api/address/{regionCode}/provinces', [AddressController::class, 'provinces'])->name('address.provinces');
    Route::get('/api/address/{regionCode}/{provinceCode}/cities', [AddressController::class, 'cities'])->name('address.cities');

    // ItLogs Chatbot API
    Route::post('/api/chat', [ChatController::class, 'handle'])
        ->middleware('throttle:30,1');
    Route::post('/api/chat/stream', [ChatController::class, 'stream'])
        ->middleware('throttle:30,1');
});

// Role-specific workspaces — require complete profile.
Route::middleware(['auth', 'verified', 'profile'])->group(function () {
    // TASK 3 - Farm origin: harvest & minting
    Route::middleware('role:FARM')->prefix('farm')->name('farm.')->group(function () {
        Route::get('/batches', [FarmBatchController::class, 'index'])->name('batches.index');
        Route::get('/batches/create', [FarmBatchController::class, 'create'])->name('batches.create');
        Route::post('/batches', [FarmBatchController::class, 'store'])
            ->middleware('throttle:30,1')
            ->name('batches.store');
        Route::get('/batches/{batch}', [FarmBatchController::class, 'show'])->name('batches.show');
        Route::get('/history', [HistoryController::class, 'farm'])->name('history');
    });

    // TASK 4 - Logistics: scan-to-take-custody dashboard
    Route::middleware('role:LOGISTICS')->prefix('logistics')->name('logistics.')->group(function () {
        Route::get('/', [LogisticsController::class, 'index'])->name('index');
        Route::get('/available', [LogisticsController::class, 'available'])->name('available');
        Route::post('/batches/{batch}/pickup', [LogisticsController::class, 'pickup'])
            ->middleware('throttle:30,1')
            ->name('batches.pickup');
        Route::post('/batches/{batch}/transfer', [LogisticsController::class, 'transfer'])
            ->middleware('throttle:30,1')
            ->name('batches.transfer');
        Route::get('/history', [HistoryController::class, 'distributor'])->name('history');
    });

    // TASK 5 - Retail: scan-to-receive & shelf management
    Route::middleware('role:RETAIL')->prefix('retail')->name('retail.')->group(function () {
        Route::get('/', [RetailController::class, 'index'])->name('index');
        Route::get('/incoming', [RetailController::class, 'incoming'])->name('incoming');
        Route::post('/batches/{batch}/receive', [RetailController::class, 'receive'])
            ->middleware('throttle:30,1')
            ->name('batches.receive');
        Route::get('/history', [HistoryController::class, 'retailer'])->name('history');
    });

    // TASK 7 - Regulatory emergency recalls
    Route::middleware('role:AUDITOR')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/recalls', [RecallController::class, 'index'])->name('recalls.index');
        Route::post('/recalls', [RecallController::class, 'store'])
            ->middleware('throttle:10,1')
            ->name('recalls.store');
    });
});

require __DIR__.'/settings.php';
