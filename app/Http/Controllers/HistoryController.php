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
    /**
     * Farm: batches I created — stats + custody trail.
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

        // Stats
        $allBatches = EggBatch::where('farm_id', $user->id);
        $total = $allBatches->count();
        $inCustody = (clone $allBatches)->where('status', EggBatch::STATUS_IN_CUSTODY)->count();
        $delivered = (clone $allBatches)->where('status', EggBatch::STATUS_DELIVERED)->count();
        $rejected = (clone $allBatches)->where('status', EggBatch::STATUS_REJECTED)->count();
        $recalled = (clone $allBatches)->where('status', EggBatch::STATUS_RECALLED)->count();

        return Inertia::render('history/farm', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
            'stats' => compact('total', 'inCustody', 'delivered', 'rejected', 'recalled'),
        ]);
    }

    /**
     * Distributor: batches I've handled — stats + custody trail.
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

        // Stats
        $handled = EggBatch::whereHas('custodyLogs', function ($q) use ($user) {
            $q->where('from_user_id', $user->id)
                ->orWhere('to_user_id', $user->id);
        });
        $total = $handled->count();
        $pickedUp = EggBatch::whereHas('custodyLogs', function ($q) use ($user) {
            $q->where('to_user_id', $user->id);
        })->where('status', EggBatch::STATUS_IN_CUSTODY)->count();
        $delivered = EggBatch::whereHas('custodyLogs', function ($q) use ($user) {
            $q->where('from_user_id', $user->id);
        })->where('status', EggBatch::STATUS_DELIVERED)->count();
        $rejected = EggBatch::whereHas('custodyLogs', function ($q) use ($user) {
            $q->where('from_user_id', $user->id);
        })->where('status', EggBatch::STATUS_REJECTED)->count();

        return Inertia::render('history/distributor', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
            'stats' => compact('total', 'pickedUp', 'delivered', 'rejected'),
        ]);
    }

    /**
     * Retailer: batches I've received — stats + custody trail.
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

        // Stats
        $received = EggBatch::whereHas('custodyLogs', function ($q) use ($user) {
            $q->where('to_user_id', $user->id);
        });
        $total = $received->count();
        $fresh = (clone $received)->where('status', EggBatch::STATUS_DELIVERED)
            ->where('expiry_date', '>=', now()->addDays(10)->toDateString())->count();
        $nearExpiry = (clone $received)->where('status', EggBatch::STATUS_DELIVERED)
            ->where('expiry_date', '>=', now()->toDateString())
            ->where('expiry_date', '<', now()->addDays(3)->toDateString())->count();
        $expired = (clone $received)->where('expiry_date', '<', now()->toDateString())->count();

        return Inertia::render('history/retailer', [
            'batches' => $batches->through(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->items(),
            'pagination' => PaginationMeta::from($batches),
            'stats' => compact('total', 'fresh', 'nearExpiry', 'expired'),
        ]);
    }
}
