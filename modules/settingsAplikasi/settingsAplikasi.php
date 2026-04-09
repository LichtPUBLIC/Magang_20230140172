<?php

class settingsAplikasi extends Database
{

    private $allowedKeys = [
        'captcha_provider',
        'captcha_enabled',
        'captcha_site_key',
        'captcha_secret_key'
    ];

    function __construct()
    {
        parent::__construct();
        $this->seedDefaults();
    }

    private function seedDefaults()
    {
        // Isi default untuk konfigurasi captcha agar tidak hard-coded
        $defaults = [
            'captcha_provider' => 'math',
            'captcha_enabled' => '1',
            'captcha_site_key' => '',
            'captcha_secret_key' => ''
        ];
        $sql = "INSERT IGNORE INTO Settings (nama_setting, nilai_setting, Tanggal_Input, Tanggal_Updata)
                VALUES (:key, :val, NOW(), NOW())";
        $stmt = $this->dbDataConn->prepare($sql);
        foreach ($defaults as $k => $v) {
            $stmt->execute([':key' => $k, ':val' => $v]);
        }
    }

    private function getValues()
    {
        $placeholders = implode(',', array_fill(0, count($this->allowedKeys), '?'));
        $order = implode(',', array_fill(0, count($this->allowedKeys), '?')); // reuse for FIELD ordering
        $stmt = $this->dbDataConn->prepare(
            "SELECT nama_setting, nilai_setting FROM Settings
             WHERE nama_setting IN ($placeholders)
             ORDER BY FIELD(nama_setting, $order)"
        );
        $stmt->execute(array_merge($this->allowedKeys, $this->allowedKeys));
        $rows = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
        $result = [];
        foreach ($this->allowedKeys as $key) {
            $result[$key] = isset($rows[$key]) ? $rows[$key] : '';
        }
        return $result;
    }

    // Endpoint untuk konfigurasi captcha (dipakai form publik)
    public function settings_get()
    {
        $data = $this->getValues();
        echo json_encode(['success' => true, 'result' => $data]);
    }

    public function settings_save()
    {
        $params = isset($_POST) && count($_POST) ? $_POST : $_GET;
        $provider = strtolower(trim($params['captcha_provider'] ?? 'math'));
        $enabled = isset($params['captcha_enabled']) && (string)$params['captcha_enabled'] !== '0' ? '1' : '0';
        $site = trim($params['captcha_site_key'] ?? '');
        $secret = trim($params['captcha_secret_key'] ?? '');

        // Jika field kosong atau menggunakan penanda khusus, ambil nilai existing dari database
        if ($site === '' || $site === '__KEEP_EXISTING__') {
            $existingValues = $this->getValues();
            $site = $existingValues['captcha_site_key'] ?? '';
        }
        
        if ($secret === '' || $secret === '__KEEP_EXISTING__') {
            $existingValues = isset($existingValues) ? $existingValues : $this->getValues();
            $secret = $existingValues['captcha_secret_key'] ?? '';
        }

        $allowedProviders = ['math', 'recaptcha'];
        if (!in_array($provider, $allowedProviders, true)) {
            echo json_encode(['success' => false, 'msg' => 'Tipe captcha tidak dikenal']);
            return;
        }
        if ($enabled === '1' && $provider === 'recaptcha' && ($site === '' || $secret === '')) {
            echo json_encode(['success' => false, 'msg' => 'Site key dan secret key wajib diisi untuk reCAPTCHA']);
            return;
        }

        $payload = [
            'captcha_provider' => $provider,
            'captcha_enabled' => $enabled,
            'captcha_site_key' => $site,
            'captcha_secret_key' => $secret
        ];

        // Pakai positional placeholder agar tidak kena error HY093 saat placeholder diulang
        $sql = "INSERT INTO Settings (nama_setting, nilai_setting, Tanggal_Input, Tanggal_Updata)
            VALUES (?, ?, NOW(), NOW())
            ON DUPLICATE KEY UPDATE nilai_setting = VALUES(nilai_setting), Tanggal_Updata = NOW()";
        $stmt = $this->dbDataConn->prepare($sql);
        foreach ($payload as $k => $v) {
            $stmt->execute([$k, $v]);
        }

        echo json_encode(['success' => true, 'msg' => 'Setting captcha tersimpan', 'result' => $payload]);
    }

    private function get_userId()
    {
        $user = new os;
        $userData = $user->getUserData();
        $userDataArr = json_decode($userData);
        $userId = $userDataArr->user_id;
        return $userId;
    }

    private function findField()
    {
        $findField = [
            "nama_setting","nilai_setting","Tanggal_Input","Tanggal_Updata"];
        return $findField;
    }

    private function buildSqlSearchingCriteria($keywords, $findField)
    {
        $arrayKata = explode(' ', $keywords);
        $queryCriteria = [];
        foreach ($arrayKata as $hasil) {
            if (trim($hasil) == '') continue;
            $criteria = [];
            foreach ($findField as $fieldName) {
                $criteria[] = "LOWER($fieldName) like '%$hasil%'";
            }
            $queryCriteria[] = "(".implode(" OR ", $criteria).")";
        }
        $resultCriteria = implode(" AND ", $queryCriteria);
        return $resultCriteria;
    }

    public function PUBLIC_list($return = false)
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $userId = $this->get_userId();
        
