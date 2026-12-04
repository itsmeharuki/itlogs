<?php

use App\Http\Controllers\ActivityNotificationController;
use App\Http\Controllers\AddressController;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\Auth\OAuthController;
use App\Http\Controllers\Auth\OtpVerificationController;
use App\Http\Controllers\Auth\ProfileCompletionController;
use App\Http\Controllers\BatchApiController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\ConsumerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FarmBatchController;
use App\Http\Controllers\HistoryController;
use App\Http\Controllers\InventoryAdjustmentController;
use App\Http\Controllers\LogisticsController;
use App\Http\Controllers\RetailController;
use App\Http\Controllers\SystemPolicyController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware('guest')->group(function () {
    Route::inertia('/', 'welcome')->name('home');
    Route::inertia('/about', 'about')->name('about');
    Route::inertia('/contact', 'contact')->name('contact');
    Route::inertia('/terms', 'terms')->name('terms');
});
Route::inertia('/privacy', 'privacy')->name('privacy');

// Email OTP verification (manual signup) - rate limited per security rules
Route::middleware('auth')->group(function () {
    // The 'verified' middleware looks for 'verification.notice' — point it to OTP.
    Route::get('/verify', [OtpVerificationController::class, 'show'])->name('verification.notice');
    Route::get('/verify/otp', [OtpVerificationController::class, 'show'])->name('verification.otp.show');
    Route::post('/verify', [OtpVerificationController::class, 'verify'])
        ->middleware('throttle:6,1')
        ->name('verification.otp.verify');
    Route::post('/verify/resend', [OtpVerificationController::class, 'resend'])
        ->middleware('throttle:3,1')
        ->name('verification.otp.resend');
    Route::post('/verify/otp/expired', [OtpVerificationController::class, 'logoutAndRedirect'])
        ->name('verification.otp.expired');

    // Profile completion (after OTP verification)
    Route::post('/complete-profile', [ProfileCompletionController::class, 'store'])
        ->middleware(['verified', 'throttle:10,1'])
        ->name('profile.complete.store');
});

// Google OAuth
Route::middleware('guest')->prefix('auth')->group(function () {
    Route::get('/{provider}', [OAuthController::class, 'redirect'])->name('oauth.redirect');
    Route::get('/{provider}/callback', [OAuthController::class, 'callback'])->name('oauth.callback');
});

// Consumer trace (public, read-only, no registration)
Route::get('/trace/{batch}/inspect', [ConsumerController::class, 'inspect'])
    ->middleware('throttle:60,1')
    ->name('trace.inspect');
Route::get('/trace/{batch}', [ConsumerController::class, 'show'])->name('trace.show');

// Public manual lookup. Exact codes only, generic failures, rate limited so
// the page cannot be used to enumerate batches.
Route::get('/lookup', [ConsumerController::class, 'lookup'])->name('trace.lookup.show');
Route::post('/lookup', [ConsumerController::class, 'find'])
    ->middleware('throttle:10,1')
    ->name('trace.lookup.find');

// Read-only system policies (any authenticated role).
Route::get('/system-policies', [SystemPolicyController::class, 'index'])
    ->middleware(['auth', 'verified', 'account.active', 'inactivity', 'otp.session'])
    ->name('system-policies');

// Dashboard — accessible with just auth + verified (profile modal handles incomplete profiles)
Route::middleware(['auth', 'verified', 'account.active', 'inactivity', 'otp.session'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/chat', fn () => Inertia::render('chat/index'))->name('chat.index')->middleware('profile');

    // Philippine Address API (PSGC)
    Route::get('/api/address/regions', [AddressController::class, 'regions'])->name('address.regions');
    Route::get('/api/address/{regionCode}/provinces', [AddressController::class, 'provinces'])->name('address.provinces');
    Route::get('/api/address/{regionCode}/{provinceCode}/cities', [AddressController::class, 'cities'])->name('address.cities');

    // ItLogs Chatbot API
    Route::post('/api/chat', [ChatController::class, 'handle'])
        ->middleware('throttle:30,1');
    Route::post('/api/chat/stream', [ChatController::class, 'stream'])
        ->middleware('throttle:30,1');

    // Batch lookup API (used by scan pages)
    Route::get('/api/batches/{batch}', [BatchApiController::class, 'show'])->name('api.batches.show');
});

// Role-specific workspaces — require complete profile.
Route::middleware(['auth', 'verified', 'profile', 'account.active', 'inactivity', 'otp.session'])->group(function () {
    Route::get('/notifications', ActivityNotificationController::class)->name('notifications.index');

    // Stock corrections — every role may adjust only the stock it holds.
    Route::middleware('role:farm,distributor,retailer')->group(function () {
        Route::get('/inventory/adjustments', [InventoryAdjustmentController::class, 'index'])
            ->name('inventory.adjustments.index');
        Route::post('/inventory/adjustments', [InventoryAdjustmentController::class, 'store'])
            ->middleware('throttle:30,1')
            ->name('inventory.adjustments.store');
    });

    // TASK 3 - Farm origin: harvest & minting
    Route::middleware('role:farm')->prefix('farm')->name('farm.')->group(function () {
        Route::get('/batches', [FarmBatchController::class, 'index'])->name('batches.index');
        Route::get('/batches/create', [FarmBatchController::class, 'create'])->name('batches.create');
        Route::post('/batches', [FarmBatchController::class, 'store'])
            ->middleware('throttle:30,1')
            ->name('batches.store');
        Route::get('/batches/{batch}', [FarmBatchController::class, 'show'])->name('batches.show');
        Route::get('/inventory', [FarmBatchController::class, 'inventory'])->name('inventory');
        Route::get('/inventory/report', [FarmBatchController::class, 'report'])
            ->name('inventory.report');
        Route::get('/history', [HistoryController::class, 'farm'])->name('history');
        Route::get('/audit', [AuditLogController::class, 'index'])->name('audit.index');
    });

    // TASK 4 - Logistics: scan-to-take-custody dashboard
    Route::middleware('role:distributor')->prefix('logistics')->name('logistics.')->group(function () {
        Route::get('/', [LogisticsController::class, 'index'])->name('index');
        Route::post('/batches/{batch}/pickup', [LogisticsController::class, 'pickup'])
            ->middleware('throttle:30,1')
            ->name('batches.pickup');
        Route::post('/batches/{batch}/transfer', [LogisticsController::class, 'transfer'])
            ->middleware('throttle:30,1')
            ->name('batches.transfer');
        Route::get('/inventory', [LogisticsController::class, 'inventory'])->name('inventory');
        Route::get('/inventory/report', [LogisticsController::class, 'report'])
            ->name('inventory.report');
        Route::get('/history', [HistoryController::class, 'distributor'])->name('history');
    });

    // TASK 5 - Retail: scan-to-receive & shelf management
    Route::middleware('role:retailer')->prefix('retail')->name('retail.')->group(function () {
        Route::get('/', fn () => redirect()->route('retail.history'))->name('index');
        Route::post('/batches/{batch}/receive', [RetailController::class, 'receive'])
            ->middleware('throttle:30,1')
            ->name('batches.receive');
        Route::get('/history', [HistoryController::class, 'retailer'])->name('history');
    });

});

require __DIR__.'/settings.php';
