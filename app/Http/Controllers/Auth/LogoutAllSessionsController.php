<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Support\UserSessions;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class LogoutAllSessionsController extends Controller
{
    /**
     * Sign out every device/browser session for this account.
     *
     * Ordinary logout ends only the current session; this is the explicit
     * "logout everywhere" action required by the session policy (O02).
     */
    public function __invoke(Request $request): RedirectResponse
    {
        $user = $request->user();

        $revoked = UserSessions::revokeAll($user);

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $revoked > 0
                ? __('Signed out of all sessions.')
                : __('Signed out.'),
        ]);

        return redirect()->route('login');
    }
}
