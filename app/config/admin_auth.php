<?php

require_once __DIR__ . "/session.php";
require_once __DIR__ . "/database.php";

// Check whether a user is logged in
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "You must log in first."
    ]);

    exit;
}

// Retrieve the user's role from the database
$stmt = $pdo->prepare("
    SELECT role
    FROM users
    WHERE id = :id
    LIMIT 1
");

$stmt->execute([
    "id" => $_SESSION["user_id"]
]);

$user = $stmt->fetch(PDO::FETCH_ASSOC);

// Check whether the user is an administrator
if (!$user || $user["role"] !== "admin") {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Administrator access required."
    ]);

    exit;
}