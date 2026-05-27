<?php
require_once __DIR__ . '/../assets/includes/auth.php';
logout();
header('Location: ../pages/login.php');
exit;
