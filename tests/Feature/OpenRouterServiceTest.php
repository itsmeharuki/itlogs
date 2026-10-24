<?php

use App\Services\Chat\OpenRouterService;
use Illuminate\Support\Facades\Http;

test('the AI client returns without a request when unconfigured', function () {
    Http::fake();

    expect(app(OpenRouterService::class)->chat([['role' => 'user', 'content' => 'Hello']]))->toBeNull();

    Http::assertNothingSent();
});

test('the AI client retries failed models and returns the next successful reply', function () {
    config(['services.openrouter.key' => 'test-token']);
    Http::fakeSequence()
        ->push(['error' => 'Unavailable'], 503)
        ->push(['choices' => [['message' => ['content' => 'Test reply']]]]);

    expect(app(OpenRouterService::class)->chat([['role' => 'user', 'content' => 'Hello']]))->toBe('Test reply');

    Http::assertSentCount(2);
});

test('the AI client stops after all configured models fail', function () {
    config(['services.openrouter.key' => 'test-token']);
    Http::fake(['*' => Http::response(['error' => 'Rate limited'], 429)]);

    expect(app(OpenRouterService::class)->chat([['role' => 'user', 'content' => 'Hello']]))->toBeNull();

    Http::assertSentCount(4);
});

test('an unknown custom model failure does not access a negative fallback index', function () {
    config(['services.openrouter.key' => 'test-token']);
    Http::fake(['*' => Http::response(['error' => 'Unknown model'], 404)]);

    expect(app(OpenRouterService::class)->chat([['role' => 'user', 'content' => 'Hello']], 'custom-model'))->toBeNull();

    Http::assertSentCount(1);
});
