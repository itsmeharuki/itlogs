<?php

namespace App\Http\Controllers;

use App\Contracts\BesuBlockchainInterface;
use App\Http\Resources\CustodyLogResource;
use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use App\Services\DynamicHashService;
use App\Services\QrCodeGeneratorService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ConsumerController extends Controller
{
    public function __construct(
        private readonly DynamicHashService $hashService,
        private readonly BesuBlockchainInterface $besu,
        private readonly QrCodeGeneratorService $qr,
    ) {}

    /**
     * Public zero-login entry point for entering a batch UUID.
     */
    public function lookup(): Response
    {
        return Inertia::render('consumer/lookup');
    }

    /**
     * Public zero-login trace & verification page.
     *
     * Recomputes the live SHA-256 from current DB fields and compares it
     * against the state hash anchored in the Besu ledger. Any direct DB
     * modification produces a mismatch => DATA TAMPERED.
     */
    public function show(EggBatch $batch, Request $request): Response
    {
        $batch->load([
            'farm:id,name',
            'currentOwner:id,name',
            'custodyLogs.fromUser:id,name',
            'custodyLogs.toUser:id,name',
        ]);

        $liveHash = $this->hashService->computeBatchHash($batch);
        $ledgerHash = $this->besu->getStateHash($batch->id);

        return Inertia::render('consumer/trace', [
            'batch' => new EggBatchResource($batch),
            'custodyLogs' => CustodyLogResource::collection($batch->custodyLogs)->resolve(),
            'verification' => [
                'signature_valid' => $this->qr->verify($batch->id, $request->query('signature')),
                'live_hash' => $liveHash,
                'ledger_hash' => $ledgerHash,
                'verified' => $ledgerHash !== null && hash_equals($ledgerHash, $liveHash),
                'ledger_healthy' => $this->besu->isHealthy(),
            ],
        ]);
    }
}
