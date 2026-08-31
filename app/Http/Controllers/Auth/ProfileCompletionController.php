<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\CompleteProfileRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileCompletionController extends Controller
{
    /**
     * Show the profile completion step (role selection + details).
     */
    public function show(Request $request): RedirectResponse|Response
    {
        $user = $request->user();

        if ($user->hasCompletedProfile()) {
            return redirect()->route('dashboard');
        }

        // Manual registration users must verify via OTP before completing profile.
        // Social auth users (Google) are already verified by the provider.
        if (! $user->usesSocialAuth() && $user->email_verified_at === null) {
            return redirect()->route('verification.otp.show');
        }

        return Inertia::render('auth/complete-profile', [
            'roles' => User::SELF_SELECTABLE_ROLES,
            'user' => [
                'name' => $user->name,
                'role' => $user->role,
                'region' => $user->region,
                'city' => $user->city,
                'province' => $user->province,
                'barangay' => $user->barangay,
                'mobile' => $user->mobile,
                'business_name' => $user->business_name,
                'business_email' => $user->business_email,
            ],
        ]);
    }

    /**
     * Persist the completed profile and route the user into their workspace.
     */
    public function store(CompleteProfileRequest $request): RedirectResponse
    {
        $request->user()->forceFill($request->validated())->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile complete. Welcome aboard!')]);

        return redirect()->route('dashboard');
    }
}
