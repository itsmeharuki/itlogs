<?php

namespace App\Http\Controllers;

use App\Actions\Batch\TransferCustodyAction;
use App\Exceptions\BatchTransferException;
use App\Http\Requests\InventoryReportRequest;
use App\Http\Requests\TransferCustodyRequest;
use App\Http\Resources\EggBatchResource;
use App\Models\BatchInventory;
use App\Models\EggBatch;
use App\Services\InventoryReportService;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse as SymfonyStreamedResponse;

class LogisticsController extends Controller
{
    public function __construct(
        private readonly TransferCustodyAction $transfer,
        private readonly InventoryService $inventory,
        private readonly InventoryReportService $reports,
    ) {}

    /**
     * Distributor dashboard: trays currently in this distributor's custody.
     *
     * Derived from holdings (not batch status), so partial deliveries keep
     * the remaining trays visible until they are fully handed off.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        $myCustody = BatchInventory::query()
            ->where('user_id', $user->id)
            ->where('quantity_trays', '>', 0)
            ->whereHas('batch', fn ($q) => $q->whereNotIn('status', [EggBatch::STATUS_REJECTED, EggBatch::STATUS_RECALLED]))
            ->with(['batch.farm:id,name', 'batch.currentOwner:id,name'])
            ->latest('updated_at')
            ->get()
            ->map(fn (BatchInventory $holding): array => (new EggBatchResource($holding->batch))->resolve())
            ->values()
            ->all();

        return Inertia::render('logistics/index', [
            'myCustody' => $myCustody,
        ]);
    }

    /**
     * Distributor inventory: in / on hand / out, tracked automatically by scans.
     *
     * IN grows when the distributor scans a farm label (pickup), OUT grows when
     * a retailer scans this distributor's label (delivery). No manual input.
     */
    public function inventory(Request $request): Response
    {
        $user = $request->user();

        $inItems = $this->inventory->incomingItems($user);
        $outItems = $this->inventory->outgoingItems($user);
        $onHandItems = $this->inventory->distributorOnHand($user);

        return Inertia::render('logistics/inventory', [
            'inventory' => [
                'in_count' => count($inItems),
                'on_hand' => count($onHandItems),
                'out_count' => count($outItems),
            ],
            'inItems' => $inItems,
            'onHandItems' => $onHandItems,
            'outItems' => $outItems,
        ]);
    }

    /**
     * Generate a distributor inventory report for the chosen period (daily,
     * weekly or a custom range). CSV returns a download; print renders a
     * printable document page the user can print or save as PDF.
     */
    public function report(InventoryReportRequest $request): Response|SymfonyStreamedResponse
    {
        $report = $this->reports->distributorReport($request->user(), $request->validated());

        return $this->reports->respond($request, $report, 'logistics-inventory', $request->user());
    }

    /**
     * Scan-to-take-custody: scan the farmer's QR code to take custody directly.
     */
    public function pickup(EggBatch $batch, Request $request): RedirectResponse|JsonResponse
    {
        if ($this->isTerminal($batch)) {
            $message = "Batch {$batch->reference_code} is not available for pickup.";
            if ($request->wantsJson()) {
                return response()->json(['message' => $message], 409);
            }
            Inertia::flash('toast', ['type' => 'warning', 'message' => $message]);

            return back();
        }

        $data = $request->validate(TransferCustodyRequest::stockRules());
        $quantity = isset($data['quantity_trays']) ? (int) $data['quantity_trays'] : null;
        $sourceUserId = isset($data['source_user_id']) ? (int) $data['source_user_id'] : null;

        try {
            $updated = $this->transfer->accept($batch, $request->user(), EggBatch::STATUS_IN_CUSTODY, [], $quantity, $sourceUserId);
        } catch (BatchTransferException $exception) {
            if ($request->wantsJson()) {
                return response()->json(['message' => $exception->getMessage()], 409);
            }
            Inertia::flash('toast', ['type' => 'warning', 'message' => $exception->getMessage()]);

            return back();
        }

        $message = "Batch {$batch->reference_code} is now in your custody.";
        if ($request->wantsJson()) {
            return response()->json(['message' => $message, 'status' => $updated->status]);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => $message]);

        return back();
    }

    /**
     * Driver accepts or rejects custody of a batch (with transport metrics).
     */
    public function transfer(EggBatch $batch, TransferCustodyRequest $request): RedirectResponse
    {
        if ($this->isTerminal($batch)) {
            Inertia::flash('toast', ['type' => 'warning', 'message' => 'This batch can no longer be transferred.']);

            return back();
        }

        $data = $request->validated();

        if ($data['decision'] === 'reject') {
            $this->transfer->reject($batch, $request->user(), $data['rejection_reason'], $data);

            Inertia::flash('toast', ['type' => 'warning', 'message' => 'Batch rejected and rejection recorded on the ledger.']);

            return back();
        }

        $quantity = isset($data['quantity_trays']) ? (int) $data['quantity_trays'] : null;
        $sourceUserId = isset($data['source_user_id']) ? (int) $data['source_user_id'] : null;

        try {
            $this->transfer->accept($batch, $request->user(), EggBatch::STATUS_IN_CUSTODY, $data, $quantity, $sourceUserId);
        } catch (BatchTransferException $exception) {
            Inertia::flash('toast', ['type' => 'warning', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Custody accepted. Batch is now IN TRANSIT.']);

        return back();
    }

    /**
     * Rejected and recalled lots are terminal — no further custody movement.
     */
    private function isTerminal(EggBatch $batch): bool
    {
        return in_array($batch->status, [EggBatch::STATUS_REJECTED, EggBatch::STATUS_RECALLED], true);
    }
}
