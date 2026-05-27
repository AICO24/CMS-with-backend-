<?php
require_once '../api/config/db.php';
session_destroy();
sendJSON(['success' => true]);