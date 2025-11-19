<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\Auth\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $authService)
    {
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string|min:6',
        ]);

        $result = $this->authService->login($validated['email'], $validated['password']);

        $cookieName = config('jwt.refresh_cookie.name');
        $cookiePath = config('jwt.refresh_cookie.path');
        $refreshTtlDays = config('jwt.refresh_ttl_days');

        return response()
            ->json([
                'accessToken' => $result['accessToken'],
                'user' => $result['user'],
            ])
            ->cookie(
                $cookieName,
                $result['refreshToken'],
                $refreshTtlDays * 24 * 60,
                $cookiePath,
                null,
                config('app.env') === 'production',
                true,
                false,
                'strict'
            );
    }

    public function refresh(Request $request): JsonResponse
    {
        $cookieName = config('jwt.refresh_cookie.name');
        $token = $request->cookie($cookieName);

        if (!$token) {
            return response()->json(['message' => 'Refresh token required.'], 401);
        }

        $result = $this->authService->refresh($token);

        $cookiePath = config('jwt.refresh_cookie.path');
        $refreshTtlDays = config('jwt.refresh_ttl_days');

        return response()
            ->json(['accessToken' => $result['accessToken']])
            ->cookie(
                $cookieName,
                $result['refreshToken'],
                $refreshTtlDays * 24 * 60,
                $cookiePath,
                null,
                config('app.env') === 'production',
                true,
                false,
                'strict'
            );
    }

    public function logout(Request $request): JsonResponse
    {
        $cookieName = config('jwt.refresh_cookie.name');
        $token = $request->cookie($cookieName);

        if ($token) {
            $this->authService->revokeRefreshToken($token);
        }

        return response()
            ->json(['message' => 'Logged out successfully.'])
            ->cookie($cookieName, '', -1);
    }

    public function me(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('auth_user_id');
        if (!$userId) {
            return response()->json(['message' => 'Unauthorized.'], 401);
        }

        $user = $this->authService->getCurrentUser($userId);
        return response()->json($user);
    }
}
