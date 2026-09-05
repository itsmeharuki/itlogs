<?php

namespace App\Http\Controllers;

use App\Actions\Batch\TransferCustodyAction;
use App\Exceptions\BatchTransferException;
use App\Http\Resources\EggBatchResource;
use App\Models\CustodyLog;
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
     * Incoming = actual receiving events for THIS retailer.
     *
     * A delivery only appears after the retailer scanned the label and the
     * custody transfer completed. Nothing is ever preloaded from another
     * actor's stock — no scan/claim means no incoming row.
     */
    public function incoming(Request $request): Response
    {
        $user = $request->user();

        $logs = CustodyLog::query()
            ->with(['batch.farm:id,name', 'batch.currentOwner:id,name', 'fromUser:id,name'])
            ->where('to_user_id', $user->id)
            ->where('action', CustodyLog::ACTION_ACCEPTED)
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        $items = $logs->map(function (CustodyLog $log): array {
            $batch = $log->batch;

            return [
                'batch' => $batch ? (new EggBatchResource($batch))->resolve() : null,
                'batch_id' => $batch?->id ?? '',
                'moved_at' => $log->created_at?->toIso8601String(),
                'counterparty' => $log->fromUser?->name ?? $batch?->farm?->name,
                'quantity_trays' => (int) $log->quantity_trays,
            ];
        })->values()->all();

        return Inertia::render('retail/incoming', [
            'incoming' => $items,
            'pagination' => PaginationMeta::from($logs),
        ]);
    }

    /**
     * Retailer inventory: in / on shelf / out, tracked automatically by scans.
     *
     * IN grows when the retailer scans a distributor's (or farm's) label,
     * ON SHELF is the current sellable stock, OUT is what expired and should
     * be pulled from the shelf. Quantities come from the holdings table.
     */
    public function inventory(Request $request): Response
    {
        $user = $request->user();

        $inItems = $this->inventory->incomingItems($user);
        $onShelfItems = $this->inventory->retailerOnShelf($user);
        $outItems = $this->inventory->retailerExpired($user);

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
        if (in_array($batch->status, [EggBatch::STATUS_REJECTED, EggBatch::STATUS_RECALLED], true)) {
            $message = match ($batch->status) {
                EggBatch::STATUS_REJECTED => "Batch {$batch->reference_code} was rejected.",
                EggBatch::STATUS_RECALLED => "Batch {$batch->reference_code} is under recall.",
                default => "Batch {$batch->reference_code} cannot be received.",
            };

            Inertia::flash('toast', ['type' => 'warning', 'message' => $message]);

            return back();
        }

        $quantity = $request->integer('quantity_trays') ?: null;
        $sourceUserId = $request->filled('source_user_id') ? (int) $request->input('source_user_id') : null;

        try {
            $this->transfer->accept($batch, $request->user(), EggBatch::STATUS_DELIVERED, [], $quantity, $sourceUserId);
        } catch (BatchTransferException $exception) {
            Inertia::flash('toast', ['type' => 'warning', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => "Batch {$batch->reference_code} received and delivered to shelf."]);

        return back();
    }
}
