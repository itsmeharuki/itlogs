<?php

namespace App\Providers;

use App\Contracts\BesuBlockchainInterface;
use App\Models\EggBatch;
use App\Models\User;
use App\Services\Blockchain\MockBesuBlockchainService;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Route all ledger reads/writes through the mock until a live Besu
        // node is available. Swap this binding for a web3.php implementation.
        $this->app->bind(BesuBlockchainInterface::class, MockBesuBlockchainService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureGates();
    }

    /**
     * Register authorization gates for domain entities.
     */
    protected function configureGates(): void
    {
        Gate::define('farm-batch', fn (User $user, EggBatch $batch): bool => $user->role === User::ROLE_FARM && $batch->farm_id === $user->id,
        );
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
