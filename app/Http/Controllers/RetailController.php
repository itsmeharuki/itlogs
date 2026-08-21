<?php

namespace App\Http\Controllers;

use App\Actions\TransferCustodyAction;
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
     * Shelf inventory.
     */
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'shelf_status' => ['nullable', Rule::in(['ALL', 'FRESH', 'NEAR_EXPIRY', 'EXPIRED'])],
        ]);

        $inventoryQuery = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('current_owner_id', $request->user()->id)
            ->where('status', EggBatch::STATUS_DELIVERED);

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
            'inventory' => $inventory->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'inventoryPagination' => PaginationMeta::from($inventory),
            'filters' => ['shelf_status' => $validated['shelf_status'] ?? 'ALL'],
        ]);
    }

    /**
     * Incoming deliveries from distributors.
     */
    public function incoming(): Response
    {
        $incoming = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('status', EggBatch::STATUS_IN_CUSTODY)
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('retail/incoming', [
            'incoming' => $incoming->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($incoming),
        ]);
    }

    /**
     * Scan-to-receive: a single scan moves the delivery onto the shelf and
     * assigns the store as the accountable owner. No forms, no extra taps.
     */
    public function receive(EggBatch $batch, Request $request): RedirectResponse
    {
        if ($batch->status !== EggBatch::STATUS_IN_CUSTODY) {
            $message = $batch->status === EggBatch::STATUS_CREATED
                ? "Batch {$batch->reference_code} is still at the farm."
                : "Batch {$batch->reference_code} is not an incoming delivery.";

            Inertia::flash('toast', ['type' => 'warning', 'message' => $message]);

            return back();
        }

        $this->transfer->accept($batch, $request->user(), EggBatch::STATUS_DELIVERED, []);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Batch {$batch->reference_code} received and delivered."]);

        return back();
    }
}
