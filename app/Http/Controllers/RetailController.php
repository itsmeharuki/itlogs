<?php

namespace App\Http\Controllers;

use App\Actions\Batch\TransferCustodyAction;
use App\Exceptions\BatchTransferException;
use App\Http\Requests\TransferCustodyRequest;
use App\Http\Resources\EggBatchResource;
use App\Models\CustodyLog;
use App\Models\EggBatch;
use App\Support\PaginationMeta;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RetailController extends Controller
{
    public function __construct(
        private readonly TransferCustodyAction $transfer,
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
                'batch_id' => $batch->id ?? '',
                'moved_at' => $log->created_at->toIso8601String(),
                'counterparty' => $log->fromUser->name ?? $batch?->farm->name,
                'quantity_trays' => (int) $log->quantity_trays,
            ];
        })->values()->all();

        return Inertia::render('retail/incoming', [
            'incoming' => $items,
            'pagination' => PaginationMeta::from($logs),
        ]);
    }

    /**
     * Scan-to-receive: scan the QR code to receive the batch directly to shelf.
     */
    public function receive(EggBatch $batch, Request $request): RedirectResponse|JsonResponse
    {
        if (in_array($batch->status, [EggBatch::STATUS_REJECTED, EggBatch::STATUS_RECALLED], true)) {
            $message = match ($batch->status) {
                EggBatch::STATUS_REJECTED => "Batch {$batch->reference_code} was rejected.",
                default => "Batch {$batch->reference_code} is under recall.",
            };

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
            $updated = $this->transfer->accept($batch, $request->user(), EggBatch::STATUS_DELIVERED, [], $quantity, $sourceUserId);
        } catch (BatchTransferException $exception) {
            if ($request->wantsJson()) {
                return response()->json(['message' => $exception->getMessage()], 409);
            }
            Inertia::flash('toast', ['type' => 'warning', 'message' => $exception->getMessage()]);

            return back();
        }

        $message = "Batch {$batch->reference_code} received and delivered to shelf.";
        if ($request->wantsJson()) {
            return response()->json(['message' => $message, 'status' => $updated->status]);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => $message]);

        return back();
    }
}
