<?php

namespace App\Http\Controllers;

use App\Http\Resources\EggBatchResource;
use App\Models\CustodyLog;
use App\Models\EggBatch;
use App\Support\PaginationMeta;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HistoryController extends Controller
{
    /**
     * Farm: batches I created + their custody logs (who scanned my eggs).
     */
    public function farm(Request $request): Response
    {
        $user = $request->user();

        $batches = EggBatch::query()
            ->with([
                'farm:id,name',
                'currentOwner:id,name',
                'custodyLogs.fromUser:id,name,role',
                'custodyLogs.toUser:id,name,role',
            ])
            ->where('farm_id', $user->id)
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('history/farm', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
        ]);
    }

    /**
     * Distributor: batches I've handled + custody logs showing my scans
     * and which retailer received from me.
     */
    public function distributor(Request $request): Response
    {
        $user = $request->user();

        $batches = EggBatch::query()
            ->with([
                'farm:id,name',
                'currentOwner:id,name',
                'custodyLogs.fromUser:id,name,role',
                'custodyLogs.toUser:id,name,role',
            ])
            ->whereHas('custodyLogs', function ($q) use ($user) {
                $q->where('from_user_id', $user->id)
                    ->orWhere('to_user_id', $user->id);
            })
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('history/distributor', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
        ]);
    }

    /**
     * Retailer: batches I've received + custody logs showing who delivered to me.
     */
    public function retailer(Request $request): Response
    {
        $user = $request->user();

        $batches = EggBatch::query()
            ->with([
                'farm:id,name',
                'currentOwner:id,name',
                'custodyLogs.fromUser:id,name,role',
                'custodyLogs.toUser:id,name,role',
            ])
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
