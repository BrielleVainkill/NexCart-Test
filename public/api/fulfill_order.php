
<?php
header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/../../app/config/admin_auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);

$orderId = filter_var(
    $input["order_id"] ?? null,
    FILTER_VALIDATE_INT,
    ["options" => ["min_range" => 1]]
);

if ($orderId === false || $orderId === null) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid order ID."
    ]);
    exit;
}

try {
    // Only update orders that are not yet fulfilled.
    $stmt = $pdo->prepare("
        UPDATE orders
        SET fulfilled = 1
        WHERE id = :id
          AND fulfilled = 0
    ");

    $stmt->execute(["id" => $orderId]);

    if ($stmt->rowCount() === 1) {
        echo json_encode([
            "success" => true,
            "message" => "Order marked as fulfilled."
        ]);
        exit;
    }

    // No row was updated. Check whether the order exists.
    $stmt = $pdo->prepare("
        SELECT fulfilled
        FROM orders
        WHERE id = :id
        LIMIT 1
    ");

    $stmt->execute(["id" => $orderId]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$order) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Order not found."
        ]);
        exit;
    }

    echo json_encode([
        "success" => true,
        "message" => "This order is already fulfilled."
    ]);

} catch (Throwable $e) {
    error_log($e->getMessage());

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to update order status."
    ]);
}
