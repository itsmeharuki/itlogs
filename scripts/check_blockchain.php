<?php

use App\Contracts\BesuBlockchainInterface;
use App\Services\Blockchain\RealBesuBlockchainService;
use Illuminate\Contracts\Console\Kernel;

// Read-only Laravel integration check; uses the same binding/config as HTTP requests.
require __DIR__.'/../vendor/autoload.php';
$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

try {
    $service = $app->make(BesuBlockchainInterface::class);
    if (! $service instanceof RealBesuBlockchainService) {
        throw new RuntimeException('Laravel is using the mock blockchain service.');
    }
    if (! $service->isHealthy()) {
        throw new RuntimeException('Laravel cannot reach Besu.');
    }
    $service->getStateHash('itlogs-read-only-health-probe');
    echo "Laravel real Besu binding, RPC and contract read: OK\n";
} catch (Throwable $error) {
    fwrite(STDERR, $error->getMessage()."\n");
    exit(1);
}
