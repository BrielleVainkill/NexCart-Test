<?php

header("Content-Type: application/json; charset=utf-8");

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

// Retrieve and sanitize input
$firstname = trim($input["firstname"] ?? "");
$middlename = trim($input["middlename"] ?? "");
$lastname = trim($input["lastname"] ?? "");
$email = strtolower(trim($input["email"] ?? ""));
$phone = trim($input["phone"] ?? "");
$password = $input["password"] ?? "";

// Validate required fields
if (
    $firstname === "" ||
    $lastname === "" ||
    $email === "" ||
    $phone === "" ||
    !is_string($password) ||
    $password === ""
) {
    respond(false, "Please complete all required fields.", 400);
}

// Validate field lengths
if (
    strlen($firstname) > 50 ||
    strlen($middlename) > 50 ||
    strlen($lastname) > 50 ||
    strlen($email) > 254 ||
    strlen($phone) > 20
) {
    respond(false, "One or more fields exceed the allowed length.", 400);
}

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, "Please provide a valid email address.", 400);
}

// Validate password length
if (strlen($password) < 8 || strlen($password) > 72) {
    respond(false, "Password must be between 8 and 72 bytes.", 400);
}

try {

    // Check whether email is already registered
    $stmt = $pdo->prepare("
        SELECT id
        FROM users
        WHERE email = :email
        LIMIT 1
    ");

    $stmt->execute([
        "email" => $email
    ]);

    if ($stmt->fetch()) {
        respond(false, "This email address is already registered.", 409);
    }

    // Hash the password before storing it
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    // Insert new user
    $stmt = $pdo->prepare("
        INSERT INTO users (
            firstname,
            middlename,
            lastname,
            password,
            email,
            phone
        )
        VALUES (
            :firstname,
            :middlename,
            :lastname,
            :password,
            :email,
            :phone
        )
    ");

    $stmt->execute([
        "firstname" => $firstname,
        "middlename" => $middlename !== "" ? $middlename : null,
        "lastname" => $lastname,
        "password" => $hashedPassword,
        "email" => $email,
        "phone" => $phone
    ]);

    respond(true, "Account registered successfully.", 201);

} catch (PDOException $e) {

    // Handle duplicate email errors, including concurrent registrations
    if ($e->getCode() === "23000") {
        respond(false, "This email address may already be registered.", 409);
    }

    error_log($e->getMessage());

    respond(false, "A database error occurred. Please try again later.", 500);
}