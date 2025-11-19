<?php

namespace App\Services\Auth;

use App\Models\RefreshToken;
use App\Models\SchoolClass;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function __construct(private readonly JwtTokenService $jwtTokens)
    {
    }

    public function login(string $email, string $password): array
    {
        $user = User::where('email', $email)->first();

        if (!$user || !Hash::check($password, $user->password)) {
            throw ValidationException::withMessages(['email' => 'Invalid credentials.']);
        }

        $payload = ['sub' => $user->id, 'role' => $user->role];
        $accessToken = $this->jwtTokens->signAccessToken($payload);
        $refreshToken = $this->jwtTokens->signRefreshToken($payload);

        $decoded = $this->jwtTokens->decodeWithoutVerify($refreshToken);
        $expiresAt = Carbon::createFromTimestamp($decoded['exp']);

        RefreshToken::create([
            'token' => $refreshToken,
            'user_id' => $user->id,
            'expires_at' => $expiresAt,
        ]);

        $userData = [
            'id' => $user->id,
            'email' => $user->email,
            'firstName' => $user->first_name,
            'lastName' => $user->last_name,
            'role' => $user->role,
        ];

        if ($user->role === 'TEACHER') {
            $classIds = SchoolClass::where('teacher_id', $user->id)->pluck('id')->toArray();
            $userData['assignedClassIds'] = $classIds;
        }

        return [
            'accessToken' => $accessToken,
            'refreshToken' => $refreshToken,
            'user' => $userData,
        ];
    }

    public function refresh(string $token): array
    {
        $stored = RefreshToken::where('token', $token)->first();
        if (!$stored) {
            throw new AuthenticationException('Invalid refresh token.');
        }

        $payload = $this->jwtTokens->verifyRefreshToken($token);

        $newAccessToken = $this->jwtTokens->signAccessToken($payload);
        $newRefreshToken = $this->jwtTokens->signRefreshToken($payload);

        $decoded = $this->jwtTokens->decodeWithoutVerify($newRefreshToken);
        $expiresAt = Carbon::createFromTimestamp($decoded['exp']);

        DB::transaction(function () use ($stored, $newRefreshToken, $expiresAt, $payload) {
            $stored->delete();
            RefreshToken::create([
                'token' => $newRefreshToken,
                'user_id' => $payload['sub'],
                'expires_at' => $expiresAt,
            ]);
        });

        return [
            'accessToken' => $newAccessToken,
            'refreshToken' => $newRefreshToken,
        ];
    }

    public function revokeRefreshToken(string $token): void
    {
        RefreshToken::where('token', $token)->delete();
    }

    public function getCurrentUser(string $userId): array
    {
        $user = User::findOrFail($userId);

        $userData = [
            'id' => $user->id,
            'email' => $user->email,
            'firstName' => $user->first_name,
            'lastName' => $user->last_name,
            'role' => $user->role,
        ];

        if ($user->role === 'TEACHER') {
            $classIds = SchoolClass::where('teacher_id', $user->id)->pluck('id')->toArray();
            $userData['assignedClassIds'] = $classIds;
        }

        return $userData;
    }
}
