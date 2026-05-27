<?php
require_once __DIR__ . '/../api/config/db.php';
require_once __DIR__ . '/../assets/includes/auth.php';
requireRole('admin');
$currentUser = getCurrentUser();
$userName = $currentUser['full_name'] ?: $currentUser['username'];
$userRole = $currentUser['role'];

$statTotal = '0';
$statAvailable = '0';
$statRevenue = '0.00';
$statForecast = '0%';
$availabilityMap = [];
$aiSuggestion = null;
$chartLabels = [];
$chartData = [];
$recentTransactions = [];

try {
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM lots WHERE status = ?");
    $stmt->execute(['Occupied']);
    $statTotal = (int) $stmt->fetchColumn();

    $stmt->execute(['Available']);
    $statAvailable = (int) $stmt->fetchColumn();

    $totalLots = (int) $pdo->query("SELECT COUNT(*) FROM lots")->fetchColumn();
    if ($totalLots > 0) {
        $statForecast = round(($statAvailable / $totalLots) * 100) . '%';
    }

    $stmt = $pdo->prepare("SELECT COALESCE(SUM(amount), 0) FROM payments WHERE payment_date >= DATE_FORMAT(CURDATE(), '%Y-%m-01') AND payment_date < DATE_ADD(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 1 MONTH)");
    $stmt->execute();
    $statRevenue = number_format((float) $stmt->fetchColumn(), 2);

    $stmt = $pdo->prepare("SELECT lot_number, section, type, price FROM lots WHERE status = 'Available' ORDER BY price ASC LIMIT 1");
    $stmt->execute();
    $aiSuggestion = $stmt->fetch();

    $sectionStmt = $pdo->query("SELECT DISTINCT section FROM lots ORDER BY section");
    $sectionRows = $sectionStmt->fetchAll();
    $lotStmt = $pdo->prepare("SELECT lot_number, status FROM lots WHERE section = ? ORDER BY lot_number LIMIT 100");
    foreach ($sectionRows as $sectionRow) {
        $section = $sectionRow['section'];
        $lotStmt->execute([$section]);
        $availabilityMap[$section] = $lotStmt->fetchAll();
    }

    $months = [];
    for ($i = 5; $i >= 0; $i--) {
        $months[] = date('Y-m', strtotime("-{$i} months"));
    }
    $chartData = array_fill(0, 6, 0);
    $chartLabels = array_map(function ($value) {
        return date('M Y', strtotime($value . '-01'));
    }, $months);

    $stmt = $pdo->prepare("SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS total FROM decedents WHERE created_at >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 5 MONTH), '%Y-%m-01') GROUP BY month ORDER BY month ASC");
    $stmt->execute();
    $monthRows = $stmt->fetchAll();
    $monthIndex = array_flip($months);
    foreach ($monthRows as $monthRow) {
        if (isset($monthIndex[$monthRow['month']])) {
            $chartData[$monthIndex[$monthRow['month']]] = (int) $monthRow['total'];
        }
    }

    $schedules = $pdo->query("SELECT schedule_date AS date, CONCAT('Burial Scheduled #', schedule_id, ' (Lot ', lot_id, ')') AS title, status, created_at FROM burial_schedules ORDER BY schedule_date DESC, created_at DESC LIMIT 6")->fetchAll();
    foreach ($schedules as $row) {
        $recentTransactions[] = [
            'title' => $row['title'],
            'date' => $row['date'],
            'status' => $row['status'] ?: 'Scheduled',
        ];
    }

    $payments = $pdo->query("SELECT payment_date AS date, CONCAT('Payment ', receipt_number, ' (', transaction_type, ')') AS title, 'Completed' AS status, created_at FROM payments ORDER BY payment_date DESC, created_at DESC LIMIT 6")->fetchAll();
    foreach ($payments as $row) {
        $recentTransactions[] = [
            'title' => $row['title'],
            'date' => $row['date'],
            'status' => $row['status'],
        ];
    }

    usort($recentTransactions, function ($a, $b) {
        return strtotime($b['date']) <=> strtotime($a['date']);
    });
    $recentTransactions = array_slice($recentTransactions, 0, 6);
} catch (Exception $e) {
    // Keep fallback values if database structure differs.
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard | Cemetery Management</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
    <link rel="stylesheet" href="../assets/css/base.css">
    <link rel="stylesheet" href="../assets/css/dashboard_admin.css">
</head>
<body class="dashboard-body">
    <div class="dashboard-container">
        <aside class="sidebar">
            <div class="sidebar-header">
                <div class="brand"><i class="fas fa-tree"></i> <span>Cemetery Management System</span></div>
            </div>
            <div class="sidebar-nav">
                <a href="dashboard_admin.php" class="nav-item active"><span class="icon"><i class="fas fa-chart-bar"></i></span> <span>Dashboard</span></a>
                <a href="lot-management.php" class="nav-item"><span class="icon"><i class="fas fa-map-marked-alt"></i></span> <span>Lot Management</span></a>
                <a href="decedent-records.php" class="nav-item"><span class="icon"><i class="fas fa-scroll"></i></span> <span>Decedent Records</span></a>
                <a href="burial-scheduling.php" class="nav-item"><span class="icon"><i class="fas fa-calendar-alt"></i></span> <span>Burial Scheduling</span></a>
                <a href="cremation-management.php" class="nav-item"><span class="icon"><i class="fas fa-fire"></i></span> <span>Cremation Management</span></a>
                <a href="relocation-management.php" class="nav-item"><span class="icon"><i class="fas fa-exchange-alt"></i></span> <span>Relocation Management</span></a>
                <a href="expiration-monitoring.php" class="nav-item"><span class="icon"><i class="fas fa-hourglass-half"></i></span> <span>Expiration Monitoring</span></a>
                <a href="payments.php" class="nav-item"><span class="icon"><i class="fas fa-credit-card"></i></span> <span>Payment Recording</span></a>
                <a href="forecast.php" class="nav-item"><span class="icon"><i class="fas fa-chart-line"></i></span> <span>Capacity Forecasting</span></a>
                <a href="reports.php" class="nav-item"><span class="icon"><i class="fas fa-file-alt"></i></span> <span>Reports</span></a>
                <a href="user-management.php" class="nav-item admin-only"><span class="icon"><i class="fas fa-users"></i></span> <span>User Management</span></a>
                <a href="ai.php" class="nav-item admin-only"><span class="icon"><i class="fas fa-robot"></i></span> <span>AI Configuration</span></a>
                <a href="audit.php" class="nav-item admin-only"><span class="icon"><i class="fas fa-clipboard-list"></i></span> <span>Audit Logs</span></a>
            </div>
            <div class="sidebar-footer">
                <div class="user-chip">
                    <i class="fas fa-user"></i>
                    <div><span id="sidebarUserName"><?php echo htmlspecialchars($userName, ENT_QUOTES, 'UTF-8'); ?></span><small id="sidebarUserRole"><?php echo htmlspecialchars(ucfirst($userRole), ENT_QUOTES, 'UTF-8'); ?></small></div>
                </div>
            </div>
        </aside>

        <main class="main-content">
            <div class="top-bar">
                <div class="top-left">
                    <button class="hamburger" id="toggleSidebar"><i class="fas fa-bars"></i></button>
                    <h3 id="pageTitle">Admin Dashboard</h3>
                </div>
                <div class="user-info">
                    <div class="notification-icon" id="notificationIcon">
                        <i class="fas fa-bell"></i>
                        <span class="notification-badge" id="notificationBadge">3</span>
                    </div>
                    <div class="profile">
                        <div class="profile-avatar" id="userAvatar"><i class="fas fa-user-tie"></i></div>
                        <div class="profile-text">
                            <div class="user-name" id="userName"><?php echo htmlspecialchars($userName, ENT_QUOTES, 'UTF-8'); ?></div>
                            <div class="user-role" id="userRole"><?php echo htmlspecialchars(ucfirst($userRole), ENT_QUOTES, 'UTF-8'); ?></div>
                        </div>
                    </div>
                    <button class="logout-btn" id="logoutBtn" onclick="window.location.href='logout.php'"> <i class="fas fa-sign-out-alt"></i> Logout</button>
                </div>
            </div>
            <div class="content-area" id="contentArea">
                <div class="stats-row">
                    <div class="stat-card"><div class="stat-title">Total Occupancy</div><div class="stat-value" id="statTotal"><?php echo htmlspecialchars($statTotal, ENT_QUOTES, 'UTF-8'); ?></div><div class="stat-sub">Lots occupied</div></div>
                    <div class="stat-card"><div class="stat-title">Available Lots</div><div class="stat-value" id="statAvailable"><?php echo htmlspecialchars($statAvailable, ENT_QUOTES, 'UTF-8'); ?></div><div class="stat-sub">Ready for assignment</div></div>
                    <div class="stat-card"><div class="stat-title">Monthly Revenue</div><div class="stat-value" id="statRevenue"><?php echo htmlspecialchars($statRevenue, ENT_QUOTES, 'UTF-8'); ?></div><div class="stat-sub">This month</div></div>
                    <div class="stat-card"><div class="stat-title">Predicted Capacity</div><div class="stat-value" id="statForecast"><?php echo htmlspecialchars($statForecast, ENT_QUOTES, 'UTF-8'); ?></div><div class="stat-sub">Next quarter forecast</div></div>
                </div>
                <div class="mid-row">
                    <div class="card availability"><h4>Real-time Availability Map</h4><div class="availability-map" id="availabilityMap">
                        <?php if (empty($availabilityMap)): ?>
                            <div class="muted">No lot data available.</div>
                        <?php else: ?>
                            <?php foreach ($availabilityMap as $section => $lots): ?>
                                <div class="section-col">
                                    <div class="section-title"><?php echo htmlspecialchars($section, ENT_QUOTES, 'UTF-8'); ?></div>
                                    <div class="section-grid">
                                        <?php foreach ($lots as $lot): ?>
                                            <div class="square <?php echo $lot['status'] === 'Occupied' ? 'occupied' : 'available'; ?>" title="<?php echo htmlspecialchars($lot['lot_number'] . ' - ' . $lot['status'], ENT_QUOTES, 'UTF-8'); ?>"></div>
                                        <?php endforeach; ?>
                                    </div>
                                </div>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </div></div>
                    <div class="card ai-suggest"><h4>AI Quick Suggestion</h4><div id="aiSuggestion"><p class="muted">Based on current demand patterns, we recommend:</p>
                        <?php if ($aiSuggestion): ?>
                            <div class="ai-box">
                                <strong id="aiLot"><?php echo htmlspecialchars($aiSuggestion['lot_number'] . ' - ' . $aiSuggestion['section'], ENT_QUOTES, 'UTF-8'); ?></strong>
                                <div class="ai-progress"><div id="aiProgressBar" style="width: 72%;"></div></div>
                                <div class="muted small" id="aiNote">Best available lot at &#8369;<?php echo htmlspecialchars(number_format((float)$aiSuggestion['price'], 2), ENT_QUOTES, 'UTF-8'); ?></div>
                            </div>
                        <?php else: ?>
                            <div class="ai-box"><strong>No available lot found</strong><div class="muted small">Please add available lots to generate a suggestion.</div></div>
                        <?php endif; ?>
                    </div></div>
                </div>
                <div class="bottom-row">
                    <div class="card chart-card"><canvas id="occChart" height="160"></canvas></div>
                    <div class="card transactions"><h4>Recent Transactions</h4><ul id="recentList" class="recent-list">
                        <?php if (empty($recentTransactions)): ?>
                            <li><div class="recent-note">No recent transactions available.</div></li>
                        <?php else: ?>
                            <?php foreach ($recentTransactions as $item): ?>
                                <li>
                                    <div><strong><?php echo htmlspecialchars($item['title'], ENT_QUOTES, 'UTF-8'); ?></strong><div class="recent-note"><?php echo htmlspecialchars(date('M j, Y', strtotime($item['date'])), ENT_QUOTES, 'UTF-8'); ?></div></div>
                                    <div><span class="pill small"><?php echo htmlspecialchars($item['status'], ENT_QUOTES, 'UTF-8'); ?></span></div>
                                </li>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </ul></div>
                </div>
            </div>
        </main>
    </div>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="../assets/js/dashboard_admin.js"></script>
    <script>
        const chartLabels = <?php echo json_encode($chartLabels, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT); ?>;
        const chartData = <?php echo json_encode($chartData, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT); ?>;
        const ctx = document.getElementById('occChart').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: chartLabels,
                datasets: [{
                    label: 'Decedents per month',
                    data: chartData,
                    backgroundColor: 'rgba(122, 167, 122, 0.85)',
                    borderRadius: 6,
                    maxBarThickness: 32,
                }]
            },
            options: {
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true }, x: { grid: { display: false } } },
            }
        });
    </script>
</body>
</html>
