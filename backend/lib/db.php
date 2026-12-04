<?php

declare(strict_types=1);

function db(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $pdo = new PDO('pgsql:host=127.0.0.1;port=5432;dbname=marketplace');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    return $pdo;
}

function list_products(array $query): array
{
    $search = trim((string) ($query['q'] ?? ''));
    $platform = trim((string) ($query['platform'] ?? ''));
    $sort = (string) ($query['sort'] ?? 'name');

    $orderBy = [
        'name' => 'name ASC',
        'price_asc' => 'price_cents ASC',
        'price_desc' => 'price_cents DESC',
    ][$sort] ?? 'name ASC';

    $sql = "SELECT id, name, platform, price_cents, cover_color
            FROM products
            WHERE name ILIKE :search
              AND (:platform = '' OR platform = :platform)
            ORDER BY $orderBy";

    $statement = db()->prepare($sql);
    $statement->execute([
        'search' => '%' . addcslashes($search, '%_\\') . '%',
        'platform' => $platform,
    ]);

    $products = array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'platform' => $row['platform'],
            'priceCents' => (int) $row['price_cents'],
            'coverColor' => $row['cover_color'],
        ];
    }, $statement->fetchAll(PDO::FETCH_ASSOC));

    $platforms = db()->query('SELECT DISTINCT platform FROM products ORDER BY platform')
        ->fetchAll(PDO::FETCH_COLUMN);

    return [
        'products' => $products,
        'platforms' => $platforms,
    ];
}
