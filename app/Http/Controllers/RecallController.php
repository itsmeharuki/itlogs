<?php

namespace App\Http\Controllers;

use App\Actions\TriggerRecallAction;
use App\Http\Requests\TriggerRecallRequest;
use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use App\Support\PaginationMeta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RecallController extends Controller
{
    public function __construct(private readonly TriggerRecallAction $recall) {}

    /**
     * Regulatory dashboard: search by batch id / flock id / health cert no.
     */
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in(EggBatch::STATUSES)],
        ]);

        $batches = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->when($request->filled('search'), fn ($q) => $q->where(function ($qq) use ($request): void {
                $search = $request->string('search')->toString();
                $qq->where('id', 'LIKE', "%{$search}%")
                    ->orWhere('flock_id', 'LIKE', "%{$search}%")
                    ->orWhere('health_cert_no', 'LIKE', "%{$search}%");
            }))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->status))
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/recalls', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
            'filters' => $request->only(['search', 'status']),
            'stats' => [
                'total' => EggBatch::count(),
                'recalled' => EggBatch::where('status', EggBatch::STATUS_RECALLED)->count(),
                'in_custody' => EggBatch::where('status', EggBatch::STATUS_IN_CUSTODY)->count(),
                'delivered' => EggBatch::where('status', EggBatch::STATUS_DELIVERED)->count(),
            ],
        ]);
    }

    /**
     * Initiate an emergency recall.
     */
    public function store(TriggerRecallRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $batch = EggBatch::query()->whereKey($validated['batch_id'])->firstOrFail();

        $this->recall->handle($batch, $request->user(), $validated['reason'] ?? null);

        Inertia::flash('toast', [
            'type' => 'warning',
            'message' => "Recall initiated for {$batch->reference_code}. Consumer views are now blocked.",
        ]);

        return back();
    }
}
