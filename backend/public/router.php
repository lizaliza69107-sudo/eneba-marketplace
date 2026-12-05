<?php

declare(strict_types=1);

// Router for PHP's built-in server when the built site and the API share one address.
// Development can keep using Vite on port 5173 and the API on port 8000.

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?? '/';

if (str_starts_with($path, '/api')) {
    require __DIR__ . '/index.php';
    return true;
}

$dist = dirname(__DIR__, 2) . '/frontend/dist';
$relative = $path === '/' ? '/index.html' : $path;
$distReal = realpath($dist);
$file = realpath($dist . $relative);

if ($distReal && $file && str_starts_with($file, $distReal) && is_file($file)) {
    $extension = pathinfo($file, PATHINFO_EXTENSION);
    $types = [
        'css' => 'text/css; charset=utf-8',
        'js' => 'text/javascript; charset=utf-8',
        'svg' => 'image/svg+xml',
        'html' => 'text/html; charset=utf-8',
        'json' => 'application/json',
        'png' => 'image/png',
        'webp' => 'image/webp',
        'ico' => 'image/x-icon',
    ];
    header('Content-Type: ' . ($types[$extension] ?? 'application/octet-stream'));
    readfile($file);
    return true;
}

$index = $dist . '/index.html';
if (is_file($index)) {
    header('Content-Type: text/html; charset=utf-8');
    readfile($index);
    return true;
}

http_response_code(404);
header('Content-Type: text/plain; charset=utf-8');
echo "Build the frontend first: cd frontend && npm run build\n";
return true;
