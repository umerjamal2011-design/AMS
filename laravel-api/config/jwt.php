<?php

return [
    'access_secret' => env('JWT_ACCESS_SECRET'),
    'refresh_secret' => env('JWT_REFRESH_SECRET'),
    'access_ttl_minutes' => (int) env('JWT_ACCESS_TTL_MINUTES', 15),
    'refresh_ttl_days' => (int) env('JWT_REFRESH_TTL_DAYS', 30),
    'refresh_cookie' => [
        'name' => env('REFRESH_TOKEN_COOKIE_NAME', 'refreshToken'),
        'path' => env('REFRESH_TOKEN_COOKIE_PATH', '/'),
    ],
];
