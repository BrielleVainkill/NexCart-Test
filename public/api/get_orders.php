
<?php
header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/../../app/config/admin_auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);
    exit;
}

try {
    $stmt = $pdo->query("
        SELECT
            o.id,
            o.created_at,
            o.shipping_address,
            o.fulfilled,
            o.total_price,

            CONCAT(u.firstname, ' ', u.lastname) AS customer_name,

            COUNT(oi.id) AS item_types,
            COALESCE(SUM(oi.quantity), 0) AS item_quantity

        FROM orders o

        INNER JOIN users u
            ON o.user_id = u.id

        LEFT JOIN order_items oi
            ON o.id = oi.order_id

        GROUP BY
            o.id,
            o.created_at,
            o.shipping_address,
            o.fulfilled,
            o.total_price,
            u.firstname,
            u.lastname

        ORDER BY o.created_at DESC
    ");

    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "orders" => $orders
    ]);

} catch (Throwable $e) {
    error_log($e->getMessage());

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve orders."
    ]);
}
