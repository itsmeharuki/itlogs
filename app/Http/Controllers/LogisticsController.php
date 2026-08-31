<?php

namespace App\Http\Controllers;

use App\Actions\TransferCustodyAction;
use App\Http\Requests\TransferCustodyRequest;
use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LogisticsController extends Controller
{
    public function __construct(private readonly TransferCustodyAction $transfer) {}

    /**
     * Distributor dashboard: batches currently in custody.
     */
    public function index(Request $request): Response
    {
        $myCustody = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('current_owner_id', $request->user()->id)
            ->where('status', EggBatch::STATUS_IN_CUSTODY)
            ->latest('created_at')
            ->get();

        return Inertia::render('logistics/index', [
            'myCustody' => $myCustody->map(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->values()->all(),
        ]);
    }

    /**
     * Scan-to-take-custody: scan the farmer's QR code to take custody directly.
     */
    public function pickup(EggBatch $batch, Request $request): RedirectResponse
    {
        if ($batch->status !== EggBatch::STATUS_CREATED) {
            Inertia::flash('toast', ['type' => 'warning', 'message' => "Batch {$batch->reference_code} is not available for pickup."]);

            return back();
        }

        $this->transfer->accept($batch, $request->user(), EggBatch::STATUS_IN_CUSTODY, []);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Batch {$batch->reference_code} is now in your custody."]);

        return back();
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
            $this->transfer->accept($batch, $request->user(), EggBatch::STATUS_IN_CUSTODY, $data);

            Inertia::flash('toast', ['type' => 'success', 'message' => 'Custody accepted. Batch is now IN TRANSIT.']);
        }

        return back();
    }

    private function assertActionable(EggBatch $batch, Request $request): void
    {
        abort_if($batch->status === EggBatch::STATUS_RECALLED, 422, 'This batch is under an active RECALL and cannot be transferred.');
        abort_if($batch->status === EggBatch::STATUS_REJECTED, 422, 'This batch was already rejected.');

        $isPickup = $batch->status === EggBatch::STATUS_CREATED;
        $isOwnInCustody = $batch->status === EggBatch::STATUS_IN_CUSTODY
            && $batch->current_owner_id === $request->user()->id;

        abort_unless($isPickup || $isOwnInCustody, 403, 'This batch is not available for pickup.');
    }
}
