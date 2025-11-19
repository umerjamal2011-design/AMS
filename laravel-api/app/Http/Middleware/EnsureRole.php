<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        if (empty($roles)) {
            return $next($request);
        }

        $currentRole = $request->attributes->get('auth_user_role');
        if (!$currentRole || !in_array($currentRole, $roles, true)) {
            throw new AuthorizationException('Forbidden.');
        }

        return $next($request);
    }
}
