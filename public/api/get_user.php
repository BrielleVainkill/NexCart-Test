
<?php

header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/../../app/config/session.php";
require_once __DIR__ . "/../../app/config/database.php";

// Only accept GET requests
if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);
    exit;
}

// Check whether the user is logged in
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "You are not logged in."
    ]);
    exit;
}

try {

    // Retrieve the current user's information
    $stmt = $pdo->prepare("
        SELECT
            id,
            firstname,
            middlename,
            lastname,
            email,
            phone,
            role,
            created_at
        FROM users
        WHERE id = :id
        LIMIT 1
    ");

    $stmt->execute([
        "id" => $_SESSION["user_id"]
    ]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // Check whether the account still exists
    if (!$user) {
        unset($_SESSION["user_id"]);

        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "User account not found."
        ]);
        exit;
    }

    // Return user information
    echo json_encode([
        "success" => true,
        "user" => $user
    ]);

} catch (PDOException $e) {

    error_log($e->getMessage());

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve account information."
    ]);
}
