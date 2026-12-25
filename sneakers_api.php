<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/sneakers_db_config.php';

function respond(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $database = connectSneakersDatabase();
    $action = $_GET['action'] ?? '';

    if ($action === 'products' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $query = $database->query(
            'SELECT id, name AS title, price, image_url AS imageUrl
             FROM sneakers_products
             WHERE is_active = 1
             ORDER BY id'
        );
        respond($query->fetchAll());
    }

    if ($action === 'create_order' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $request = json_decode(file_get_contents('php://input'), true);
        $items = $request['items'] ?? null;

        if (!is_array($items) || count($items) === 0 || count($items) > 100) {
            respond(['error' => 'Корзина пуста или содержит слишком много товаров.'], 400);
        }

        $quantities = [];
        foreach ($items as $item) {
            $id = filter_var($item['id'] ?? null, FILTER_VALIDATE_INT);
            $quantity = filter_var($item['quantity'] ?? 1, FILTER_VALIDATE_INT);

            if (!$id || !$quantity || $quantity > 99) {
                respond(['error' => 'Некорректные данные товара в корзине.'], 400);
            }

            $quantities[$id] = ($quantities[$id] ?? 0) + $quantity;
            if ($quantities[$id] > 99) {
                respond(['error' => 'Количество одного товара не может превышать 99.'], 400);
            }
        }

        $placeholders = implode(',', array_fill(0, count($quantities), '?'));
        $select = $database->prepare(
            "SELECT id, name, price FROM sneakers_products
             WHERE is_active = 1 AND id IN ($placeholders)"
        );
        $select->execute(array_keys($quantities));
        $products = $select->fetchAll();

        if (count($products) !== count($quantities)) {
            respond(['error' => 'Один или несколько товаров больше недоступны.'], 400);
        }

        $database->beginTransaction();

        $total = 0;
        foreach ($products as $product) {
            $total += (float) $product['price'] * $quantities[$product['id']];
        }

        $createOrder = $database->prepare(
            'INSERT INTO sneakers_orders (total) VALUES (?)'
        );
        $createOrder->execute([$total]);
        $orderId = (int) $database->lastInsertId();

        $createItem = $database->prepare(
            'INSERT INTO sneakers_order_items
             (order_id, product_id, product_name, unit_price, quantity)
             VALUES (?, ?, ?, ?, ?)'
        );

        foreach ($products as $product) {
            $createItem->execute([
                $orderId,
                $product['id'],
                $product['name'],
                $product['price'],
                $quantities[$product['id']],
            ]);
        }

        $database->commit();
        respond(['status' => 'ok', 'order_id' => $orderId]);
    }

    respond(['error' => 'Неизвестное действие API.'], 404);
} catch (Throwable $error) {
    if (isset($database) && $database->inTransaction()) {
        $database->rollBack();
    }

    error_log($error->getMessage());
    respond(['error' => 'Ошибка сервера'], 500);
}
