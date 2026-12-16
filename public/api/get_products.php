<?php

header("Content-Type: application/json; charset=utf-8");

try {
    require_once __DIR__ . "/../../app/config/database.php";

    $type = $_GET["type"] ?? "";
    $category = $_GET["category"] ?? "";

    $sql = "
        SELECT id, name, category, price, product_condition,
               warranty, stock_qty, description, image_path
        FROM products
    ";

    $params = [];

    if ($type === "featured-best-sellers") {
        $sql .= " ORDER BY id ASC LIMIT 4";
    } else if ($type === "featured-gaming-laptops") { 
        $sql .= " WHERE category = :category ORDER BY id ASC LIMIT 4";
        $params["category"] = "Gaming Laptops";        
    }
    else if ($category !== "") {
        $sql .= " WHERE category = :category ORDER BY id ASC";
        $params["category"] = $category;
    }
    else {
        $sql .= " ORDER BY id ASC";
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "products" => $products
    ]);

} catch (PDOException $e) {
    error_log($e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Could not retrieve products."
    ]);
}