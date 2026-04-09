<?php

require_once dirname(__FILE__) . '/lib/server/class.os.php';
require_once(dirname(__FILE__) . "/lib/server/class.database.php");
require_once(dirname(__FILE__) . "/lib/server/class.module.php");
// $os = new Os();

$page = isset($_GET['page']) ? $_GET['page'] : 'home';

// Mencegah path traversal attack
$allowed_pages = ['login', 'home', 'about', 'contact', 'unit_layanan'];
if (!in_array($page, $allowed_pages)) {
    $page = 'home'; // Jika tidak valid, muat halaman home
}

// Memuat template utama
include PUBLIC_TEMPLATE . 'template.php';
?>