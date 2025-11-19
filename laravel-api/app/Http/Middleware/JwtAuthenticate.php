<?php

namespace App\Http\Middleware;

use App\Services\Auth\JwtTokenService;
use Closure;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class JwtAuthenticate
{
    public function __construct(private readonly JwtTokenService $jwtTokens)
    {
    }

    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $authorization = $request->header('Authorization');
        $token = $authorization && str_starts_with($authorization, 'Bearer ')
            ? substr($authorization, 7)
            : null;

        if (!$token) {
            throw new AuthenticationException('Authentication required.');
        }

        try {
            $payload = $this->jwtTokens->verifyAccessToken($token);
        } catch (\Throwable $exception) {
            throw new AuthenticationException('Invalid or expired token.', $exception->getMessage(), $exception);
        }

        $request->attributes->set('auth_user_id', $payload['sub']);
        $request->attributes->set('auth_user_role', $payload['role']);

        return $next($request);
    }
}
