<?php

namespace App\Http\Controllers;

use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use App\Support\PaginationMeta;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class HistoryController extends Controller
{
    /** Farm: batches I created with their custody trail. */
    public function farm(Request $request): Response
    {
        $user = $request->user();
        $filters = $this->validatedFilters($request);

        $batches = EggBatch::query()
            ->withCustodyTrail()
            ->where('farm_id', $user->id)
            ->when($filters['search'] ?? null, fn (Builder $query, string $term) => $this->searchBatches($query, $term))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->when($filters['date_from'] ?? null, fn (Builder $query, string $date) => $query->whereDate('laying_date', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $query, string $date) => $query->whereDate('laying_date', '<=', $date))
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('history/farm', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
            'filters' => $filters,
        ]);
    }

    /** Distributor: batches I've handled with their custody trail. */
    public function distributor(Request $request): Response
    {
        $user = $request->user();
        $filters = $this->validatedFilters($request);

        $batches = EggBatch::query()
            ->withCustodyTrail()
            ->handledBy($user->id)
            ->when($filters['search'] ?? null, fn (Builder $query, string $term) => $this->searchBatches($query, $term))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->when($filters['date_from'] ?? null, fn (Builder $query, string $date) => $query->whereDate('laying_date', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $query, string $date) => $query->whereDate('laying_date', '<=', $date))
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('history/distributor', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
            'filters' => $filters,
        ]);
    }

    /**
     * Retailer: batches I've received — full custody trail.
     *
     * Detail lives inside each BatchHistoryCard's expandable section
     * (custody timeline + batch metadata + Show QR action).
     */
    public function retailer(Request $request): Response
    {
        $user = $request->user();
        $filters = $this->validatedFilters($request);

        $batches = EggBatch::query()
            ->withCustodyTrail()
            ->whereHas('custodyLogs', function ($q) use ($user) {
                $q->where('to_user_id', $user->id);
            })
            ->when($filters['search'] ?? null, fn (Builder $query, string $term) => $this->searchBatches($query, $term))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->when($filters['date_from'] ?? null, fn (Builder $query, string $date) => $query->whereDate('laying_date', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $query, string $date) => $query->whereDate('laying_date', '<=', $date))
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('history/retailer', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
            'filters' => $filters,
        ]);
    }

    /**
     * Keep history filtering server-side so large histories never reach the browser.
     *
     * @return array{search?: string, status?: string, date_from?: string, date_to?: string}
     */
    private function validatedFilters(Request $request): array
    {
        return $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(EggBatch::STATUSES)],
            'date_from' => ['nullable', 'date', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date', 'date_format:Y-m-d', 'after_or_equal:date_from'],
        ]);
    }

    /**
     * @param  Builder<EggBatch>  $query
     * @return Builder<EggBatch>
     */
    private function searchBatches(Builder $query, string $term): Builder
    {
        return $query->where(function (Builder $search) use ($term): void {
            $search
                ->where('id', 'LIKE', "%{$term}%")
                ->orWhere('flock_id', 'LIKE', "%{$term}%")
                ->orWhere('coop_number', 'LIKE', "%{$term}%")
                ->orWhere('health_cert_no', 'LIKE', "%{$term}%")
                ->orWhere('egg_grade', 'LIKE', "%{$term}%")
                ->orWhere('shell_quality', 'LIKE', "%{$term}%")
                ->orWhereHas('farm', fn (Builder $farm) => $farm->where('name', 'LIKE', "%{$term}%"))
                ->orWhereHas('currentOwner', fn (Builder $owner) => $owner->where('name', 'LIKE', "%{$term}%"));
        });
    }
}
