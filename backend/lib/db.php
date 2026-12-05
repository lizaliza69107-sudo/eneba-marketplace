<?php

declare(strict_types=1);

function db(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = getenv('DATABASE_URL');
    if ($dsn === false || $dsn === '') {
        $dsn = 'pgsql:host=127.0.0.1;port=5432;dbname=marketplace';
    }

    $pdo = new PDO($dsn);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

    return $pdo;
}

function map_product(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'name' => $row['name'],
        'platform' => $row['platform'],
        'priceCents' => (int) $row['price_cents'],
        'coverColor' => $row['cover_color'],
    ];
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

    $sql = "SELECT p.id, p.name, p.platform, p.cover_color,
                   COALESCE(MIN(o.price_cents), p.price_cents) AS price_cents
            FROM products p
            LEFT JOIN offers o ON o.product_id = p.id
            WHERE p.name ILIKE :search
              AND (:platform = '' OR p.platform = :platform)
            GROUP BY p.id
            ORDER BY $orderBy";

    $statement = db()->prepare($sql);
    $statement->execute([
        'search' => '%' . addcslashes($search, '%_\\') . '%',
        'platform' => $platform,
    ]);

    $products = array_map('map_product', $statement->fetchAll());

    $platforms = db()->query('SELECT DISTINCT platform FROM products ORDER BY platform')
        ->fetchAll(PDO::FETCH_COLUMN);

    return [
        'products' => $products,
        'platforms' => $platforms,
    ];
}

function section_products(string $where, string $orderBy, int $limit): array
{
    $sql = "SELECT p.id, p.name, p.platform, p.cover_color,
                   COALESCE(MIN(o.price_cents), p.price_cents) AS price_cents
            FROM products p
            LEFT JOIN offers o ON o.product_id = p.id
            $where
            GROUP BY p.id
            $orderBy
            LIMIT $limit";

    return array_map('map_product', db()->query($sql)->fetchAll());
}

function home_payload(): array
{
    return [
        'title' => 'Game key marketplace',
        'message' => 'This homepage is loaded from the PHP backend.',
        'featured' => section_products('WHERE p.is_featured = true', 'ORDER BY p.name ASC', 4),
        'deals' => section_products('', 'ORDER BY price_cents ASC', 4),
        'bestSellers' => section_products('', 'ORDER BY p.units_sold DESC, p.name ASC', 4),
    ];
}

function find_product(int $id): ?array
{
    $statement = db()->prepare(
        'SELECT p.id, p.name, p.platform, p.cover_color,
                COALESCE(MIN(o.price_cents), p.price_cents) AS price_cents
         FROM products p
         LEFT JOIN offers o ON o.product_id = p.id
         WHERE p.id = :id
         GROUP BY p.id'
    );
    $statement->execute(['id' => $id]);
    $row = $statement->fetch();

    return $row ? map_product($row) : null;
}

function product_offers(int $productId): array
{
    $statement = db()->prepare(
        'SELECT o.id, s.name AS seller, o.price_cents
         FROM offers o
         JOIN sellers s ON s.id = o.seller_id
         WHERE o.product_id = :product_id
         ORDER BY o.price_cents ASC, s.name ASC'
    );
    $statement->execute(['product_id' => $productId]);

    return array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'seller' => $row['seller'],
            'price_cents' => (int) $row['price_cents'],
        ];
    }, $statement->fetchAll());
}
