<?php

namespace App\Http\Controllers;

use App\Actions\TransferCustodyAction;
use App\Http\Requests\TransferCustodyRequest;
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
     * Available batches at farms for pickup.
     */
    public function available(): Response
    {
        $available = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('status', EggBatch::STATUS_CREATED)
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('logistics/available', [
            'available' => $available->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($available),
        ]);
    }

    /**
     * Scan-to-take-custody: a single scan assigns the batch to the driver.
     * No forms, no extra clicks - the driver's name becomes the accountable
     * owner the moment the tray label is scanned.
     */
    public function pickup(EggBatch $batch, Request $request): RedirectResponse
    {
        if (! $this->isPickupable($batch)) {
            Inertia::flash('toast', ['type' => 'warning', 'message' => "Batch {$batch->reference_code} is not available for pickup right now."]);

            return back();
        }

        $this->transfer->accept($batch, $request->user(), EggBatch::STATUS_IN_CUSTODY, []);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Batch {$batch->reference_code} is now assigned to you."]);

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

    /**
     * Guard clauses: only CREATED batches can be picked up; only the driver
     * holding a batch may transfer it further.
     */
    private function assertActionable(EggBatch $batch, Request $request): void
    {
        abort_if($batch->status === EggBatch::STATUS_RECALLED, 422, 'This batch is under an active RECALL and cannot be transferred.');
        abort_if($batch->status === EggBatch::STATUS_REJECTED, 422, 'This batch was already rejected.');

        $isPickup = $batch->status === EggBatch::STATUS_CREATED;
        $isOwnInCustody = $batch->status === EggBatch::STATUS_IN_CUSTODY
            && $batch->current_owner_id === $request->user()->id;

        abort_unless($isPickup || $isOwnInCustody, 403, 'This batch is not available for pickup.');
    }

    /**
     * Scan-time guard: a batch is pickable only while it is still at the
     * farm (CREATED). Once someone else has taken it, recalled, or rejected
     * it, the scan is refused with a friendly toast instead of an error page.
     */
    private function isPickupable(EggBatch $batch): bool
    {
        return $batch->status === EggBatch::STATUS_CREATED;
    }
}
