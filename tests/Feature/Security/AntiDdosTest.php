<?php

test('the global anti-ddos limiter returns 429 past the per-minute ceiling', function () {
    config()->set('security.ddos.enabled', true);
    config()->set('security.ddos.requests_per_minute', 3);

    foreach (range(1, 3) as $attempt) {
        $this->get('/')->assertOk();
    }

    $this->get('/')->assertTooManyRequests();
});

test('the anti-ddos limiter can be disabled through config', function () {
    config()->set('security.ddos.enabled', false);

    foreach (range(1, 5) as $attempt) {
        $this->get('/')->assertOk();
    }
});
