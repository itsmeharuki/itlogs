<?php

namespace App\Http\Controllers;

use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use App\Support\PaginationMeta;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HistoryController extends Controller
{
    /** Farm: batches I created with their custody trail. */
    public function farm(Request $request): Response
    {
        $user = $request->user();

        $batches = EggBatch::query()
            ->withCustodyTrail()
            ->where('farm_id', $user->id)
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('history/farm', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
        ]);
    }

    /** Distributor: batches I've handled with their custody trail. */
    public function distributor(Request $request): Response
    {
        $user = $request->user();

        $batches = EggBatch::query()
            ->withCustodyTrail()
            ->handledBy($user->id)
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('history/distributor', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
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

        $batches = EggBatch::query()
            ->withCustodyTrail()
            ->whereHas('custodyLogs', function ($q) use ($user) {
                $q->where('to_user_id', $user->id);
            })
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('history/retailer', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
        ]);
    }
}
