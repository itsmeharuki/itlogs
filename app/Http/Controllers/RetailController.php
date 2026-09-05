<?php

namespace App\Http\Controllers;

use App\Actions\Batch\TransferCustodyAction;
use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use App\Services\InventoryService;
use App\Support\PaginationMeta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RetailController extends Controller
{
    public function __construct(
        private readonly TransferCustodyAction $transfer,
        private readonly InventoryService $inventory,
    ) {}

    /**
     * Incoming deliveries — batches that are IN_CUSTODY (with distributor) or CREATED (direct from farm).
     *
     * Receiving is scan-only: the incoming list is a passive directory, and the
     * batch only moves to the shelf when the retailer scans the QR label.
     */
    public function incoming(): Response
    {
        $incoming = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->whereIn('status', [EggBatch::STATUS_IN_CUSTODY, EggBatch::STATUS_CREATED])
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('retail/incoming', [
            'incoming' => $incoming->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($incoming),
        ]);
    }

    /**
     * Retailer inventory: in / on shelf / out, tracked automatically by scans.
     *
     * IN grows when the retailer scans a distributor's label, ON SHELF is the
     * sellable stock, OUT is what expired and was pulled from the shelf.
     */
    public function inventory(Request $request): Response
    {
        $user = $request->user();

        $inItems = $this->inventory->incomingItems($user);

        $onShelfItems = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_DELIVERED)
            ->notExpired()
            ->latest('created_at')
            ->get()
            ->map(fn (EggBatch $batch): array => [
                'batch' => (new EggBatchResource($batch))->resolve(),
                'moved_at' => $batch->created_at?->toIso8601String(),
                'counterparty' => $batch->farm?->name,
            ])
            ->values()
            ->all();

        $outItems = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('current_owner_id', $user->id)
            ->expired()
            ->latest('created_at')
            ->get()
            ->map(fn (EggBatch $batch): array => [
                'batch' => (new EggBatchResource($batch))->resolve(),
                'moved_at' => $batch->expiry_date?->toDateString(),
                'counterparty' => $batch->farm?->name,
            ])
            ->values()
            ->all();

        return Inertia::render('retail/inventory', [
            'inventory' => [
                'in_count' => count($inItems),
                'on_shelf' => count($onShelfItems),
                'out_count' => count($outItems),
            ],
            'inItems' => $inItems,
            'onShelfItems' => $onShelfItems,
            'outItems' => $outItems,
        ]);
    }

    /**
     * Scan-to-receive: scan the QR code to receive the batch directly to shelf.
     */
    public function receive(EggBatch $batch, Request $request): RedirectResponse
    {
        if (! in_array($batch->status, [EggBatch::STATUS_IN_CUSTODY, EggBatch::STATUS_CREATED])) {
            $message = match ($batch->status) {
                EggBatch::STATUS_DELIVERED => "Batch {$batch->reference_code} is already on the shelf.",
                EggBatch::STATUS_REJECTED => "Batch {$batch->reference_code} was rejected.",
                EggBatch::STATUS_RECALLED => "Batch {$batch->reference_code} is under recall.",
                default => "Batch {$batch->reference_code} cannot be received.",
            };

            Inertia::flash('toast', ['type' => 'warning', 'message' => $message]);

            return back();
        }

        $this->transfer->accept($batch, $request->user(), EggBatch::STATUS_DELIVERED, []);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Batch {$batch->reference_code} received and delivered to shelf."]);

        return back();
    }
}
