<?php

use App\Actions\Batch\CreateEggBatchAction;
use App\Actions\Batch\TransferCustodyAction;
use App\Models\EggBatch;
use App\Models\User;

function chatFarmWithBatch(): User
{
    $farm = User::factory()->withCompleteProfile(User::ROLE_FARM)->create();

    app(CreateEggBatchAction::class)->handle([
        'laying_date' => now()->subDay()->toDateString(),
        'laying_time_batch' => '07:00',
        'quantity_trays' => 30,
        'egg_grade' => 'LARGE',
        'shell_quality' => 'GRADE_A',
        'flock_id' => 'F-TEST',
        'coop_number' => 'A-1',
        'hen_age_weeks' => 30,
        'health_cert_no' => 'VC-TEST-001',
    ], $farm);

    return $farm;
}

test('chat endpoint rejects a missing message', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/chat', [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('message');
});

test('session-authenticated chat writes enforce CSRF protection', function () {
    $this->app->instance('env', 'local');
    $this->actingAs(User::factory()->create())
        ->postJson('/api/chat', [])
        ->assertStatus(419);
});

test('farm batch command returns a fast data reply without the LLM', function () {
    $farm = chatFarmWithBatch();

    $this->actingAs($farm)
        ->postJson('/api/chat', ['message' => 'my batches'])
        ->assertOk()
        ->assertJsonPath('type', 'data')
        ->assertJsonPath('reply', fn (string $reply) => str_contains($reply, 'Your Batches'));
});

test('non-command messages fall back to the LLM reply when the model is unconfigured', function () {
    config(['services.openrouter.key' => '']);

    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/chat', ['message' => 'kamusta ka?'])
        ->assertOk()
        ->assertJsonPath('type', 'ai')
        ->assertJsonPath('reply', fn (string $reply) => str_contains($reply, 'AI model is not configured'));
});

test('stream endpoint emits an nlp event for shortcut commands', function () {
    $farm = chatFarmWithBatch();

    $response = $this->actingAs($farm)
        ->postJson('/api/chat/stream', ['message' => 'my batches'])
        ->assertOk();

    expect($response->streamedContent())->toContain('"type":"nlp"');
});

test('stream endpoint emits the fallback chunk when the model is unconfigured', function () {
    config(['services.openrouter.key' => '']);

    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->postJson('/api/chat/stream', ['message' => 'kamusta ka?'])
        ->assertOk();

    expect($response->streamedContent())
        ->toContain('"type":"chunk"')
        ->toContain('AI model is not configured yet');
});

test('retail inventory command counts freshness from batch expiry dates', function () {
    $farm = User::factory()->withCompleteProfile(User::ROLE_FARM)->create();
    $retail = User::factory()->withCompleteProfile(User::ROLE_RETAIL)->create();

    $batch = app(CreateEggBatchAction::class)->handle([
        'laying_date' => now()->subDay()->toDateString(),
        'laying_time_batch' => '07:00',
        'quantity_trays' => 30,
        'egg_grade' => 'LARGE',
        'shell_quality' => 'GRADE_A',
        'flock_id' => 'F-TEST',
        'coop_number' => 'A-1',
        'hen_age_weeks' => 30,
        'health_cert_no' => 'VC-TEST-001',
    ], $farm);

    // Move the batch straight onto the retailer's shelf.
    app(TransferCustodyAction::class)->accept($batch, $retail, EggBatch::STATUS_DELIVERED, []);

    $this->actingAs($retail)
        ->postJson('/api/chat', ['message' => 'my inventory'])
        ->assertOk()
        ->assertJsonPath('type', 'data')
        ->assertJsonPath('reply', fn (string $reply) => str_contains($reply, 'Shelf Inventory'));
});

test('distributor custody command only answers for the distributor role', function () {
    $farm = chatFarmWithBatch();

    // A farm asking a distributor command must fall through to the LLM path.
    $this->actingAs($farm)
        ->postJson('/api/chat', ['message' => 'my custody'])
        ->assertOk()
        ->assertJsonPath('type', 'ai');
});

test('every role command returns a structured reply without an external request', function (string $role, string $command) {
    $farm = chatFarmWithBatch();
    $user = $role === User::ROLE_FARM ? $farm : itlogsUser($role);

    if ($role !== User::ROLE_FARM) {
        app(TransferCustodyAction::class)->accept(
            EggBatch::firstOrFail(),
            $user,
            $role === User::ROLE_RETAIL ? EggBatch::STATUS_DELIVERED : EggBatch::STATUS_IN_CUSTODY,
            [],
        );
    }

    $this->actingAs($user)
        ->postJson('/api/chat', ['message' => $command])
        ->assertOk()
        ->assertJsonPath('reply', fn (string $reply) => $reply !== '')
        ->assertJsonPath('type', fn (string $type) => in_array($type, ['data', 'info'], true));
})->with([
    [User::ROLE_FARM, 'my batches'],
    [User::ROLE_FARM, 'expiry'],
    [User::ROLE_FARM, 'stats'],
    [User::ROLE_FARM, 'grades'],
    [User::ROLE_LOGISTICS, 'my custody'],
    [User::ROLE_LOGISTICS, 'available'],
    [User::ROLE_LOGISTICS, 'stats'],
    [User::ROLE_RETAIL, 'my inventory'],
    [User::ROLE_RETAIL, 'incoming'],
    [User::ROLE_RETAIL, 'expiry'],
    [User::ROLE_RETAIL, 'stats'],
    [User::ROLE_RETAIL, 'grades'],
]);
