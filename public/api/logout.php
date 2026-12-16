
<?php

header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/../../app/config/session.php";

// Only accept POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);
    exit;
}

// Clear all session data
$_SESSION = [];

// Delete the session cookie
$params = session_get_cookie_params();

setcookie(session_name(), "", [
    "expires" => time() - 42000,
    "path" => $params["path"],
    "domain" => $params["domain"],
    "secure" => $params["secure"],
    "httponly" => $params["httponly"],
    "samesite" => $params["samesite"] ?? "Lax"
]);

// Destroy the session
session_destroy();

echo json_encode([
    "success" => true,
    "message" => "You have been logged out."
]);
