<?php

namespace App\Services\Auth;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class JwtTokenService
{
    private readonly string $accessSecret;
    private readonly string $refreshSecret;
    private readonly int $accessTtlMinutes;
    private readonly int $refreshTtlDays;

    public function __construct()
    {
        $this->accessSecret = config('jwt.access_secret');
        $this->refreshSecret = config('jwt.refresh_secret');
        $this->accessTtlMinutes = config('jwt.access_ttl_minutes');
        $this->refreshTtlDays = config('jwt.refresh_ttl_days');

        if (!$this->accessSecret || !$this->refreshSecret) {
            throw new \RuntimeException('JWT secrets must be configured in .env (JWT_ACCESS_SECRET, JWT_REFRESH_SECRET).');
        }
    }

    public function signAccessToken(array $payload): string
    {
        $now = time();
        $data = array_merge($payload, [
            'iat' => $now,
            'exp' => $now + ($this->accessTtlMinutes * 60),
        ]);

        return JWT::encode($data, $this->accessSecret, 'HS256');
    }

    public function signRefreshToken(array $payload): string
    {
        $now = time();
        $data = array_merge($payload, [
            'iat' => $now,
            'exp' => $now + ($this->refreshTtlDays * 24 * 60 * 60),
        ]);

        return JWT::encode($data, $this->refreshSecret, 'HS256');
    }

    public function verifyAccessToken(string $token): array
    {
        $decoded = JWT::decode($token, new Key($this->accessSecret, 'HS256'));
        return (array) $decoded;
    }

    public function verifyRefreshToken(string $token): array
    {
        $decoded = JWT::decode($token, new Key($this->refreshSecret, 'HS256'));
        return (array) $decoded;
    }

    public function decodeWithoutVerify(string $token): array
    {
        [$header, $payload] = explode('.', $token, 3);
        return json_decode(base64_decode($payload), true);
    }
}
