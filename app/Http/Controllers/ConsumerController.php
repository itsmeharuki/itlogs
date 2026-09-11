<?php

namespace App\Http\Controllers;

use App\Contracts\BesuBlockchainInterface;
use App\Http\Resources\CustodyLogResource;
use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use App\Services\Blockchain\DynamicHashService;
use App\Services\Blockchain\QrCodeGeneratorService;
use Illuminate\Http\JsonResponse;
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
        return Inertia::render('consumer/trace', $this->verificationPayload($batch, $request));
    }

    /**
     * JSON payload for the in-site verify modal (no navigation required).
     */
    public function inspect(EggBatch $batch, Request $request): JsonResponse
    {
        return response()->json($this->verificationPayload($batch, $request));
    }

    /**
     * Shared live-verification payload: batch, full handling history, and the
     * dynamic hash comparison against the Besu ledger.
     *
     * @return array<string, mixed>
     */
    private function verificationPayload(EggBatch $batch, Request $request): array
    {
        $batch->load([
            'farm:id,name,business_name,region,province,city,barangay,mobile,business_email',
            'currentOwner:id,name',
            'custodyLogs.fromUser:id,name,role,business_name,city,province,barangay,region',
            'custodyLogs.toUser:id,name,role,business_name,city,province,barangay,region',
        ]);

        $liveHash = $this->hashService->computeBatchHash($batch);
        $ledgerHash = $this->besu->getStateHash($batch->id);

        return [
            'batch' => (new EggBatchResource($batch))->resolve(),
            'custodyLogs' => CustodyLogResource::collection($batch->custodyLogs)->resolve(),
            'verification' => [
                'signature_valid' => $this->qr->verify($batch->id, $request->query('signature')),
                'live_hash' => $liveHash,
                'ledger_hash' => $ledgerHash,
                'verified' => $ledgerHash !== null && hash_equals($ledgerHash, $liveHash),
                'ledger_healthy' => $this->besu->isHealthy(),
            ],
        ];
    }
}
