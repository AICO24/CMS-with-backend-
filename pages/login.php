<?php
require_once __DIR__ . '/../api/config/db.php';

if (!empty($_SESSION['user_id'])) {
    $redirectRole = $_SESSION['role'] === 'admin' ? 'admin' : 'staff';
    header("Location: dashboard_{$redirectRole}.php");
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    $role = $_POST['role'] ?? '';

    if ($username === '' || $password === '' || $role === '') {
        $error = 'Please fill in all fields.';
    } else {
        $stmt = $pdo->prepare('SELECT user_id, username, password, role, full_name, email, is_active FROM users WHERE (username = ? OR email = ?) AND role = ? LIMIT 1');
        $stmt->execute([$username, $username, $role]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password'])) {
            $error = 'Invalid credentials or role mismatch.';
        } elseif (!$user['is_active']) {
            $error = 'Your account is disabled.';
        } else {
            $_SESSION['user_id'] = $user['user_id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['role'] = $user['role'];
            $_SESSION['full_name'] = $user['full_name'] ?: $user['username'];

            $upd = $pdo->prepare('UPDATE users SET last_login = NOW() WHERE user_id = ?');
            $upd->execute([$user['user_id']]);

            header('Location: dashboard_' . $user['role'] . '.php');
            exit;
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cemetery Management System | Login</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
    <link rel="stylesheet" href="../assets/css/base.css">
    <link rel="stylesheet" href="../assets/css/login.css">
</head>
<body>

<div class="login-container">
    <div class="login-card">
        <div class="logo">
            <i class="fas fa-landmark"></i>
            <h1>Cemetery Management System</h1>
            <p>Sign in to access the admin dashboard</p>
        </div>

        <?php if ($error): ?>
            <div class="alert show" style="background:#fee2e2; border-left-color:#dc2626;">
                <?php echo htmlspecialchars($error, ENT_QUOTES, 'UTF-8'); ?>
            </div>
        <?php endif; ?>

        <form method="POST" action="">
            <div class="input-field">
                <label for="username">Username</label>
                <div class="input-wrapper">
                    <i class="fas fa-user"></i>
                    <input type="text" id="username" name="username" placeholder="Enter your username" value="<?php echo htmlspecialchars($_POST['username'] ?? '', ENT_QUOTES, 'UTF-8'); ?>" required>
                </div>
            </div>

            <div class="input-field">
                <label for="password">Password</label>
                <div class="input-wrapper">
                    <i class="fas fa-lock"></i>
                    <input type="password" id="password" name="password" placeholder="Enter your password" required>
                    <span class="toggle-password" onclick="togglePassword('password')">
                        <i class="fas fa-eye"></i>
                    </span>
                </div>
            </div>

            <div class="input-field">
                <label for="role">Role</label>
                <div class="input-wrapper">
                    <i class="fas fa-user-tag"></i>
                    <select id="role" name="role" required>
                        <option value="staff" <?php echo (isset($_POST['role']) && $_POST['role'] === 'staff') ? 'selected' : ''; ?>>Staff</option>
                        <option value="admin" <?php echo (isset($_POST['role']) && $_POST['role'] === 'admin') ? 'selected' : ''; ?>>Administrator</option>
                    </select>
                </div>
            </div>

            <button type="submit" class="btn-signin">
                <span>Sign In</span>
                <i class="fas fa-arrow-right"></i>
            </button>
        </form>

        <div class="register-link">
            <p>Don't have an account? <a href="../pages/register.php">Register new account</a></p>
        </div>
    </div>
</div>

<script src="../assets/js/login.js"></script>
</body>
</html>
