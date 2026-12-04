<?php

namespace App\Http\Controllers;

use App\Contracts\BesuBlockchainInterface;
use App\Http\Resources\CustodyLogResource;
use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use App\Services\Blockchain\DynamicHashService;
use App\Services\Blockchain\QrCodeGeneratorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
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
     * Public manual lookup: resolves a label reference to its trace page.
     *
     * Only exact UUIDs or ITL-XXXXXXXX codes resolve, responses are generic on
     * failure (no enumeration signal) and the route is rate limited.
     */
    public function find(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:120'],
        ]);

        $code = trim((string) $data['code']);
        $batch = null;

        if (Str::isUuid($code)) {
            $batch = EggBatch::query()->find($code);
        } elseif (preg_match('/^ITL-([A-Fa-f0-9]{8})$/i', $code, $matches) === 1) {
            $batch = EggBatch::query()
                ->where('id', 'like', '%-'.strtolower($matches[1]))
                ->first();
        }

        if ($batch === null) {
            return back()
                ->withInput()
                ->withErrors(['code' => 'No batch matches that code. Check the label and try again.']);
        }

        return redirect()->route('trace.show', ['batch' => $batch->id]);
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
            'farm:id,business_name,region,province,city,barangay',
            'custodyLogs.fromUser:id,role,business_name,city,province,barangay,region',
            'custodyLogs.toUser:id,role,business_name,city,province,barangay,region',
        ]);
        $batch->setRelation('currentOwner', null);

        $liveHash = $this->hashService->computeBatchHash($batch);
        $ledgerHash = $this->besu->getStateHash($batch->id);
        $batchDetails = Arr::except((new EggBatchResource($batch))->resolve(), [
            'custody_logs', 'current_owner', 'trace_url',
        ]);
        if ($batch->farm !== null) {
            $batchDetails['farm'] = Arr::except($batchDetails['farm'], ['id', 'mobile', 'business_email']);
            $batchDetails['farm']['name'] = $batch->farm->business_name ?: 'Origin farm';
        }
        $signature = $request->query('signature');

        return [
            'batch' => $batchDetails,
            'custodyLogs' => CustodyLogResource::collection($batch->custodyLogs)->resolve(),
            'verification' => [
                'signature_valid' => is_string($signature) && $this->qr->verify($batch->id, $signature),
                'live_hash' => $liveHash,
                'ledger_hash' => $ledgerHash,
                'verified' => $ledgerHash !== null && hash_equals($ledgerHash, $liveHash),
                'ledger_healthy' => $this->besu->isHealthy(),
            ],
        ];
    }
}
