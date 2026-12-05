<?php

declare(strict_types=1);

function place_order(int $userId, array $items): array
{
    if ($items === [] || count($items) > 20) {
        http_response_code(400);
        return ['error' => 'Add between 1 and 20 offers before checkout.'];
    }

    $pdo = db();
    $pdo->beginTransaction();

    try {
        $lines = [];
        $total = 0;

        foreach ($items as $item) {
            $offerId = (int) ($item['offerId'] ?? 0);
            $quantity = (int) ($item['quantity'] ?? 0);
            if ($offerId < 1 || $quantity < 1 || $quantity > 10) {
                throw new InvalidArgumentException('Each item needs a quantity from 1 to 10.');
            }

            $statement = $pdo->prepare(
                'SELECT o.id, o.price_cents, p.id AS product_id, p.name AS product_name, s.name AS seller_name
                 FROM offers o
                 JOIN products p ON p.id = o.product_id
                 JOIN sellers s ON s.id = o.seller_id
                 WHERE o.id = :id'
            );
            $statement->execute(['id' => $offerId]);
            $offer = $statement->fetch();
            if (!$offer) {
                throw new InvalidArgumentException('One of the offers is no longer available.');
            }

            $price = (int) $offer['price_cents'];
            $total += $price * $quantity;
            $lines[] = [
                'offer' => $offer,
                'quantity' => $quantity,
                'price' => $price,
            ];
        }

        $orderStatement = $pdo->prepare(
            'INSERT INTO orders (user_id, total_cents) VALUES (:user_id, :total) RETURNING id, created_at'
        );
        $orderStatement->execute(['user_id' => $userId, 'total' => $total]);
        $order = $orderStatement->fetch();

        $itemStatement = $pdo->prepare(
            'INSERT INTO order_items (order_id, product_id, product_name, seller_name, quantity, price_cents)
             VALUES (:order_id, :product_id, :product_name, :seller_name, :quantity, :price_cents)
             RETURNING id'
        );
        $keyStatement = $pdo->prepare(
            'INSERT INTO game_keys (order_item_id, key_code, simulated) VALUES (:order_item_id, :key_code, true)'
        );
        $soldStatement = $pdo->prepare(
            'UPDATE products SET units_sold = units_sold + :quantity WHERE id = :id'
        );

        $responseItems = [];
        foreach ($lines as $line) {
            $offer = $line['offer'];
            $itemStatement->execute([
                'order_id' => $order['id'],
                'product_id' => $offer['product_id'],
                'product_name' => $offer['product_name'],
                'seller_name' => $offer['seller_name'],
                'quantity' => $line['quantity'],
                'price_cents' => $line['price'],
            ]);
            $orderItemId = (int) $itemStatement->fetch()['id'];

            $keys = [];
            for ($copy = 0; $copy < $line['quantity']; $copy++) {
                $code = 'SIMULATED-' . strtoupper(bin2hex(random_bytes(4)));
                $keyStatement->execute(['order_item_id' => $orderItemId, 'key_code' => $code]);
                $keys[] = $code;
            }

            $soldStatement->execute([
                'quantity' => $line['quantity'],
                'id' => $offer['product_id'],
            ]);

            $responseItems[] = [
                'productName' => $offer['product_name'],
                'sellerName' => $offer['seller_name'],
                'quantity' => $line['quantity'],
                'priceCents' => $line['price'],
                'keys' => $keys,
            ];
        }

        $pdo->commit();

        return [
            'notice' => 'This checkout is simulated. No payment was taken.',
            'order' => [
                'id' => (int) $order['id'],
                'totalCents' => $total,
                'createdAt' => $order['created_at'],
                'items' => $responseItems,
            ],
        ];
    } catch (InvalidArgumentException $error) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        http_response_code(400);
        return ['error' => $error->getMessage()];
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $error;
    }
}

function list_orders(int $userId): array
{
    $statement = db()->prepare(
        'SELECT orders.id AS order_id, orders.total_cents, orders.created_at,
                order_items.id AS item_id, order_items.product_name, order_items.seller_name,
                order_items.quantity, order_items.price_cents, game_keys.key_code
         FROM orders
         JOIN order_items ON order_items.order_id = orders.id
         JOIN game_keys ON game_keys.order_item_id = order_items.id
         WHERE orders.user_id = :user_id
         ORDER BY orders.id DESC, order_items.id ASC, game_keys.id ASC'
    );
    $statement->execute(['user_id' => $userId]);

    $orders = [];
    foreach ($statement->fetchAll() as $row) {
        $orderId = (int) $row['order_id'];
        if (!isset($orders[$orderId])) {
            $orders[$orderId] = [
                'id' => $orderId,
                'totalCents' => (int) $row['total_cents'],
                'createdAt' => $row['created_at'],
                'items' => [],
            ];
        }

        $itemId = (int) $row['item_id'];
        if (!isset($orders[$orderId]['items'][$itemId])) {
            $orders[$orderId]['items'][$itemId] = [
                'productName' => $row['product_name'],
                'sellerName' => $row['seller_name'],
                'quantity' => (int) $row['quantity'],
                'priceCents' => (int) $row['price_cents'],
                'keys' => [],
            ];
        }
        $orders[$orderId]['items'][$itemId]['keys'][] = $row['key_code'];
    }

    $result = [];
    foreach ($orders as $order) {
        $order['items'] = array_values($order['items']);
        $result[] = $order;
    }

    return ['orders' => $result];
}
