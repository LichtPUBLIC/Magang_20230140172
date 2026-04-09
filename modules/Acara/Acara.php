<?php
class Acara extends Database {

    function __construct() {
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
            "a.nama_acara","a.seksi_penyelengara","r.nama_ruang","g.nama_gedung","uk.nama_unit_kerja_lengkap","j.tanggal","a.sifat_acara"];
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
        
        $os = new Os;
        $kode_unit_kerja = $os->getUserKodeUnit();
        
        $where = ' WHERE 1=1 ';
        
        // Filter by unit kerja
        if ($kode_unit_kerja != NULL){
            $where .= " AND a.penerima=$kode_unit_kerja ";
        }
        
        // Filter by ruang
        if (isset($_POST['id_ruang']) && $_POST['id_ruang'] != '' && $_POST['id_ruang'] != '0') {
            $id_ruang = $_POST['id_ruang'];
            $where .= " AND a.id_ruang='$id_ruang' ";
        }
        
        // Search filter
        if (isset($_POST['search']['value']) && $_POST['search']['value'] != '') {
            $keywords = strtolower($_POST['search']['value']);
            $findField = $this->findField();
            $criteria = $this->buildSqlSearchingCriteria($keywords, $findField);
            $where .= ' AND (' . $criteria . ')';
        }
        
        $sql = "SELECT a.*, date_format(j.tanggal,'%d-%m-%Y') tanggal, j.tanggal date2, j.jam_mulai, j.jam_selesai, j.id_jadwal, 
                r.kode_ruang, r.nama_ruang, g.nama_gedung, uk.nama_unit_kerja_lengkap 
                FROM reff_acara a 
                LEFT JOIN reff_ruang r ON a.id_ruang=r.id_ruang
                LEFT JOIN reff_gedung g ON a.id_gedung=g.id_gedung
                LEFT JOIN reff_unit_kerja uk ON a.penyelenggara=uk.kode_unit_kerja
                LEFT JOIN reff_jadwal j ON j.id_acara=a.id_acara 
                $where 
                ORDER BY j.tanggal DESC, j.jam_mulai DESC";
        
        // PAGINATION
        if (isset($_POST['start'])) {
            $start = $_POST['start'];
            $limit = $_POST['length'];
            if($limit == '-1') {
                $limit = 100000;
            }
            $sql .= " LIMIT $start,$limit ";
        }

        $arrayData = $this->dbDataSelectAndReturnAll($sql, $params, true);
        if ($return) {
            return $arrayData;
        }
        
