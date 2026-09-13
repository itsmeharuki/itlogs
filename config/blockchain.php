<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Besu Blockchain Configuration
    |--------------------------------------------------------------------------
    |
    | Configuration for connecting to the Hyperledger Besu blockchain node.
    | When   Set use_real_besu=true to connect to a live Besu node.
    |           Set the RPC URL for development against a local node.
    |
    */

    'use_real_besu' => env('BLOCKCHAIN_USE_REAL', false),

    'rpc_url' => env('BLOCKCHAIN_RPC_URL', 'http://127.0.0.1:8545'),

];
