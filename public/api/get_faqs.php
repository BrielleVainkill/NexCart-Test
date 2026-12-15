<?php

header("Content-Type: application/json; charset=utf-8");

try {
    require_once __DIR__ . "/../../app/config/database.php";

    $stmt = $pdo->query(
        "SELECT question, answer FROM faqs ORDER BY id ASC"
    );

    $faqs = $stmt->fetchAll();

    echo json_encode([
        "success" => true,
        "faqs" => $faqs
    ]);

} catch (PDOException $e) {
    error_log($e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Could not retrieve FAQs."
    ]);
}
