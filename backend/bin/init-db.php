<?php

declare(strict_types=1);

require __DIR__ . '/../lib/db.php';

$url = getenv('DATABASE_URL');
if ($url === false || trim($url) === '') {
    fwrite(STDERR, "DATABASE_URL is empty\n");
    exit(1);
}

$url = trim($url, " \t\n\r\"'");
[$dsn, $user, $password] = database_pdo($url);

if (!str_contains($dsn, 'host=')) {
    fwrite(STDERR, "DATABASE_URL has no host, so PostgreSQL would use a local socket\n");
    exit(1);
}

$pdo = new PDO($dsn, $user ?: null, $password ?: null);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

$sql = file_get_contents(__DIR__ . '/../database/setup.sql');
$sql = preg_replace('/--[^\n]*/', '', $sql);

foreach (explode(';', $sql) as $statement) {
    $statement = trim($statement);
    if ($statement !== '') {
        $pdo->exec($statement);
    }
}
