<?php

// Session security settings
ini_set('session.use_only_cookies', 1);
ini_set('session.use_strict_mode', 1);

// Configure the session cookie
session_set_cookie_params([
    'lifetime' => 1800, // 30 minutes
    'path' => '/',
    'secure' => false,  // Change to true when using HTTPS
    'httponly' => true,
    'samesite' => 'Lax'
]);

// Start the session
session_start();