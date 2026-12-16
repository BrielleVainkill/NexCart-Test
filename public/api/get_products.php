<?php

header("Content-Type: application/json; charset=utf-8");

try {
    require_once __DIR__ . "/../../app/config/database.php";

    $type = $_GET["type"] ?? "";
    $category = $_GET["category"] ?? "";
    $id = $_GET["id"] ?? "";
    $q = trim($_GET["q"] ?? ""); //query

    $sql = "
        SELECT id, name, category, price, product_condition,
            warranty, stock_qty, description, image_path
        FROM products
        WHERE 1 = 1
    ";

    $params = [];

    if ($id !== "") {
        $sql .= " AND id = :id";
        $params["id"] = $id;
    } else if ($type === "featured-best-sellers") { //front page
        $sql .= " ORDER BY id ASC LIMIT 4";
    } else if ($type === "featured-gaming-laptops") { //front page
        $sql .= " AND category = :category ORDER BY id ASC LIMIT 4";
        $params["category"] = "Gaming Laptops";
    } else {
        if ($category !== "") {
            $sql .= " AND category = :category";
            $params["category"] = $category;
        }

        if ($q !== "") {
            $sql .= " AND name LIKE :search";
            $params["search"] = "%" . $q . "%";
        }

        $sql .= " ORDER BY id ASC";

        if ($q !== "") {
            $sql .= " LIMIT 5";
        }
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