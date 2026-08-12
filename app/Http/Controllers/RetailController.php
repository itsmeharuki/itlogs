<?php

namespace App\Http\Controllers;

use App\Actions\TransferCustodyAction;
use App\Http\Requests\TransferCustodyRequest;
use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use App\Support\PaginationMeta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RetailController extends Controller
{
    public function __construct(private readonly TransferCustodyAction $transfer) {}

    /**
     * Receiving bay (incoming IN_TRANSIT deliveries) + shelf inventory.
     */
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'shelf_status' => ['nullable', Rule::in(['ALL', 'FRESH', 'NEAR_EXPIRY', 'EXPIRED'])],
        ]);

        $incoming = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('status', EggBatch::STATUS_IN_TRANSIT)
            ->latest('created_at')
            ->paginate(5, ['*'], 'incoming_page')
            ->withQueryString();

        $inventoryQuery = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('current_owner_id', $request->user()->id)
            ->where('status', EggBatch::STATUS_ON_SHELF);

        $inventoryQuery = match ($validated['shelf_status'] ?? 'ALL') {
            'FRESH' => $inventoryQuery->where('expiry_date', '>=', now()->addDays(10)->toDateString()),
            'NEAR_EXPIRY' => $inventoryQuery
                ->where('expiry_date', '>=', now()->toDateString())
                ->where('expiry_date', '<', now()->addDays(3)->toDateString()),
            'EXPIRED' => $inventoryQuery->where('expiry_date', '<', now()->toDateString()),
            default => $inventoryQuery,
        };

        $inventory = $inventoryQuery
            ->latest('created_at')
            ->paginate(15, ['*'], 'shelf_page')
            ->withQueryString();

        return Inertia::render('retail/index', [
            'incoming' => $incoming->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'incomingPagination' => PaginationMeta::from($incoming),
            'inventory' => $inventory->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'inventoryPagination' => PaginationMeta::from($inventory),
            'filters' => ['shelf_status' => $validated['shelf_status'] ?? 'ALL'],
        ]);
    }

    /**
     * Store clerk accepts an incoming delivery onto the shelf.
     */
    public function receive(EggBatch $batch, TransferCustodyRequest $request): RedirectResponse
    {
        abort_if($batch->status !== EggBatch::STATUS_IN_TRANSIT, 422, 'This batch is not in transit.');

        $data = $request->validated();

        if ($data['decision'] === 'reject') {
            $this->transfer->reject($batch, $request->user(), $data['rejection_reason'], $data);

            Inertia::flash('toast', ['type' => 'warning', 'message' => 'Delivery rejected and recorded on the ledger.']);
        } else {
            $this->transfer->accept($batch, $request->user(), EggBatch::STATUS_ON_SHELF, $data);

            Inertia::flash('toast', ['type' => 'success', 'message' => 'Delivery accepted. Batch is now ON SHELF.']);
        }

        return back();
    }
}
