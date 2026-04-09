<?php

class ReffKecamatan extends Database
{

    function __construct()
    {
        parent::__construct();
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
            "id_kecamatan","nama_kecamatan","id_kabupaten","keterangan","warna_polygon","tanggal_input","user_input","tanggal_update","user_update"];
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
        $sql = 'SELECT * FROM reff_kecamatan';
        $where = ' WHERE 1=1 ';
        
        if (isset($_POST['search']['value']) && $_POST['search']['value'] != '') {
            $keywords = strtolower($_POST['search']['value']);
            $findField = $this->findField();
            $criteria = $this->buildSqlSearchingCriteria($keywords, $findField);
            $where .= ' AND (' . $criteria . ')';
        }
        
        // Gabungkan WHERE ke SQL
        $sql .= $where;
        
        // ORDER BY
        $sql .= ' ORDER BY id ASC ';
        
        // PAGINATION
        if (isset($_POST['start'])) {
            $start = $_POST['start'];
            $limit = $_POST['length'];
            if($limit == '-1') {
                $limit = 100000;
            }
            $sql .= " limit $start,$limit ";
        }

        $arrayData = $this->dbDataSelectAndReturnAll($sql, $params, true);
        if ($return) {
            return $arrayData;
        }
        
        // Hitung total records dengan WHERE yang sama
        $array = array();
        $sqlCount = "SELECT COUNT(*) FROM reff_kecamatan " . $where;
        $countData = $this->dbDataGetValue($sqlCount);
        $array['recordsTotal'] = $countData;
        $array['recordsFiltered'] = $countData;
        $array['draw'] = $_POST['draw'];
        $array['data'] = (array)$arrayData;
        echo json_encode($array);
    }

    public function PUBLIC_listPrint($return = false)
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $userId = $this->get_userId();
        $sql = 'SELECT * FROM reff_kecamatan';
        if (isset($_POST['search']['value']) && $_POST['search']['value'] != '') {
            $keywords = strtolower($_POST['search']['value']);
            $findField = $this->findField();
            $criteria = $this->buildSqlSearchingCriteria($keywords, $findField);
            $sql .= " where " . $criteria;
        }
        if (isset($_POST['start'])) {
            $start = $_POST['start'];
            $limit = $_POST['length'];
            if($limit == '-1') {
                $limit = 100000;
            }
            $sql .= " limit $start,$limit ";
        }
        echo $this->dbDataSelectAndReturnAll($sql, $params);
    }

    public function PUBLIC_add()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        
        // Auto-generate tanggal_input dan user_input
        $dt = new DateTime('now', new DateTimeZone('Asia/Jakarta'));
        $params['data']['tanggal_input'] = $dt->format('Y-m-d H:i:s');
        
        // Get user_id 
        $user = new os;
        $userData = $user->getUserData();
        $userDataArr = json_decode($userData);
        $params['data']['user_input'] = $userDataArr->user_id ?? 'system';
        
        $params['data']['tanggal_update'] = null;
        $params['data']['user_update'] = null;
        
        $sql = "insert into reff_kecamatan (id_kecamatan,nama_kecamatan,id_kabupaten,keterangan,warna_polygon,tanggal_input,user_input,tanggal_update,user_update) VALUES 
                                          (:id_kecamatan,:nama_kecamatan,:id_kabupaten,:keterangan,:warna_polygon,:tanggal_input,:user_input,:tanggal_update,:user_update)";
        echo $this->dbDataExecute($sql, $params['data']);
    }

    public function PUBLIC_update()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        
        // Auto-generate tanggal_update dan user_update
        $dt = new DateTime('now', new DateTimeZone('Asia/Jakarta'));
        $params['data']['tanggal_update'] = $dt->format('Y-m-d H:i:s');
        
        // Get user_id dari session
        $user = new os;
        $userData = $user->getUserData();
        $userDataArr = json_decode($userData);
        $params['data']['user_update'] = $userDataArr->user_id ?? 'system';
        
        // Update hanya field yang diubah, tanggal_input dan user_input tetap
        $sql = "update reff_kecamatan set id_kecamatan=:id_kecamatan,nama_kecamatan=:nama_kecamatan,id_kabupaten=:id_kabupaten,keterangan=:keterangan,warna_polygon=:warna_polygon,tanggal_update=:tanggal_update,user_update=:user_update
                 WHERE id=:id";
        echo $this->dbDataExecute($sql, $params['data']);
    }

    public function PUBLIC_checkIdKecamatan()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $idKecamatan = isset($params['id_kecamatan']) ? trim($params['id_kecamatan']) : '';
        
        if (empty($idKecamatan)) {
            echo '{"success": true, "exists": false}';
            return;
        }
        
        $sql = "SELECT COUNT(*) as total FROM reff_kecamatan WHERE id_kecamatan = :id_kecamatan";
        $checkParams = array('id_kecamatan' => $idKecamatan);
        $result = $this->dbDataGetValue($sql, $checkParams);
        
        $exists = ($result > 0);
        echo '{"success": true, "exists": ' . ($exists ? 'true' : 'false') . '}';
    }

    public function PUBLIC_delete()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $id = $params['data']['id'];
        
        $sqlGetKecamatan = "SELECT id_kecamatan, nama_kecamatan FROM reff_kecamatan WHERE id = :id";
        $resultKecamatan = $this->dbDataSelectAndReturnAll($sqlGetKecamatan, array('id' => $id), true);
        
        if (!$resultKecamatan || count($resultKecamatan) == 0) {
            echo json_encode(array(
                'success' => false,
                'msg' => 'Data kecamatan tidak ditemukan!'
            ));
            return;
        }
        
        $dataKecamatan = $resultKecamatan[0];
        $idKecamatan = $dataKecamatan->id_kecamatan;
        $namaKecamatan = $dataKecamatan->nama_kecamatan;
        
        // data di tabel reff_kalurahan yang menggunakan id_kecamatan ini
        $sqlCheckKalurahan = "SELECT COUNT(*) as total FROM reff_kalurahan WHERE id_kecamatan = :id_kecamatan";
        $countKalurahan = $this->dbDataGetValue($sqlCheckKalurahan, array('id_kecamatan' => $idKecamatan));
        
        if ($countKalurahan > 0) {
            // Jika ada data kalurahan yang terkait, tolak penghapusan
            $response = array(
                'success' => false,
                'msg' => 'Data Kecamatan "' . $namaKecamatan . '" masih tertaut dengan ' . $countKalurahan . ' data Kalurahan. Hapus data Kalurahan terlebih dahulu!',
                'linked_count' => $countKalurahan
            );
            echo json_encode($response);
            exit; 
        }
        
        $sql = "delete from reff_kecamatan WHERE id=:id";
        echo $this->dbDataExecute($sql, $params['data']);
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
        $data['judul'] = "Reff Kecamatan";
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
        $mpdf->SetTitle('Reff Kecamatan');
        $mpdf->SetSubject('Export ReffKecamatan ke PDF');
        
        $mpdf->WriteHTML($html);
        
        // Generate filename - ambil kata terakhir dari module name
        $moduleParts = explode(' ', 'ReffKecamatan');
        $filename = end($moduleParts) . '.pdf';
        
        // Output PDF - 'D' untuk download
        $mpdf->Output($filename, 'D');
    }

}