        // Hitung total records dengan WHERE yang sama
        $array = array();
        $sqlCount = "SELECT COUNT(*) FROM reff_acara a 
                     LEFT JOIN reff_ruang r ON a.id_ruang=r.id_ruang
                     LEFT JOIN reff_gedung g ON a.id_gedung=g.id_gedung
                     LEFT JOIN reff_unit_kerja uk ON a.penyelenggara=uk.kode_unit_kerja
                     LEFT JOIN reff_jadwal j ON j.id_acara=a.id_acara " . $where;
        $countData = $this->dbDataGetValue($sqlCount);
        $array['recordsTotal'] = $countData;
        $array['recordsFiltered'] = $countData;
        $array['draw'] = $_POST['draw'];
        $array['data'] = (array)$arrayData;
        echo json_encode($array);
    }

    public function data_list() {
        $params = isset($_GET) ? $_GET : $_POST;
        $start=$params['start'];
        $limit=$params['limit'];
        $ruang=$params['id_ruang'];
        
        $where = "WHERE 1=1";

        if(($ruang == '0') || ($ruang == '')){
            $id_ruang = "";
        }else{
            $id_ruang = " AND a.id_ruang= '$ruang' ";
        }

        $where.= $id_ruang;

        $os = new Os;
        $kode_unit_kerja = $os->getUserKodeUnit();  

        if ($kode_unit_kerja!= NULL){
            $where.=" AND penerima=$kode_unit_kerja ";
        }

        $sql = "SELECT a.*, date_format(j.tanggal,'%d-%m-%Y') tanggal, j.tanggal date2, j.jam_mulai, j.jam_selesai, j.id_jadwal, r.kode_ruang, r.nama_ruang, g.nama_gedung, uk.nama_unit_kerja_lengkap 
        FROM reff_acara a 
        LEFT JOIN reff_ruang r ON a.id_ruang=r.id_ruang
        LEFT JOIN reff_gedung g ON a.id_gedung=g.id_gedung
        LEFT JOIN reff_unit_kerja uk ON a.penyelenggara=uk.kode_unit_kerja
        LEFT JOIN reff_jadwal j ON j.id_acara=a.id_acara 
        $where 
        ORDER BY j.tanggal DESC, j.jam_mulai DESC limit 0,200";
        
        echo $this->dbFwSelectAndReturnAll($sql,$params);
    }

    public function PUBLIC_listPrint($return = false)
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $userId = $this->get_userId();
        
        $os = new Os;
        $kode_unit_kerja = $os->getUserKodeUnit();
        
        $where = ' WHERE 1=1 ';
        
        if ($kode_unit_kerja != NULL){
            $where .= " AND a.penerima=$kode_unit_kerja ";
        }
        
        if (isset($_POST['id_ruang']) && $_POST['id_ruang'] != '' && $_POST['id_ruang'] != '0') {
            $id_ruang = $_POST['id_ruang'];
            $where .= " AND a.id_ruang='$id_ruang' ";
        }
        
        if (isset($_POST['search']['value']) && $_POST['search']['value'] != '') {
            $keywords = strtolower($_POST['search']['value']);
            $findField = $this->findField();
            $criteria = $this->buildSqlSearchingCriteria($keywords, $findField);
            $where .= ' AND (' . $criteria . ')';
        }
        
        $sql = "SELECT a.*, date_format(j.tanggal,'%d-%m-%Y') tanggal, j.tanggal date2, j.jam_mulai, j.jam_selesai, j.id_jadwal, 
                r.kode_ruang, r.nama_ruang, g.nama_gedung, uk.nama_unit_kerja_lengkap 
                FROM reff_acara a 
                LEFT JOIN reff_ruang r ON a.id_ruang=r.id_ruang
                LEFT JOIN reff_gedung g ON a.id_gedung=g.id_gedung
                LEFT JOIN reff_unit_kerja uk ON a.penyelenggara=uk.kode_unit_kerja
                LEFT JOIN reff_jadwal j ON j.id_acara=a.id_acara 
                $where 
                ORDER BY j.tanggal DESC, j.jam_mulai DESC";
        
        echo $this->dbDataSelectAndReturnAll($sql, $params);
    }

    public function PUBLIC_validasi() {
        $params = isset($_GET) ? $_GET : $_POST;

        if(!empty($params)){
            foreach ($params['data'] as $r) {
                $params[$r['name']]=$r['value'];
                if ($r['value']=='') {
                    $params[$r['name']]='';
                }
            }
        }

        $perulangan = $params['perulangan'];
        $acara = $params['nama_acara'];
        $id_ruang = $params['cb-ruang'];
        $id_gedung = $params['cb-gedung'];
        $penyelenggara = $params['cb-instansi'];
        $flag=$params['flag'];

        if($flag=="1"){
            $id_ruang = $params['cb-ruang'];
            $tanggal = $params['tanggal0'];
            $jam1 = date("H:i:s",strtotime($params['jam_mulai0']));
            $jam2 = date("H:i:s",strtotime($params['jam_selesai0']));
            
            $sql_jam = "SELECT * FROM (SELECT j.*, r.*, g.nama_gedung FROM jam j, reff_ruang r INNER JOIN reff_gedung g ON g.id_gedung=r.id_gedung WHERE 1=1 AND r.id_ruang='$id_ruang'
                AND j.jam NOT IN (
                SELECT j.jam FROM jam j, reff_jadwal w 
                INNER JOIN reff_acara a ON a.id_acara=w.id_acara
                INNER JOIN reff_ruang r ON a.id_ruang=r.id_ruang
                WHERE 1=1 AND r.id_ruang='$id_ruang' AND w.tanggal='$tanggal' AND  j.jam >= w.jam_mulai AND j.jam <= w.jam_selesai)) s WHERE s.jam = '$jam1' or s.jam = '$jam2' ";

            $jsn = json_decode($this->dbFwSelectAndReturnAll($sql_jam,false));
            
            if($jsn->total==0 || $jsn->total==1){
                $a=array("success"=>false,"msg"=>"Tanggal dan jam di ruangan tersebut sudah digunakan!!!");
                echo json_encode($a);
                exit();
            }else{
                $a=array("success"=>true,"msg"=>"Tanggal dan jam di ruangan tersebut tersedia");
                echo json_encode($a);
                exit();
            }

        }else{
            $id_ruang = $params['cb-ruang'];
            $tanggal = $params['tanggal0'];
            $jam1 = date("H:i:s",strtotime($params['jam_mulai0']));
            $jam2 = date("H:i:s",strtotime($params['jam_selesai0']));
            
            $sql_jam = "SELECT * FROM (SELECT j.*, r.*, g.nama_gedung FROM jam j, reff_ruang r INNER JOIN reff_gedung g ON g.id_gedung=r.id_gedung WHERE 1=1 AND r.id_ruang='$id_ruang'
                AND j.jam NOT IN (
                SELECT j.jam FROM jam j, reff_jadwal w 
                INNER JOIN reff_acara a ON a.id_acara=w.id_acara
                INNER JOIN reff_ruang r ON a.id_ruang=r.id_ruang
                WHERE 1=1 AND r.id_ruang='$id_ruang' AND w.tanggal='$tanggal' AND  j.jam >= w.jam_mulai AND j.jam <= w.jam_selesai)) s WHERE s.jam = '$jam1' or s.jam = '$jam2' ";

            $jsn = json_decode($this->dbFwSelectAndReturnAll($sql_jam,false));
            
            if($jsn->total==0 || $jsn->total==1){
                $a=array("success"=>false,"msg"=>"Tanggal dan jam di ruangan tersebut sudah digunakan!!!");
                echo json_encode($a);
                exit();
            }else{
                $a=array("success"=>true,"msg"=>"Tanggal dan jam di ruangan tersebut tersedia");
                echo json_encode($a);
                exit();
            }
        }
    }

    public function save_data() {
        $params = isset($_GET) ? $_GET : $_POST;
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);
        $params['username']=$userParams[0]['user_id'];

        if(!empty($params)){
            foreach ($params['data'] as $r) {
                $params[$r['name']]=$r['value'];
                if ($r['value']=='') {
                    $params[$r['name']]='';
                }
            }
        }

        $perulangan = $params['perulangan'];
        $acara = $params['nama_acara'];
        $id_ruang = $params['cb-ruang'];
        $id_gedung = $params['cb-gedung'];
        $penyelenggara = $params['cb-instansi'];
        $flag=$params['flag'];

        $jam_mulai2 = $params['jam_mulai0'];
        $user2 = $params['user'];
        $acara2 = $params['nama_acara'];

        $os = new Os;
        $kode_unit_kerja = $os->getUserKodeUnit();  

        if($flag=="1"){
            $id_ruang = $params['cb-ruang'];
            $tanggal = $params['tanggal0'];
            $jam1 = date("H:i:s",strtotime($params['jam_mulai0']));
            $jam2 = date("H:i:s",strtotime($params['jam_selesai0']));
            
            $sql_jam = "SELECT * FROM (SELECT j.*, r.*, g.nama_gedung FROM jam j, reff_ruang r INNER JOIN reff_gedung g ON g.id_gedung=r.id_gedung WHERE 1=1 AND r.id_ruang='$id_ruang'
                AND j.jam NOT IN (
                SELECT j.jam FROM jam j, reff_jadwal w 
                INNER JOIN reff_acara a ON a.id_acara=w.id_acara
                INNER JOIN reff_ruang r ON a.id_ruang=r.id_ruang
                WHERE 1=1 AND r.id_ruang='$id_ruang' AND w.tanggal='$tanggal' AND  j.jam >= w.jam_mulai AND j.jam <= w.jam_selesai)) s WHERE s.jam = '$jam1' or s.jam = '$jam2' ";

            $jsn = json_decode($this->dbFwSelectAndReturnAll($sql_jam,false));
            
            if($jsn->total==0 || $jsn->total==1){
                $a=array("success"=>false,"msg"=>"Tanggal dan jam di ruangan tersebut sudah digunakan!!!");
                echo json_encode($a);
                exit();

            }else{

                $sql = "INSERT INTO reff_acara(id_acara, id_ruang, id_gedung, nama_acara, penyelenggara, sifat_acara, seksi_penyelengara, user,penerima, user_input, tgl_input)
                VALUES ('','$id_ruang', '$id_gedung', :nama_acara, '$penyelenggara', :sifat_acara, :seksi_penyelengara, :user,'$kode_unit_kerja', :username, NOW())";
                if($this->dbDataExecute($sql,$params)){
                    $a=array("success"=>true,"msg"=>"Data Berhasil Disimpan");
                    echo json_encode($a);
                }
                $acara =  "SELECT max(id_acara) AS id_acara FROM reff_acara WHERE nama_acara='$acara'";
                $jsn = array();
                $jsn = json_decode($this->dbFwSelectAndReturnAll($acara, false));
                $id_acara_jadwal = $jsn->result[0]->id_acara;

                if ($perulangan=='0'){
                    $tanggal = $params['tanggal0'];
                    $jam_mulai = $params['jam_mulai0'];
                    $jam_selesai = $params['jam_selesai0'];
                    $sql2 = $this->dbDataExecute("INSERT INTO reff_jadwal (id_jadwal, id_acara, tanggal, jam_mulai, jam_selesai) VALUES ('','$id_acara_jadwal', '$tanggal', '$jam_mulai', '$jam_selesai') ");
                }else{
                    for ($i=0; $i < $perulangan ; $i++) { 
                        $id_acara = $id_acara_jadwal;
                        $tanggal = $params['tanggal'.$i.''];
                        $jam_mulai = $params['jam_mulai'.$i.''];
                        $jam_selesai = $params['jam_selesai'.$i.''];
                        $value ="('','{$id_acara}','{$tanggal}','{$jam_mulai}','{$jam_selesai}')" ;
                        $sql2 = $this->dbDataExecute("INSERT INTO reff_jadwal (id_jadwal, id_acara, tanggal, jam_mulai, jam_selesai) VALUES $value ");
                    }
                }
                
                $pelaksana = $this->dbDataGetValue("SELECT nama_unit_kerja_lengkap FROM reff_unit_kerja WHERE kode_unit_kerja ='$penyelenggara'");
                $tempat = $this->dbDataGetValue("SELECT nama_ruang FROM reff_ruang WHERE id_ruang ='$id_ruang'");

                $sql_agenda = "INSERT INTO agenda(acara, tanggal, jam_mulai, tempat, pelaksana, menghadiri, keterangan, penerima, user_input, tgl_input)
                        VALUES ('$acara2', '$tanggal', '$jam_mulai2', '$tempat', '$pelaksana', 'nan', '', '$kode_unit_kerja', '$user2', NOW())";
                
                $this->dbDataExecute($sql_agenda, null);
            }

        }elseif($flag=="0"){
            $id_ruang = $params['cb-ruang'];
            $tanggal = $params['tanggal0'];
            $jam1 = date("H:i:s",strtotime($params['jam_mulai0']));
            $jam2 = date("H:i:s",strtotime($params['jam_selesai0']));
            
            $sql_jam = "SELECT * FROM (SELECT j.*, r.*, g.nama_gedung FROM jam j, reff_ruang r INNER JOIN reff_gedung g ON g.id_gedung=r.id_gedung WHERE 1=1 AND r.id_ruang='$id_ruang'
                AND j.jam NOT IN (
                SELECT j.jam FROM jam j, reff_jadwal w 
                INNER JOIN reff_acara a ON a.id_acara=w.id_acara
                INNER JOIN reff_ruang r ON a.id_ruang=r.id_ruang
                WHERE 1=1 AND r.id_ruang='$id_ruang' AND w.tanggal='$tanggal' AND  j.jam >= w.jam_mulai AND j.jam <= w.jam_selesai)) s WHERE s.jam = '$jam1' or s.jam = '$jam2' ";

            $jsn = json_decode($this->dbFwSelectAndReturnAll($sql_jam,false));
            
            if($jsn->total==0 || $jsn->total==1){
                $a=array("success"=>false,"msg"=>"Tanggal dan jam di ruangan tersebut sudah digunakan!!!");
                echo json_encode($a);
                exit();

            }else{
                $sql = "UPDATE reff_acara SET id_ruang='$id_ruang', id_gedung='$id_gedung', nama_acara=:nama_acara, penyelenggara='$penyelenggara', sifat_acara=:sifat_acara, seksi_penyelengara=:seksi_penyelengara, user=:user, user_update=:username, tgl_update=NOW()
                WHERE id_acara=:id_acara";
                $sql3 = $this->dbDataExecute("UPDATE reff_jadwal SET id_acara=:id_acara, tanggal=:tanggal0, jam_mulai=:jam_mulai0, jam_selesai=:jam_selesai0 WHERE id_jadwal=:id_jadwal", $params);
                
                if($this->dbDataExecute($sql,$params)){
                    $a=array("success"=>true,"msg"=>"Data Berhasil Disimpan");
                    echo json_encode($a);
                }
            }
        }        
    }

    public function delete_data(){
        $param = isset($_GET) ? $_GET : $_POST;
        $params=$param['data'];

        $sql = "DELETE from reff_acara WHERE id_acara=:id_acara";        
        $sql2 = "DELETE from reff_undangan WHERE id_acara=:id_acara";   
        $sql3 = "DELETE from reff_jadwal WHERE id_acara=:id_acara";   
        $this->dbDataExecute($sql2,$params);    
        $this->dbDataExecute($sql3,$params);    
        if($this->dbDataExecute($sql,$params)){
            $a=array("success"=>true,"msg"=>"Data Berhasil Dihapus");
            echo json_encode($a);
        }
    }

    public function PUBLIC_ruangList($ret = false) {
        $params = isset($_GET) ? $_GET : $_POST;
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);
        $sql  = "SELECT * FROM reff_ruang WHERE id_gedung=:id_gedung AND status='1'";
        if($ret) {
            return $this->dbDataSelectAndReturnAll($sql,null,true);
        } else {
            echo $this->dbDataSelectAndReturnAll($sql,$params);
        }
    }
    
    public function PUBLIC_ruang2List($ret = false) {
        $params = isset($_GET) ? $_GET : $_POST;
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);

        $os = new Os;
        $kode_unit_kerja = $os->getUserKodeUnit();        
        
        $where='WHERE 1=1 ';
    
        if ($kode_unit_kerja!= NULL){
            $where.=" AND b.kode_unit_kerja='$kode_unit_kerja' ";
        }
        $sql  = "SELECT a.*, b.nama_gedung FROM reff_ruang a 
                    LEFT JOIN reff_gedung b 
                        ON a.id_gedung = b.id_gedung 
                        $where 
                    ORDER BY b.nama_gedung, a.nama_ruang";
        if($ret) {
            return $this->dbDataSelectAndReturnAll($sql,null,true);
        } else {
            echo $this->dbDataSelectAndReturnAll($sql,$params);
        }
    }
    
    public function PUBLIC_gedungList($ret = false) {
        $params = isset($_GET) ? $_GET : $_POST;
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);

        $os = new Os;
        $kode_unit_kerja = $os->getUserKodeUnit();        
        
        $where='WHERE 1=1 ';
        
        if ($kode_unit_kerja!= NULL){
            $where.=" AND kode_unit_kerja='$kode_unit_kerja' ";
        }

        $sql  = "SELECT * FROM reff_gedung $where ORDER BY nama_gedung";
        if($ret) {
            return $this->dbDataSelectAndReturnAll($sql,null,true);
        } else {
            echo $this->dbDataSelectAndReturnAll($sql,$params);
        }
    }
    
    public function PUBLIC_instansiList($ret = false) {
        $params = isset($_GET) ? $_GET : $_POST;
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);
        $sql  = 'SELECT * FROM reff_unit_kerja where level_unit_kerja=1 ORDER BY kode_unit_kerja ASC';
        if($ret) {
            return $this->dbDataSelectAndReturnAll($sql,null,true);
        } else {
            echo $this->dbDataSelectAndReturnAll($sql,$params);
        }
    }

    public function undangan_list() {
        $param = isset($_GET) ? $_GET : $_POST;
        $params=$param['data'];
        
        $sql = 'SELECT * 
        FROM reff_undangan u 
        LEFT JOIN reff_acara a ON u.id_acara=a.id_acara 
        WHERE a.id_acara=:id_acara ORDER BY u.id_undangan DESC';
        echo $this->dbFwSelectAndReturnAll($sql, $params);
    }

    public function undangan_del(){
        $param = isset($_GET) ? $_GET : $_POST;
        $params=$param['data'];
        
        $sql = 'delete from reff_undangan where id_undangan=:id_undangan';
        if($this->dbDataExecute($sql,$params)){
            $a=array("success"=>true,"msg"=>"Data Berhasil Dihapus");
            echo json_encode($a);
        }
    }

    public function undangan_edit() {
        $params = isset($_GET) ? $_GET : $_POST;
        $flag=$params['flag'];

        if($flag=='0') {
            $sql = "UPDATE reff_undangan SET id_acara=:id_acara, nama=:nama, jabatan=:jabatan, keterangan=:keterangan
            WHERE id_undangan=:id_undangan";
            if($this->dbDataExecute($sql,$params)){
                $a=array("success"=>true,"msg"=>"Data Berhasil Disimpan");
                echo json_encode($a);
            }

        } else if ($flag=='1'){
            if($params['id_acara']=='0'){
                echo "Gaggal input peserta - Anda belum memilih acara!";
            }else{
                $sql = "INSERT INTO reff_undangan (id_undangan, id_acara, nama, jabatan, keterangan) VALUES ('', :id_acara, :nama, :jabatan, :keterangan)";

                if($this->dbDataExecute($sql,$params)){
                    $a=array("success"=>true,"msg"=>"Data Berhasil Disimpan");
                    echo json_encode($a);
                }
            }
        }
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
        $data['judul'] = "Acara";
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
        $mpdf->SetTitle('Acara');
        $mpdf->SetSubject('Export Acara ke PDF');
        
        $mpdf->WriteHTML($html);
        
        // Generate filename - ambil kata terakhir dari module name
        $moduleParts = explode(' ', 'Acara');
        $filename = end($moduleParts) . '.pdf';
        
        // Output PDF - 'D' untuk download
        $mpdf->Output($filename, 'D');
    }

}