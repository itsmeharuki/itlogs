<?php

namespace App\Http\Controllers;

use App\Models\CustodyLog;
use App\Models\EggBatch;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ActivityNotificationController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $userId = $request->user()->id;

        $updates = CustodyLog::query()
            ->with('batch:id')
            ->whereIn('action', [CustodyLog::ACTION_ACCEPTED, CustodyLog::ACTION_REJECTED, CustodyLog::ACTION_RECALLED])
            ->where(fn ($query) => $query->where('from_user_id', $userId)->orWhere('to_user_id', $userId))
            ->latest('created_at')
            ->orderByDesc('id')
            ->limit(30)
            ->get()
            ->map(fn (CustodyLog $log): array => [
                'id' => $log->id,
                'batchId' => $log->egg_batch_id,
                'reference' => $log->batch?->reference_code,
                'action' => $log->action,
                'quantity' => $log->quantity_trays,
                'incoming' => $log->to_user_id === $userId,
                'at' => $log->created_at->toIso8601String(),
            ]);

        $expiry = EggBatch::query()
            ->whereHas('holdings', fn ($query) => $query->where('user_id', $userId)->where('quantity_trays', '>', 0))
            ->whereNotIn('status', [EggBatch::STATUS_REJECTED, EggBatch::STATUS_RECALLED])
            ->nearExpiry()
            ->orderBy('expiry_date')
            ->orderBy('id')
            ->limit(30)
            ->get()
            ->map(fn (EggBatch $batch): array => [
                'id' => $batch->id,
                'reference' => $batch->reference_code,
                'date' => $batch->expiry_date->toDateString(),
            ]);

        return Inertia::render('activity-notifications', ['updates' => $updates, 'expiry' => $expiry]);
    }
}
