<?php

namespace App\Http\Controllers;

use App\Actions\TransferCustodyAction;
use App\Http\Requests\TransferCustodyRequest;
use App\Http\Resources\CustodyLogResource;
use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use App\Support\PaginationMeta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LogisticsController extends Controller
{
    public function __construct(private readonly TransferCustodyAction $transfer) {}

    /**
     * Driver dashboard: batches available for pickup + batches in his custody.
     */
    public function index(Request $request): Response
    {
        $available = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('status', EggBatch::STATUS_CREATED)
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        $myCustody = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('current_owner_id', $request->user()->id)
            ->where('status', EggBatch::STATUS_IN_TRANSIT)
            ->latest('created_at')
            ->limit(10)
            ->get();

        return Inertia::render('logistics/index', [
            'available' => $available->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($available),
            'myCustody' => $myCustody->map(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->values()->all(),
        ]);
    }

    /**
     * Scan-and-sign entry page. Accepts an optional ?batch= query used when
     * the driver scans a tray QR code or pastes a batch id.
     */
    public function scan(Request $request): Response
    {
        $batchId = $request->query('batch');

        $batch = null;
        if ($batchId !== null && $batchId !== '') {
            $batch = EggBatch::query()
                ->with(['farm:id,name', 'currentOwner:id,name', 'custodyLogs.fromUser:id,name', 'custodyLogs.toUser:id,name'])
                ->whereKey($batchId)
                ->first();
        }

        return Inertia::render('logistics/scan', [
            'batch' => $batch ? (new EggBatchResource($batch))->resolve() : null,
            'custodyLogs' => $batch ? CustodyLogResource::collection($batch->custodyLogs)->resolve() : [],
            'notFound' => $batchId !== null && $batchId !== '' && $batch === null,
        ]);
    }

    /**
     * Scan-and-sign page for a specific batch (deep link).
     */
    public function show(EggBatch $batch, Request $request): Response
    {
        $this->assertActionable($batch, $request);

        $batch->load([
            'farm:id,name',
            'currentOwner:id,name',
            'custodyLogs.fromUser:id,name',
            'custodyLogs.toUser:id,name',
        ]);

        return Inertia::render('logistics/scan', [
            'batch' => (new EggBatchResource($batch))->resolve(),
            'custodyLogs' => CustodyLogResource::collection($batch->custodyLogs)->resolve(),
        ]);
    }

    /**
     * Driver accepts or rejects custody of a batch.
     */
    public function transfer(EggBatch $batch, TransferCustodyRequest $request): RedirectResponse
    {
        $this->assertActionable($batch, $request);

        $data = $request->validated();

        if ($data['decision'] === 'reject') {
            $this->transfer->reject($batch, $request->user(), $data['rejection_reason'], $data);

            Inertia::flash('toast', ['type' => 'warning', 'message' => 'Batch rejected and rejection recorded on the ledger.']);
        } else {
            $this->transfer->accept($batch, $request->user(), EggBatch::STATUS_IN_TRANSIT, $data);

            Inertia::flash('toast', ['type' => 'success', 'message' => 'Custody accepted. Batch is now IN TRANSIT.']);
        }

        return back();
    }

    /**
     * Guard clauses: only CREATED batches can be picked up; only the driver
     * holding a batch may transfer it further.
     */
    private function assertActionable(EggBatch $batch, Request $request): void
    {
        abort_if($batch->status === EggBatch::STATUS_RECALLED, 422, 'This batch is under an active RECALL and cannot be transferred.');
        abort_if($batch->status === EggBatch::STATUS_REJECTED, 422, 'This batch was already rejected.');

        $isPickup = $batch->status === EggBatch::STATUS_CREATED;
        $isOwnInTransit = $batch->status === EggBatch::STATUS_IN_TRANSIT
            && $batch->current_owner_id === $request->user()->id;

        abort_unless($isPickup || $isOwnInTransit, 403, 'This batch is not available for pickup.');
    }
}
