
<?php

header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/../../app/config/session.php";
require_once __DIR__ . "/../../app/config/database.php";

// Initialize cart if it doesn't exist
if (!isset($_SESSION["cart"])) {
    $_SESSION["cart"] = [];
}

// Helper function for JSON responses
function respond($success, $message, $data = null, $status = 200)
{
    http_response_code($status);

    echo json_encode([
        "success" => $success,
        "message" => $message,
        "cart" => $data
    ]);

    exit;
}

// Determine the HTTP request method
$method = $_SERVER["REQUEST_METHOD"];

// Read JSON request body
$input = json_decode(file_get_contents("php://input"), true);

try {

    // GET: Retrieve cart contents
    if ($method === "GET") {

        $cart = [];

        foreach ($_SESSION["cart"] as $productId => $quantity) {

            $stmt = $pdo->prepare("
                SELECT id, name, category, price,
                       product_condition, warranty,
                       stock_qty, image_path
                FROM products
                WHERE id = :id
            ");

            $stmt->execute(["id" => $productId]);

            $product = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$product) {
                continue;
            }

            $product["quantity"] = $quantity;

            $cart[] = $product;
        }

        respond(true, "Cart retrieved successfully.", $cart);
    }


    // POST: Add a product to the cart
    else if ($method === "POST") {

        $productId = filter_var(
            $input["product_id"] ?? null,
            FILTER_VALIDATE_INT
        );

        $quantity = filter_var(
            $input["quantity"] ?? 1,
            FILTER_VALIDATE_INT
        );

        if (!$productId || !$quantity || $quantity < 1) {
            respond(false, "Invalid product or quantity.", null, 400);
        }

        // Check whether the product exists
        $stmt = $pdo->prepare("
            SELECT id, name, stock_qty
            FROM products
            WHERE id = :id
        ");

        $stmt->execute(["id" => $productId]);

        $product = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$product) {
            respond(false, "Product not found.", null, 404);
        }

        $currentQuantity = $_SESSION["cart"][$productId] ?? 0;
        $newQuantity = $currentQuantity + $quantity;

        if ($newQuantity > $product["stock_qty"]) {
            respond(false, "Not enough stock available.", null, 400);
        }

        $_SESSION["cart"][$productId] = $newQuantity;

        respond(true, "Product added to cart.", [
        "name" => $product["name"]
        ]);
    }


    // PATCH: Update a product's quantity
    else if ($method === "PATCH") {

        $productId = filter_var(
            $input["product_id"] ?? null,
            FILTER_VALIDATE_INT
        );

        $quantity = filter_var(
            $input["quantity"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$productId || $quantity === false || $quantity < 1) {
            respond(false, "Invalid product or quantity.", null, 400);
        }

        if (!isset($_SESSION["cart"][$productId])) {
            respond(false, "Product is not in the cart.", null, 404);
        }

        $stmt = $pdo->prepare("
            SELECT id, name, stock_qty
            FROM products
            WHERE id = :id
        ");

        $stmt->execute(["id" => $productId]);

        $product = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$product) {
            unset($_SESSION["cart"][$productId]);
            respond(false, "Product no longer exists.", null, 404);
        }

        if ($quantity > $product["stock_qty"]) {
            respond(false, "Not enough stock available.", null, 400);
        }

        $_SESSION["cart"][$productId] = $quantity;

        respond(true, "Cart quantity updated.", $_SESSION["cart"]);
    }


    // DELETE: Remove a product from the cart
    else if ($method === "DELETE") {

        $productId = filter_var(
            $input["product_id"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$productId) {
            respond(false, "Invalid product ID.", null, 400);
        }

        unset($_SESSION["cart"][$productId]);

        respond(true, "Product removed from cart.", $_SESSION["cart"]);
    }


    // Unsupported request method
    else {
        header("Allow: GET, POST, PATCH, DELETE");
        respond(false, "Method not allowed.", null, 405);
    }

} catch (PDOException $e) {

    error_log($e->getMessage());

    respond(false, "A database error occurred.", null, 500);
}
