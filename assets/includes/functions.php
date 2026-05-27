<?php
// includes/functions.php
require_once __DIR__ . '/../config/db.php';

function getLots($section = null) {
    global $pdo;
    $sql = "SELECT * FROM lots";
    $params = [];
    if ($section) {
        $sql .= " WHERE section = ?";
        $params[] = $section;
    }
    $sql .= " ORDER BY lot_number";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

// Add more functions as needed...
?>