<?php
// includes/header.php
if (!isset($pageTitle)) $pageTitle = 'Dashboard';
$user = getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title><?php echo $pageTitle; ?> - Cemetery Management</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
    <link rel="stylesheet" href="../assets/css/dashboard.css">
</head>
<body>
<div class="app">
    <aside class="sidebar">
        <div class="logo">
            <i class="fas fa-landmark"></i>
            <h2>Cemetery MS</h2>
        </div>
        <nav>
            <ul>
                <?php if ($user['role'] == 'admin'): ?>
                    <li><a href="dashboard_admin.php?page=users"><i class="fas fa-users"></i> User Management</a></li>
                    <li><a href="dashboard_admin.php?page=ai_config"><i class="fas fa-robot"></i> AI Config</a></li>
                    <li><a href="dashboard_admin.php?page=audit"><i class="fas fa-history"></i> Audit Logs</a></li>
                <?php endif; ?>
                <li><a href="dashboard_<?php echo $user['role']; ?>.php?page=lots"><i class="fas fa-map-marker-alt"></i> Lot Management</a></li>
                <li><a href="dashboard_<?php echo $user['role']; ?>.php?page=decedents"><i class="fas fa-user-injured"></i> Decedent Records</a></li>
                <!-- add other links -->
            </ul>
        </nav>
        <div class="user-info">
            <i class="fas fa-user-circle"></i> <?php echo htmlspecialchars($user['full_name']); ?>
            <a href="../logout.php" class="logout-btn"><i class="fas fa-sign-out-alt"></i> Logout</a>
        </div>
    </aside>
    <main class="content">
        <div class="page-header">
            <h1><?php echo $pageTitle; ?></h1>
        </div>
        <div class="page-content">