        // Build manual query with IN clause
        $placeholders = implode(',', array_fill(0, count($this->allowedKeys), '?'));
        $sql = "SELECT nama_setting, nilai_setting, Tanggal_Input, Tanggal_Updata
                FROM Settings
                WHERE nama_setting IN ($placeholders)
                ORDER BY CASE nama_setting
                    WHEN 'captcha_provider' THEN 1
                    WHEN 'captcha_enabled' THEN 2
                    WHEN 'captcha_site_key' THEN 3
                    WHEN 'captcha_secret_key' THEN 4
                    ELSE 5 END";

        try {
            $stmt = $this->dbDataConn->prepare($sql);
            $stmt->execute($this->allowedKeys);
            $arrayData = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            if ($return) {
                return $arrayData;
            }
            
            // Return proper DataTables response
            $array = array();
            $array['recordsTotal'] = count($arrayData);
            $array['recordsFiltered'] = count($arrayData);
            $array['draw'] = isset($_POST['draw']) ? intval($_POST['draw']) : 1;
            $array['data'] = $arrayData;
            echo json_encode($array);
        } catch (Exception $e) {
            echo json_encode([
                'draw' => isset($_POST['draw']) ? intval($_POST['draw']) : 1,
                'recordsTotal' => 0,
                'recordsFiltered' => 0,
                'data' => [],
                'error' => $e->getMessage()
            ]);
        }
    }

    public function PUBLIC_listPrint($return = false)
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $userId = $this->get_userId();
        
        $placeholders = implode(',', array_fill(0, count($this->allowedKeys), '?'));
        $sql = "SELECT nama_setting, nilai_setting, Tanggal_Input, Tanggal_Updata
                FROM Settings
                WHERE nama_setting IN ($placeholders)
                ORDER BY CASE nama_setting
                    WHEN 'captcha_provider' THEN 1
                    WHEN 'captcha_enabled' THEN 2
                    WHEN 'captcha_site_key' THEN 3
                    WHEN 'captcha_secret_key' THEN 4
                    ELSE 5 END";
        
        $stmt = $this->dbDataConn->prepare($sql);
        $stmt->execute($this->allowedKeys);
        $arrayData = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode(['success' => true, 'result' => $arrayData]);
    }

    public function PUBLIC_add()
    {
        echo json_encode(['success' => false, 'msg' => 'Tambah data tidak diijinkan untuk konfigurasi ini']);
    }

    public function PUBLIC_update()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        if(isset($params['data']['Tanggal_Input']) && strlen($params['data']['Tanggal_Input']) == 10) { $dt = new DateTime('now', new DateTimeZone('Asia/Jakarta')); $params['data']['Tanggal_Input'] .= ' ' . $dt->format('H:i:s'); }
        if(isset($params['data']['Tanggal_Updata']) && strlen($params['data']['Tanggal_Updata']) == 10) { $dt = new DateTime('now', new DateTimeZone('Asia/Jakarta')); $params['data']['Tanggal_Updata'] .= ' ' . $dt->format('H:i:s'); }
        
        if (!in_array($params['data']['nama_setting'], $this->allowedKeys, true)) {
            echo json_encode(['success' => false, 'msg' => 'Key tidak diijinkan']);
            return;
        }

        $sql = "update Settings set nilai_setting=:nilai_setting, Tanggal_Updata=NOW()
                 WHERE nama_setting=:nama_setting";
        echo $this->dbDataExecute($sql, $params['data']);
    }

    public function PUBLIC_delete()
    {
        echo json_encode(['success' => false, 'msg' => 'Hapus data tidak diijinkan untuk konfigurasi ini']);
    }

    public function PUBLIC_pdf()
    {
        date_default_timezone_set('Asia/Jakarta');
        
        $dataList = $this->PUBLIC_list(true);
        
        // Tambahkan nomor urut
        $no = 1;
        foreach ($dataList as $row) {
            $row->no = $no++;
        }
        
        $data['value'] = $dataList;
        $data['judul'] = "settings Aplikasi";
        $data['tanggal'] = date('d-m-Y H:i:s');

        // Load Mustache template (path ke root project)
        $rootPath = dirname(dirname(dirname(__FILE__)));
        require_once($rootPath . '/lib/Mustache/Autoloader.php');
        Mustache_Autoloader::register();
        
        $tplPath = dirname(__FILE__) . '/template/tpl_pdf.html';
        $content = file_get_contents($tplPath);
        
        $mus = new Mustache_Engine;
        $html = $mus->render($content, $data);

        // Gunakan mPDF (kompatibel dengan PHP 8+)
        require_once $rootPath . '/vendor/autoload.php';
        
        $mpdf = new \Mpdf\Mpdf([
            'mode' => 'utf-8',
            'format' => 'A4',
            'orientation' => 'P'
        ]);
        
        $mpdf->SetCreator('System Admin');
        $mpdf->SetAuthor('System Admin');
        $mpdf->SetTitle('settings Aplikasi');
        $mpdf->SetSubject('Export settingsAplikasi ke PDF');
        
        $mpdf->WriteHTML($html);
        
        // Generate filename - ambil kata terakhir dari module name
        $moduleParts = explode(' ', 'settingsAplikasi');
        $filename = end($moduleParts) . '.pdf';
        
        // Output PDF - 'D' untuk download
        $mpdf->Output($filename, 'D');
    }

}
