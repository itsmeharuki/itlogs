<?php

namespace App\Http\Controllers;

use App\Actions\Batch\CreateEggBatchAction;
use App\Http\Requests\InventoryReportRequest;
use App\Http\Requests\StoreBatchRequest;
use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use App\Services\InventoryReportService;
use App\Services\InventoryService;
use App\Support\PaginationMeta;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse as SymfonyStreamedResponse;

class FarmBatchController extends Controller
{
    public function __construct(
        private readonly CreateEggBatchAction $createBatch,
        private readonly InventoryService $inventory,
        private readonly InventoryReportService $reports,
    ) {}

    /**
     * Paginated list of batches minted by the authenticated farm.
     */
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in(EggBatch::STATUSES)],
            'date_from' => ['nullable', 'date', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date', 'date_format:Y-m-d', 'after_or_equal:date_from'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $perPage = min((int) ($validated['per_page'] ?? 15), 100);

        $batches = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('farm_id', $request->user()->id)
            ->when($request->filled('search'), fn ($q) => $q->search(
                $request->string('search')->toString(),
                ['id', 'flock_id', 'coop_number', 'health_cert_no'],
            ))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->status))
            ->when($request->filled('date_from'), fn ($q) => $q->whereDate('laying_date', '>=', $request->date_from))
            ->when($request->filled('date_to'), fn ($q) => $q->whereDate('laying_date', '<=', $request->date_to))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('farm/batches', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
            'filters' => $request->only(['search', 'status', 'date_from', 'date_to']),
        ]);
    }

    /**
     * Farm inventory: minted (in), current stock (on hand) and shipped-out
     * movements, derived automatically from custody logs and holdings —
     * no manual input.
     */
    public function inventory(Request $request): Response
    {
        $inItems = $this->inventory->farmIncomingItems($request->user());
        $onHandItems = $this->inventory->farmOnHand($request->user());
        $outItems = $this->inventory->outgoingItems($request->user());

        return Inertia::render('farm/inventory', [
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
     * Generate a farm inventory report for the chosen period (daily, weekly
     * or a custom range). CSV returns a download; print renders a printable
     * document page the user can print or save as PDF.
     */
    public function report(InventoryReportRequest $request): Response|SymfonyStreamedResponse
    {
        $report = $this->reports->farmReport($request->user(), $request->validated());

        return $this->reports->respond($request, $report, 'farm-inventory', $request->user());
    }

    /**
     * Harvest & minting form.
     */
    public function create(): Response
    {
        return Inertia::render('farm/create-batch');
    }

    /**
     * Mint a new batch. Renders the form again with the printable tray label.
     */
    public function store(StoreBatchRequest $request): Response
    {
        $batch = $this->createBatch->handle($request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Batch minted and anchored to the ledger.']);

        return Inertia::render('farm/create-batch', [
            'createdBatch' => (new EggBatchResource(
                $batch->load(['farm:id,name', 'currentOwner:id,name']),
            ))->resolve(),
        ]);
    }

    /**
     * Printable tray label with HMAC QR code.
     */
    public function show(EggBatch $batch, Request $request): Response
    {
        Gate::authorize('farm-batch', $batch);

        $resource = (new EggBatchResource($batch->load(['farm:id,name', 'currentOwner:id,name'])))->resolve();

        return Inertia::render('farm/batch-label', [
            'batch' => $resource,
            'breadcrumbs' => [
                ['title' => 'My Batches', 'href' => route('farm.batches.index')],
                ['title' => $resource['reference_code'], 'href' => route('farm.batches.show', $batch)],
            ],
        ]);
    }
}
