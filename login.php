<?php
session_start();
require_once dirname(__FILE__) . '/lib/server/class.os.php';
$os = new Os();
$title = APP_TITLE;
// include_once PATH_TEMPLATE . "login.php";
// exit;
$session = $os->session_exist();
if (isset($_GET['publik']) && $_GET['publik'] == 1) {
    $title = APP_TITLE;
    include_once PATH_TEMPLATE . "publik.php";
    exit();
}
// check session dulu , jika masih aktif maka redirect saja OKE

$title = APP_TITLE;
// if (isset($_GET['login']) && $_GET['login']==1) {

//     include_once PATH_TEMPLATE."login.php";
//     exit();
// }else 
if (isset($_GET['daftar']) && $_GET['daftar'] == 1) {
    include_once PATH_TEMPLATE . "daftar.php";
    exit();
} else if (isset($_GET['berhasil']) && $_GET['berhasil'] == 1) {
    include_once PATH_TEMPLATE . "berhasil.php";
    exit();
} else {
    // Check Captcha Settings
    $sql_settings = "SELECT nama_setting, nilai_setting FROM Settings 
                     WHERE nama_setting IN ('captcha_enabled', 'captcha_provider', 'captcha_site_key')";
    $stmt_settings = $os->conn->prepare($sql_settings);
    $stmt_settings->execute();
    $app_settings = $stmt_settings->fetchAll(PDO::FETCH_KEY_PAIR);
    
    $captcha_enabled = isset($app_settings['captcha_enabled']) && $app_settings['captcha_enabled'] == '1';
    $captcha_type = isset($app_settings['captcha_provider']) ? $app_settings['captcha_provider'] : 'math';
    $captcha_site_key = isset($app_settings['captcha_site_key']) ? $app_settings['captcha_site_key'] : '';

    if ($session) {
        header('location: ' . APP_INDEX);
        exit();
    } else {
        include_once PATH_TEMPLATE . "login.php";
        exit();
    }
}
include_once PATH_TEMPLATE . "home.php";
?>

<script src="app/login.js"></script>
<!--<script src="app/s.js"></script>-->
<!-- MD5 library : https://github.com/blueimp/JavaScript-MD5 -->
<script src="plugins/md5/md5.min.js"></script>