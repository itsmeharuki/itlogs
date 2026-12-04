<?php

use App\Models\User;

test('the public lookup page renders without authentication', function () {
    $this->get(route('trace.lookup.show'))->assertOk();
});

test('a full batch id resolves to the public trace page', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    $this->post(route('trace.lookup.find'), ['code' => $batch->id])
        ->assertRedirect(route('trace.show', ['batch' => $batch->id]));
});

test('the printed ITL reference resolves to the same batch', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    $this->post(route('trace.lookup.find'), ['code' => $batch->reference_code])
        ->assertRedirect(route('trace.show', ['batch' => $batch->id]));
});

test('an unknown code returns a generic error without revealing records', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    mintItlogsBatch($farm);

    $this->post(route('trace.lookup.find'), ['code' => 'ITL-DOESNOTEXIST'])
        ->assertSessionHasErrors('code');

    $this->post(route('trace.lookup.find'), ['code' => 'ITL-00000000'])
        ->assertSessionHasErrors('code');
});

test('partial identifiers are refused', function () {
    $farm = itlogsUser(User::ROLE_FARM);
    $batch = mintItlogsBatch($farm);

    $this->post(route('trace.lookup.find'), ['code' => substr($batch->id, 0, 8)])
        ->assertSessionHasErrors('code');

    $this->post(route('trace.lookup.find'), ['code' => substr($batch->reference_code, 0, 8)])
        ->assertSessionHasErrors('code');
});
