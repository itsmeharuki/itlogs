<?php

namespace App\Http\Responses;

use App\Models\OtpCode;
use App\Services\Auth\OtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Laravel\Fortify\Contracts\RegisterResponse as RegisterResponseContract;
use Symfony\Component\HttpFoundation\Response;

class RegisterResponse implements RegisterResponseContract
{
    /**
     * Create an HTTP response that represents the object.
     *
     * @param  Request  $request
     * @return Response
     */
    public function toResponse($request)
    {
        if ($request->wantsJson()) {
            return new JsonResponse('', 201);
        }

        // Kick off email verification before letting the user continue.
        if (! OtpCode::activeForUser($request->user()->id, OtpCode::PURPOSE_EMAIL_VERIFICATION)->exists()) {
            app(OtpService::class)->send($request->user(), OtpCode::PURPOSE_EMAIL_VERIFICATION);
        }

        return redirect()->route('verification.otp.show');
    }
}
