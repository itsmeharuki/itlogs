<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInventoryAdjustmentRequest;
use App\Models\AuditLog;
use App\Models\BatchInventory;
use App\Models\EggBatch;
use App\Models\InventoryAdjustment;
use App\Models\User;
use App\Services\Audit\AuditLogger;
use App\Services\Inventory\InventoryAdjustmentService;
use App\Support\PaginationMeta;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class InventoryAdjustmentController extends Controller
{
    public function __construct(
        private readonly InventoryAdjustmentService $adjustments,
        private readonly AuditLogger $audit,
    ) {}

    /**
     * Stock corrections for the lot this user currently holds.
     *
     * Farm owners additionally see every adjustment recorded against their
     * farm; distributors and retailers only see their own actions.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        abort_unless(in_array($user->role, (array) config('policies.inventory.adjustable_roles', []), true), 403);

        $adjustments = InventoryAdjustment::query()
            ->with(['batch:id,quantity_trays,egg_grade,status', 'actor:id,name,role'])
            ->when(
                $user->role === User::ROLE_FARM,
                fn ($q) => $q->where('farm_id', $user->id),
                fn ($q) => $q->where('actor_id', $user->id),
            )
            ->latest('created_at')
            ->latest('id')
            ->paginate(20)
            ->withQueryString();

        $holdings = BatchInventory::query()
            ->where('user_id', $user->id)
            ->where('quantity_trays', '>', 0)
            ->with(['batch:id,quantity_trays,egg_grade,status,expiry_date,farm_id'])
            ->latest('updated_at')
            ->get()
            ->map(fn (BatchInventory $holding): array => [
                'egg_batch_id' => $holding->egg_batch_id,
                'reference_code' => $holding->batch?->reference_code,
                'egg_grade' => $holding->batch?->egg_grade,
                'status' => $holding->batch?->status,
                'expiry_date' => $holding->batch?->expiry_date?->toDateString(),
                'quantity_trays' => (int) $holding->quantity_trays,
            ])
            ->values()
            ->all();

        return Inertia::render('inventory/adjustments', [
            'adjustments' => $adjustments->through(fn (InventoryAdjustment $adjustment): array => [
                'id' => $adjustment->id,
                'egg_batch_id' => $adjustment->egg_batch_id,
                'reference_code' => $adjustment->batch?->reference_code,
                'egg_grade' => $adjustment->batch?->egg_grade,
                'actor' => $adjustment->actor?->only(['id', 'name', 'role']),
                'actor_role' => $adjustment->actor_role,
                'quantity_delta' => $adjustment->quantity_delta,
                'previous_quantity' => $adjustment->previous_quantity,
                'new_quantity' => $adjustment->new_quantity,
                'reason' => $adjustment->reason,
                'notes' => $adjustment->notes,
                'created_at' => $adjustment->created_at?->toIso8601String(),
            ])->items(),
            'pagination' => PaginationMeta::from($adjustments),
            'holdings' => $holdings,
            'reasons' => config('policies.inventory.reasons'),
        ]);
    }

    /**
     * Record a signed adjustment. Validation and ownership are checked in the
     * service inside a locked transaction.
     */
    public function store(StoreInventoryAdjustmentRequest $request): RedirectResponse
    {
        $user = $request->user();
        $batch = EggBatch::query()->whereKey($request->validated('egg_batch_id'))->firstOrFail();

        try {
            $adjustment = $this->adjustments->adjust(
                $user,
                $batch,
                (int) $request->validated('quantity_delta'),
                (string) $request->validated('reason'),
                $request->validated('notes'),
                $request->validated('idempotency_key'),
            );
        } catch (AuthorizationException $exception) {
            $this->audit->record(
                action: AuditLog::ACTION_INVENTORY_ADJUSTMENT_DENIED,
                actor: $user,
                farmId: $batch->farm_id,
                subjectType: 'egg_batch',
                subjectId: $batch->id,
                result: AuditLog::RESULT_FAILURE,
            );

            abort(403, $exception->getMessage());
        } catch (ValidationException $exception) {
            throw $exception;
        }

        $verb = $adjustment->quantity_delta > 0 ? 'added' : 'removed';

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => abs($adjustment->quantity_delta).' trays '.$verb
                .' · now '.$adjustment->new_quantity.' in stock.',
        ]);

        return back();
    }
}
