<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Models\OtpCode;
use App\Models\User;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
            'roles' => User::SELF_SELECTABLE_ROLES,
        ]);
    }

    /**
     * Update the user's profile information and optional profile picture.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $data = $request->validated();

        if ($request->hasFile('avatar')) {
            $oldAvatar = $request->user()->avatar;

            // Social-provider avatars are remote URLs - never touch those.
            if ($oldAvatar !== null && ! str_starts_with($oldAvatar, 'http')) {
                Storage::disk('public')->delete($oldAvatar);
            }

            $data['avatar'] = $request->file('avatar')->store('avatars', 'public');
        }

        $request->user()->fill($data);

        $user = $request->user();
        try {
            DB::transaction(function () use ($user): void {
                $emailChanged = $user->isDirty('email');
                if ($emailChanged) {
                    $user->email_verified_at = null;
                }
                $user->save();
                if ($emailChanged) {
                    OtpCode::where('user_id', $user->id)->whereNull('consumed_at')->update(['consumed_at' => now()]);
                }
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['email' => __('This email is already associated with an account.')]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile updated.')]);

        return to_route('profile.edit');
    }

    /**
     * Delete the user's profile.
     */
    public function destroy(ProfileDeleteRequest $request): RedirectResponse
    {
        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
