<?php

namespace App\Http\Controllers;

use App\Actions\TransferCustodyAction;
use App\Http\Requests\TransferCustodyRequest;
use App\Http\Resources\EggBatchResource;
use App\Models\CustodyLog;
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
        $user = $request->user();

        $myCustody = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_IN_CUSTODY)
            ->latest('created_at')
            ->get();

        return Inertia::render('logistics/index', [
            'myCustody' => $myCustody->map(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->values()->all(),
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

        $inItems = $this->logItems(
            CustodyLog::query()
                ->where('to_user_id', $user->id)
                ->where('action', CustodyLog::ACTION_ACCEPTED),
            'from',
        );

        $outItems = $this->logItems(
            CustodyLog::query()
                ->where('from_user_id', $user->id)
                ->where('action', CustodyLog::ACTION_ACCEPTED),
            'to',
        );

        $onHandItems = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_IN_CUSTODY)
            ->latest('created_at')
            ->get()
            ->map(function (EggBatch $batch) use ($user): array {
                $log = CustodyLog::query()
                    ->where('egg_batch_id', $batch->id)
                    ->where('to_user_id', $user->id)
                    ->where('action', CustodyLog::ACTION_ACCEPTED)
                    ->latest('created_at')
                    ->first();

                return [
                    'batch' => (new EggBatchResource($batch))->resolve(),
                    'moved_at' => $log?->created_at?->toIso8601String(),
                    'counterparty' => $log?->fromUser?->name ?? $batch->farm?->name,
                ];
            })
            ->values()
            ->all();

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
     * Map custody logs into inventory items (batch + movement date + counterparty).
     *
     * @param  \Illuminate\Database\Eloquent\Builder<CustodyLog>  $query
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null}>
     */
    private function logItems($query, string $counterparty = 'from'): array
    {
        return $query
            ->with(['batch.farm:id,name', 'batch.currentOwner:id,name', 'fromUser:id,name', 'toUser:id,name'])
            ->latest('created_at')
            ->get()
            ->map(function (CustodyLog $log) use ($counterparty): array {
                $batch = $log->batch;

                return [
                    'batch' => $batch ? (new EggBatchResource($batch))->resolve() : null,
                    'moved_at' => $log->created_at?->toIso8601String(),
                    'counterparty' => $counterparty === 'from'
                        ? $log->fromUser?->name
                        : $log->toUser?->name,
                ];
            })
            ->values()
            ->all();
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
