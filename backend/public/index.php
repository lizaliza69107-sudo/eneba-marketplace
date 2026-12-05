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
if (preg_match('#^/api/products/([0-9]+)/offers$#', $path, $matches)) {
    $productId = (int) $matches[1];

    $statement = db()->prepare(
        'SELECT s.name AS seller, o.price_cents
         FROM offers o
         JOIN sellers s ON s.id = o.seller_id
         WHERE o.product_id = :product_id
         ORDER BY o.price_cents ASC'
    );

    $statement->execute(['product_id' => $productId]);

    echo json_encode($statement->fetchAll(PDO::FETCH_ASSOC));
    exit;
}

    http_response_code(404);
    echo json_encode(['error' => 'Not found']);
} catch (Throwable $error) {
    http_response_code(500);
    echo json_encode(['error' => 'Could not load products']);
}
