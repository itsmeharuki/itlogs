<?php

namespace App\Http\Controllers;

use App\Http\Resources\EggBatchResource;
use App\Models\EggBatch;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Role-aware overview dashboard.
     *
     * @return array<string, int>
     */
    private function statsFor(Request $request): array
    {
        $user = $request->user();

        return match ($user->role) {
            User::ROLE_FARM => [
                'total' => EggBatch::where('farm_id', $user->id)->count(),
                'in_custody' => EggBatch::where('farm_id', $user->id)->where('status', EggBatch::STATUS_IN_CUSTODY)->count(),
                'delivered' => EggBatch::where('farm_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->count(),
                'rejected' => EggBatch::where('farm_id', $user->id)->where('status', EggBatch::STATUS_REJECTED)->count(),
                'recalled' => EggBatch::where('farm_id', $user->id)->where('status', EggBatch::STATUS_RECALLED)->count(),
            ],
            User::ROLE_LOGISTICS => [
                'available' => EggBatch::where('status', EggBatch::STATUS_CREATED)->count(),
                'in_custody' => EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_IN_CUSTODY)->count(),
                'delivered' => EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->count(),
            ],
            User::ROLE_RETAIL => [
                'on_shelf' => EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->count(),
                'near_expiry' => EggBatch::where('current_owner_id', $user->id)
                    ->where('status', EggBatch::STATUS_DELIVERED)
                    ->where('expiry_date', '>=', now()->toDateString())
                    ->where('expiry_date', '<', now()->addDays(3)->toDateString())
                    ->count(),
                'expired' => EggBatch::where('current_owner_id', $user->id)
                    ->where('status', EggBatch::STATUS_DELIVERED)
                    ->where('expiry_date', '<', now()->toDateString())
                    ->count(),
            ],
            default => [
                'total' => EggBatch::count(),
                'recalled' => EggBatch::where('status', EggBatch::STATUS_RECALLED)->count(),
                'in_custody' => EggBatch::where('status', EggBatch::STATUS_IN_CUSTODY)->count(),
                'delivered' => EggBatch::where('status', EggBatch::STATUS_DELIVERED)->count(),
            ],
        };
    }

    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        // Role users land directly on their workspace - no extra dashboard hop.
        $home = match ($user->role) {
            User::ROLE_FARM => redirect()->route('farm.batches.index'),
            User::ROLE_LOGISTICS => redirect()->route('logistics.index'),
            User::ROLE_RETAIL => redirect()->route('retail.index'),
            default => null,
        };

        if ($home !== null) {
            return $home;
        }

        $recentQuery = EggBatch::query()->with(['farm:id,name', 'currentOwner:id,name']);

        if ($user->role === User::ROLE_FARM) {
            $recentQuery->where('farm_id', $user->id);
        } elseif (in_array($user->role, [User::ROLE_LOGISTICS, User::ROLE_RETAIL], true)) {
            $recentQuery->where('current_owner_id', $user->id);
        }

        $recent = $recentQuery->latest('created_at')->limit(5)->get();

        return Inertia::render('dashboard', [
            'stats' => $this->statsFor($request),
            'recentBatches' => $recent->map(fn (EggBatch $batch) => (new EggBatchResource($batch))->resolve())->values()->all(),
            'profileIncomplete' => ! $user->hasCompletedProfile(),
            'roles' => User::SELF_SELECTABLE_ROLES,
            'profileUser' => [
                'name' => $user->name,
                'role' => $user->role,
                'region' => $user->region,
                'city' => $user->city,
                'province' => $user->province,
                'barangay' => $user->barangay,
                'mobile' => $user->mobile,
                'business_name' => $user->business_name,
                'business_email' => $user->business_email,
                'email' => $user->email,
            ],
        ]);
    }
}
