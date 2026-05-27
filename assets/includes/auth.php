<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

function isLoggedIn()
{
    return !empty($_SESSION['user_id']);
}

function requireLogin()
{
    if (!isLoggedIn()) {
        header('Location: login.php');
        exit;
    }
}

function requireRole($role)
{
    requireLogin();
    if (empty($_SESSION['role']) || $_SESSION['role'] !== $role) {
        $redirect = $_SESSION['role'] === 'admin' ? 'dashboard_admin.php' : 'dashboard_staff.php';
        header('Location: ' . $redirect);
        exit;
    }
}

function getCurrentUser()
{
    return [
        'user_id' => $_SESSION['user_id'] ?? null,
        'username' => $_SESSION['username'] ?? '',
        'role' => $_SESSION['role'] ?? '',
        'full_name' => $_SESSION['full_name'] ?? '',
    ];
}

function logout()
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
}
