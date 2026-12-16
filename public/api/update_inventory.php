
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

function respond($success, $message, $status = 200) {
    http_response_code($status);
    echo json_encode([
        "success" => $success,
        "message" => $message
    ]);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);

if (!is_array($input) || !isset($input["changes"]) || !is_array($input["changes"])) {
    respond(false, "Invalid inventory data.", 400);
}

$changes = $input["changes"];

if (count($changes) === 0) {
    respond(false, "There are no changes to save.", 400);
}

try {
    $pdo->beginTransaction();

    // Sort product IDs to maintain a consistent lock order.
    ksort($changes, SORT_NUMERIC);

    $select = $pdo->prepare("
        SELECT stock_qty
        FROM products
        WHERE id = :id
        FOR UPDATE
    ");

    $update = $pdo->prepare("
        UPDATE products
        SET stock_qty = stock_qty + :change
        WHERE id = :id
    ");

    foreach ($changes as $productId => $change) {

        if (
            !ctype_digit((string)$productId) ||
            (int)$productId <= 0 ||
            !is_int($change) ||
            $change === 0
        ) {
            throw new RuntimeException("Invalid stock adjustment.");
        }

        $select->execute(["id" => $productId]);
        $product = $select->fetch(PDO::FETCH_ASSOC);

        if (!$product) {
            throw new RuntimeException("A product could not be found.");
        }

        $newStock = (int)$product["stock_qty"] + $change;

        if ($newStock < 0) {
            throw new RuntimeException(
                "An adjustment would result in negative stock."
            );
        }

        $update->execute([
            "change" => $change,
            "id" => $productId
        ]);
    }

    $pdo->commit();

    respond(true, "Inventory updated successfully.");

} catch (RuntimeException $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    respond(false, $e->getMessage(), 400);

} catch (Throwable $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log($e->getMessage());

    respond(false, "Unable to update inventory.", 500);
}
