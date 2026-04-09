<?php
/**
 * Helper untuk membaca konfigurasi dari tabel Settings
 * Dengan caching untuk performa
 */
class SettingsHelper {
    private static $cache = [];
    
    /**
     * Ambil nilai setting dari database
     * @param string $key Nama setting
     * @param string $default Nilai default jika tidak ditemukan
     * @return string
     */
    public static function get($key, $default = '') {
        // Cache agar tidak query berulang dalam 1 request
        if (isset(self::$cache[$key])) {
            return self::$cache[$key];
        }
        
        try {
            require_once dirname(__FILE__).'/server/class.os.php';
            $os = new Os();
            
            $sql = "SELECT nilai_setting FROM Settings WHERE nama_setting = :key LIMIT 1";
            $stmt = $os->conn->prepare($sql);
            $stmt->execute([':key' => $key]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            
            $value = $row ? $row['nilai_setting'] : $default;
            self::$cache[$key] = $value;
            return $value;
        } catch (Exception $e) {
            // Jika tabel belum ada atau error, return default
            return $default;
        }
    }
    
    /**
     * Ambil seluruh konfigurasi captcha sekaligus
     * @return array
     */
    public static function getCaptchaConfig() {
        return [
            'provider' => self::get('captcha_provider', 'math'),
            'enabled' => self::get('captcha_enabled', '1') === '1',
            'site_key' => self::get('captcha_site_key', ''),
            'secret_key' => self::get('captcha_secret_key', '')
        ];
    }
    
    /**
     * Validasi reCAPTCHA di server
     * @param string $response Token dari g-recaptcha-response
     * @return array ['success' => bool, 'msg' => string]
     */
    public static function validateRecaptcha($response) {
        if (empty($response)) {
            return ['success' => false, 'msg' => 'Harap selesaikan verifikasi reCAPTCHA'];
        }
        
        $config = self::getCaptchaConfig();
        $secret = $config['secret_key'];
        
        if (empty($secret)) {
            return ['success' => false, 'msg' => 'Secret key reCAPTCHA belum diatur'];
        }
        
        $verifyUrl = 'https://www.google.com/recaptcha/api/siteverify';
        $data = [
            'secret' => $secret,
            'response' => $response,
            'remoteip' => $_SERVER['REMOTE_ADDR']
        ];
        
        $options = [
            'http' => [
                'header'  => "Content-type: application/x-www-form-urlencoded\r\n",
                'method'  => 'POST',
                'content' => http_build_query($data)
            ]
        ];
        
        $context = stream_context_create($options);
        $verify = @file_get_contents($verifyUrl, false, $context);
        
        if ($verify === false) {
            return ['success' => false, 'msg' => 'Tidak dapat terhubung ke server reCAPTCHA'];
        }
        
        $result = json_decode($verify);
        
        if (!$result->success) {
            $errors = isset($result->{'error-codes'}) ? $result->{'error-codes'} : [];
            return ['success' => false, 'msg' => 'Verifikasi reCAPTCHA gagal: ' . implode(', ', $errors)];
        }
        
        return ['success' => true, 'msg' => 'reCAPTCHA valid'];
    }
}
