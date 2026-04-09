<?php

class Agenda extends Database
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
            "acara","tanggal","jam_mulai","tempat","pelaksana","menghadiri","penerima","keterangan","user_input","tgl_input","user_update","tgl_update","pimpinan","status_acara"];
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
        $sql = 'SELECT * FROM agenda';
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
        $sql .= ' ORDER BY id_agenda DESC ';
        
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
        $sqlCount = "SELECT COUNT(*) FROM agenda " . $where;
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
        $sql = 'SELECT * FROM agenda';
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
        if(isset($params['data']['tanggal']) && strlen($params['data']['tanggal']) == 10) { $dt = new DateTime('now', new DateTimeZone('Asia/Jakarta')); $params['data']['tanggal'] .= ' ' . $dt->format('H:i:s'); }
        if(isset($params['data']['tgl_input']) && strlen($params['data']['tgl_input']) == 10) { $dt = new DateTime('now', new DateTimeZone('Asia/Jakarta')); $params['data']['tgl_input'] .= ' ' . $dt->format('H:i:s'); }
        if(isset($params['data']['tgl_update']) && strlen($params['data']['tgl_update']) == 10) { $dt = new DateTime('now', new DateTimeZone('Asia/Jakarta')); $params['data']['tgl_update'] .= ' ' . $dt->format('H:i:s'); }
        
        $sql = "insert into agenda (acara,tanggal,jam_mulai,tempat,pelaksana,menghadiri,penerima,keterangan,user_input,tgl_input,user_update,tgl_update,pimpinan,status_acara) VALUES 
                                          (:acara,:tanggal,:jam_mulai,:tempat,:pelaksana,:menghadiri,:penerima,:keterangan,:user_input,:tgl_input,:user_update,:tgl_update,:pimpinan,:status_acara)";
        echo $this->dbDataExecute($sql, $params['data']);
    }

    public function PUBLIC_update()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        if(isset($params['data']['tanggal']) && strlen($params['data']['tanggal']) == 10) { $dt = new DateTime('now', new DateTimeZone('Asia/Jakarta')); $params['data']['tanggal'] .= ' ' . $dt->format('H:i:s'); }
        if(isset($params['data']['tgl_input']) && strlen($params['data']['tgl_input']) == 10) { $dt = new DateTime('now', new DateTimeZone('Asia/Jakarta')); $params['data']['tgl_input'] .= ' ' . $dt->format('H:i:s'); }
        if(isset($params['data']['tgl_update']) && strlen($params['data']['tgl_update']) == 10) { $dt = new DateTime('now', new DateTimeZone('Asia/Jakarta')); $params['data']['tgl_update'] .= ' ' . $dt->format('H:i:s'); }
        
        $sql = "update agenda set acara=:acara,tanggal=:tanggal,jam_mulai=:jam_mulai,tempat=:tempat,pelaksana=:pelaksana,menghadiri=:menghadiri,penerima=:penerima,keterangan=:keterangan,user_input=:user_input,tgl_input=:tgl_input,user_update=:user_update,tgl_update=:tgl_update,pimpinan=:pimpinan,status_acara=:status_acara
                 WHERE id_agenda=:id_agenda";
        echo $this->dbDataExecute($sql, $params['data']);
    }

    public function PUBLIC_delete()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $sql = "delete from agenda WHERE id_agenda=:id_agenda";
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
        $data['judul'] = "Agenda";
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
        $mpdf->SetTitle('Agenda');
        $mpdf->SetSubject('Export Agenda ke PDF');
        
        $mpdf->WriteHTML($html);
        
        // Generate filename - ambil kata terakhir dari module name
        $moduleParts = explode(' ', 'Agenda');
        $filename = end($moduleParts) . '.pdf';
        
        // Output PDF - 'D' untuk download
        $mpdf->Output($filename, 'D');
    }

}
