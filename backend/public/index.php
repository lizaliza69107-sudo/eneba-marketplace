<?php

declare(strict_types=1);

require __DIR__ . '/../lib/db.php';
require __DIR__ . '/../lib/auth.php';
require __DIR__ . '/../lib/orders.php';

start_session();

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($path === '/api/home' && $method === 'GET') {
        echo json_encode([
            'title' => 'Game key marketplace',
            'message' => 'This homepage is loaded from the PHP backend.',
        ]);
        exit;
    }

    if ($path === '/api/products' && $method === 'GET') {
        echo json_encode(list_products($_GET));
        exit;
    }

    if (preg_match('#^/api/products/([0-9]+)/offers$#', (string) $path, $matches) && $method === 'GET') {
        echo json_encode(product_offers((int) $matches[1]));
        exit;
    }

    if ($path === '/api/register' && $method === 'POST') {
        echo json_encode(register_user(read_json()));
        exit;
    }

    if ($path === '/api/login' && $method === 'POST') {
        echo json_encode(login_user(read_json()));
        exit;
    }

    if ($path === '/api/logout' && $method === 'POST') {
        echo json_encode(logout_user());
        exit;
    }

    if ($path === '/api/me' && $method === 'GET') {
        echo json_encode(['user' => current_user()]);
        exit;
    }

    if ($path === '/api/orders' && $method === 'GET') {
        $user = require_user();
        if (!$user) {
            exit;
        }
        echo json_encode(list_orders($user['id']));
        exit;
    }

    if ($path === '/api/orders' && $method === 'POST') {
        $user = require_user();
        if (!$user) {
            exit;
        }
        $body = read_json();
        echo json_encode(place_order($user['id'], is_array($body['items'] ?? null) ? $body['items'] : []));
        exit;
    }

    if (preg_match('#^/api/products/([0-9]+)$#', (string) $path, $matches) && $method === 'GET') {
        $product = find_product((int) $matches[1]);
        if ($product === null) {
            http_response_code(404);
            echo json_encode(['error' => 'Game not found']);
            exit;
        }
        echo json_encode($product);
        exit;
    }

    http_response_code(404);
    echo json_encode(['error' => 'Not found']);
} catch (Throwable $error) {
    http_response_code(500);
    echo json_encode(['error' => 'Could not load products']);
}
