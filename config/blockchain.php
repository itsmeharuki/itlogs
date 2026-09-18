<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Besu Blockchain Configuration
    |--------------------------------------------------------------------------
    |
    | Set BLOCKCHAIN_USE_REAL=true to anchor batches to a live Hyperledger Besu
    | node. When false (the default) the application uses the cache-backed
    | MockBesuBlockchainService so the app runs, and the test suite passes,
    | without a node running.
    |
    | Besu does not implement eth_sendTransaction, so transactions are signed
    | locally with `private_key` and submitted via eth_sendRawTransaction. That
    | account must be funded, and `chain_id` must match the node exactly —
    | a mismatch is rejected by the node.
    |
    | Run `node scripts/deploy_eggbatch.js` to deploy the EggBatch contract and
    | fill in contract_address.
    |
    */

    'use_real_besu' => env('BLOCKCHAIN_USE_REAL', false),

    'rpc_url' => env('BLOCKCHAIN_RPC_URL', 'http://127.0.0.1:8545'),

    // Besu's built-in dev network is chain 1337. Verify with eth_chainId.
    'chain_id' => (int) env('BLOCKCHAIN_CHAIN_ID', 1337),

    // The pre-funded account of Besu's dev network.
    'from_address' => env('BLOCKCHAIN_FROM_ADDRESS', '0xfe3b557e8fb62b89f4916b721be55ceb828dbd73'),

    'private_key' => env('BLOCKCHAIN_PRIVATE_KEY', ''),

    'contract_address' => env('BLOCKCHAIN_CONTRACT_ADDRESS', ''),

    // Seconds to wait for a JSON-RPC response. The web3.php default of 1s is
    // too short for a node that shares the machine with the app.
    'rpc_timeout' => (int) env('BLOCKCHAIN_RPC_TIMEOUT', 10),

    'gas_limit' => (int) env('BLOCKCHAIN_GAS_LIMIT', 2000000),

    // Seconds to wait for an anchoring transaction to be mined. Every anchor
    // is confirmed before it is recorded, so a reverted or stuck transaction
    // rolls the batch write back instead of storing an unproven hash.
    'receipt_timeout' => (int) env('BLOCKCHAIN_RECEIPT_TIMEOUT', 30),

    // Published ABI written by scripts/deploy_eggbatch.js.
    'artifact_path' => env('BLOCKCHAIN_ARTIFACT_PATH', 'resources/blockchain/EggBatch.json'),

];
