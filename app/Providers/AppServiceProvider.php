<?php

namespace App\Providers;

use App\Contracts\BesuBlockchainInterface;
use App\Models\EggBatch;
use App\Models\User;
use App\Services\Blockchain\MockBesuBlockchainService;
use App\Services\Blockchain\RealBesuBlockchainService;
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
        // Determine whether to use the real Besu node or the mock based on env
        $useRealBesu = $this->app->environment('production') || 
                       config('blockchain.use_real_besu', false);

        if ($useRealBesu) {
            $rpcUrl = config('blockchain.rpc_url', 'http://127.0.0.1:8545');
            $this->app->bind(BesuBlockchainInterface::class, function () use ($rpcUrl) {
                return new RealBesuBlockchainService($rpcUrl);
            });
        } else {
            // Default to mock for development/testing
            $this->app->bind(BesuBlockchainInterface::class, MockBesuBlockchainService::class);
        }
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
