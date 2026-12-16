
<?php

header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/../../app/config/session.php";
require_once __DIR__ . "/../../app/config/database.php";

// Helper for sending JSON responses
function respond($success, $message, $status = 200, $data = [])
{
    http_response_code($status);

    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $data));

    exit;
}

// Only accept POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(false, "Method not allowed.", 405);
}

// Check whether the customer is logged in
if (!isset($_SESSION["user_id"])) {
    respond(false, "Please log in before placing an order.", 401);
}

// Retrieve the request body
$input = json_decode(file_get_contents("php://input"), true);

if (!is_array($input)) {
    respond(false, "Invalid request data.", 400);
}

// Validate shipping address
$shippingAddress = trim($input["shipping_address"] ?? "");

if ($shippingAddress === "") {
    respond(false, "Please provide a shipping address.", 400);
}

if (strlen($shippingAddress) > 5000) {
    respond(false, "Shipping address is too long.", 400);
}

// Retrieve the cart from the PHP session
$cart = $_SESSION["cart"] ?? [];

if (!is_array($cart) || empty($cart)) {
    respond(false, "Your cart is empty.", 400);
}

// Validate and normalize cart entries
$normalizedCart = [];

foreach ($cart as $productId => $quantity) {

    $productId = filter_var($productId, FILTER_VALIDATE_INT);
    $quantity = filter_var($quantity, FILTER_VALIDATE_INT);

    if ($productId === false || $productId <= 0 ||
        $quantity === false || $quantity <= 0) {

        respond(false, "Your cart contains invalid items.", 400);
    }

    $normalizedCart[$productId] = $quantity;
}

// Lock products in a consistent order
ksort($normalizedCart, SORT_NUMERIC);

try {

    // Begin the database transaction
    $pdo->beginTransaction();

    $products = [];
    $totalCents = 0;

    // Retrieve and lock each product
    $productQuery = $pdo->prepare("
        SELECT id, name, price, stock_qty
        FROM products
        WHERE id = :id
        FOR UPDATE
    ");

    foreach ($normalizedCart as $productId => $quantity) {

        $productQuery->execute([
            "id" => $productId
        ]);

        $product = $productQuery->fetch(PDO::FETCH_ASSOC);

        // Check whether the product still exists
        if (!$product) {
            throw new RuntimeException(
                "One of the products in your cart no longer exists."
            );
        }

        // Check whether sufficient stock is available
        if ($product["stock_qty"] < $quantity) {
            throw new RuntimeException(
                "Not enough stock for " . $product["name"] . "."
            );
        }

        // Convert the database price into integer cents
        $priceParts = explode(".", number_format(
            (float) $product["price"],
            2,
            ".",
            ""
        ));

        $priceCents = ((int) $priceParts[0] * 100)
            + (int) $priceParts[1];

        $totalCents += $priceCents * $quantity;

        $products[] = [
            "id" => $productId,
            "quantity" => $quantity,
            "price" => $product["price"]
        ];
    }

    // Convert the total back into a DECIMAL-compatible string
    $totalPrice = intdiv($totalCents, 100)
        . "."
        . str_pad($totalCents % 100, 2, "0", STR_PAD_LEFT);

    // Create the order
    $orderQuery = $pdo->prepare("
        INSERT INTO orders (
            user_id,
            shipping_address,
            total_price
        )
        VALUES (
            :user_id,
            :shipping_address,
            :total_price
        )
    ");

    $orderQuery->execute([
        "user_id" => $_SESSION["user_id"],
        "shipping_address" => $shippingAddress,
        "total_price" => $totalPrice
    ]);

    // Retrieve the newly created order ID
    $orderId = $pdo->lastInsertId();

    // Prepare the order item insertion
    $itemQuery = $pdo->prepare("
        INSERT INTO order_items (
            order_id,
            product_id,
            quantity,
            unit_price
        )
        VALUES (
            :order_id,
            :product_id,
            :quantity,
            :unit_price
        )
    ");

    // Prepare the stock deduction
    $stockQuery = $pdo->prepare("
        UPDATE products
        SET stock_qty = stock_qty - :quantity
        WHERE id = :id
          AND stock_qty >= :quantity
    ");

    // Insert order items and deduct stock
    foreach ($products as $product) {

        $itemQuery->execute([
            "order_id" => $orderId,
            "product_id" => $product["id"],
            "quantity" => $product["quantity"],
            "unit_price" => $product["price"]
        ]);

        $stockQuery->execute([
            "quantity" => $product["quantity"],
            "id" => $product["id"]
        ]);

        if ($stockQuery->rowCount() !== 1) {
            throw new RuntimeException(
                "Stock changed while processing your order. Please try again."
            );
        }
    }

    // Commit all database changes
    $pdo->commit();

    // Clear the cart only after the order succeeds
    $_SESSION["cart"] = [];

    respond(true, "Your order has been placed successfully.", 200, [
        "order_id" => $orderId,
        "total_price" => $totalPrice
    ]);

} catch (RuntimeException $e) {

    // Undo database changes if validation fails
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    respond(false, $e->getMessage(), 409);

} catch (Throwable $e) {

    // Undo database changes if something unexpected happens
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log($e->getMessage());

    respond(
        false,
        "An error occurred while processing your order. Please try again.",
        500
    );
}
