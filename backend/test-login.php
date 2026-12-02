<?php
// Session configuration fix for development
ini_set('session.cookie_samesite', 'Lax');
ini_set('session.cookie_secure', '0');
ini_set('session.cookie_httponly', '1');
session_start();

// Test CORS headers
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=UTF-8");

echo json_encode([
    'test' => 'Session configuration test',
    'session_id' => session_id(),
    'session_status' => session_status(),
    'php_version' => phpversion(),
    'message' => 'If you see this, PHP sessions are working'
]);
?>
