<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| The closure you provide to your test functions is always bound to a specific PHPUnit test
| case class. By default, that class is "PHPUnit\Framework\TestCase". Of course, you may
| need to change it using the "pest()" function to bind different classes or traits.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->beforeEach(function () {
        // Keep the global anti-DDoS limiter out of the way unless a test
        // explicitly enables it (see Security\AntiDdosTest).
        config()->set('security.ddos.enabled', false);
        config()->set('services.openrouter.key', '');
        Http::preventStrayRequests();
    })
    ->in('Feature');

/*
|--------------------------------------------------------------------------
| Expectations
|--------------------------------------------------------------------------
|
| When you're writing tests, you often need to check that values meet certain conditions. The
| "expect()" function gives you access to a set of "expectations" methods that you can use
| to assert different things. Of course, you may extend the Expectation API at any time.
|
*/

expect()->extend('toBeOne', function () {
    return $this->toBe(1);
});

/*
|--------------------------------------------------------------------------
| Functions
|--------------------------------------------------------------------------
|
| While Pest is very powerful out-of-the-box, you may have some testing code specific to your
| project that you don't want to repeat in every file. Here you can also expose helpers as
| global functions to help you to reduce the number of lines of code in your test files.
|
*/

use App\Actions\Batch\CreateEggBatchAction;
use App\Models\EggBatch;
use App\Models\User;
use Illuminate\Support\Facades\Http;

/**
 * Create a test user with a complete profile for the given role.
 */
function itlogsUser(string $role): User
{
    return User::factory()->withCompleteProfile($role)->create();
}

/**
 * Mint a test ItLogs batch for the given farm.
 */
function mintItlogsBatch(User $farm, array $overrides = []): EggBatch
{
    $payload = array_merge([
        'laying_date' => now()->subDay()->toDateString(),
        'laying_time_batch' => '07:00',
        'quantity_trays' => 30,
        'egg_grade' => 'LARGE',
        'shell_quality' => 'GRADE_A',
        'flock_id' => 'F-TEST',
        'coop_number' => 'A-1',
        'hen_age_weeks' => 30,
        'health_cert_no' => 'VC-TEST-001',
    ], $overrides);

    return app(CreateEggBatchAction::class)->handle($payload, $farm);
}
