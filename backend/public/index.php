<?php

declare(strict_types=1);

require __DIR__ . '/../lib/db.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

try {
    if ($path === '/api/home') {
        echo json_encode([
            'title' => 'Game key marketplace',
            'message' => 'This homepage is loaded from the PHP backend.',
        ]);
        exit;
    }

    if ($path === '/api/products') {
        echo json_encode(list_products($_GET));
        exit;
    }

    http_response_code(404);
    echo json_encode(['error' => 'Not found']);
} catch (Throwable $error) {
    http_response_code(500);
    echo json_encode(['error' => 'Could not load products']);
}
