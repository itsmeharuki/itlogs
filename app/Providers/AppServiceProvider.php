<?php

namespace App\Providers;

use App\Contracts\BesuBlockchainInterface;
use App\Exceptions\BlockchainException;
use App\Models\EggBatch;
use App\Models\User;
use App\Observers\EggBatchObserver;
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
        // The binding is env-driven so behaviour is the same in every
        // environment: BLOCKCHAIN_USE_REAL=true anchors to a live Besu node,
        // otherwise the cache-backed mock keeps the app usable without one.
        if (config('blockchain.use_real_besu', false)) {
            $this->app->bind(BesuBlockchainInterface::class, function (): RealBesuBlockchainService {
                $artifact = $this->publishedContract();

                /** @var array<int, array<string, mixed>> $abi */
                $abi = is_array($artifact['abi'] ?? null) ? $artifact['abi'] : [];

                return new RealBesuBlockchainService(
                    rpcUrl: (string) config('blockchain.rpc_url'),
                    chainId: (int) config('blockchain.chain_id'),
                    fromAddress: (string) config('blockchain.from_address'),
                    privateKey: (string) config('blockchain.private_key'),
                    // The published artifact is authoritative: a container deploy
                    // records the address there, so it never has to be copied
                    // into .env. BLOCKCHAIN_CONTRACT_ADDRESS still wins when set.
                    contractAddress: (string) (config('blockchain.contract_address') ?: ($artifact['address'] ?? '')),
                    abi: $abi,
                    timeout: (int) config('blockchain.rpc_timeout'),
                    gasLimit: (int) config('blockchain.gas_limit'),
                    receiptTimeout: (int) config('blockchain.receipt_timeout'),
                );
            });

            return;
        }

        $this->app->bind(BesuBlockchainInterface::class, MockBesuBlockchainService::class);
    }

    /**
     * The published EggBatch artifact, written by scripts/deploy_eggbatch.js.
     *
     * @return array<string, mixed>
     */
    protected function publishedContract(): array
    {
        $path = base_path((string) config('blockchain.artifact_path'));

        if (! is_file($path)) {
            throw BlockchainException::notConfigured(
                'the published EggBatch ABI — run `node scripts/deploy_eggbatch.js`'
            );
        }

        $artifact = json_decode((string) file_get_contents($path), true);

        return is_array($artifact) ? $artifact : [];
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureGates();

        // Farm record changes feed the scoped audit trail (F12 / S04).
        EggBatch::observe(EggBatchObserver::class);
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
