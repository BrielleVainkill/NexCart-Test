
<?php

header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/../../app/config/session.php";
require_once __DIR__ . "/../../app/config/database.php";

// Only accept POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);
    exit;
}

// Helper function for JSON responses
function respond($success, $message, $status = 200)
{
    http_response_code($status);

    echo json_encode([
        "success" => $success,
        "message" => $message
    ]);

    exit;
}

// Retrieve submitted JSON data
$input = json_decode(file_get_contents("php://input"), true);

if (!is_array($input)) {
    respond(false, "Invalid request data.", 400);
}

// Retrieve submitted credentials
$email = strtolower(trim($input["email"] ?? ""));
$password = $input["password"] ?? "";

// Validate input
if (
    $email === "" ||
    !is_string($password) ||
    $password === ""
) {
    respond(false, "Please enter your email and password.", 400);
}

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, "Invalid email or password.", 401);
}

try {

    // Find the user by email
    $stmt = $pdo->prepare("
        SELECT id, password
        FROM users
        WHERE email = :email
        LIMIT 1
    ");

    $stmt->execute([
        "email" => $email
    ]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // Verify the password
    if (!$user || !password_verify($password, $user["password"])) {
        respond(false, "Invalid email or password.", 401);
    }

    // Regenerate session ID after successful login
    session_regenerate_id(true);

    // Store the user's database ID in the session
    $_SESSION["user_id"] = $user["id"];

    respond(true, "Welcome back!");

} catch (PDOException $e) {

    error_log($e->getMessage());

    respond(false, "A database error occurred. Please try again later.", 500);
}
