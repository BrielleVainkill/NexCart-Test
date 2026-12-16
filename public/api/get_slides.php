<?php

header("Content-Type: application/json; charset=utf-8");

try {
    require_once __DIR__ . "/../../app/config/database.php";

    $stmt = $pdo->query(
        "SELECT title, description, call_to_action, href, image_path FROM slides ORDER BY id ASC"
    );

    $slides = $stmt->fetchAll();

    echo json_encode([
        "success" => true,
        "slides" => $slides
    ]);

} catch (PDOException $e) {
    error_log($e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Could not retrieve slides."
    ]);
}
