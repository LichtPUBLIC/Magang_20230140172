<?php

class DaftarPengguna extends Database {

    function __construct() {
        parent::__construct();
    }

    public function data_list_() {
        $params = isset($_GET) ? $_GET : $_POST;
         // print_r($params);exit();
        $instansi='';
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);
        $params['user']=$userParams[0]['user_id'];
        $start=$params['start'];
        $limit=$params['limit'];
        // print_r($params);exit();
        $where='WHERE ';
        if($instansi==''){
            $where .= '1=1';
        }else{
            $instansi= $params['instansi'];
            $where .= " a.id_unit_kerja=$instansi";
        }
        $sql = "SELECT reff.user_id,reff.nama,reff.email,reff.username,b.unit_kerja, b.caption_kepala_unit_kerja, c.group_id FROM users reff
                    LEFT JOIN user_has_unit a
                    ON reff.`user_id`=a.`user_id`
                    LEFT JOIN group_has_users c 
                    ON reff.user_id=c.user_id
                    LEFT JOIN reff_unit_kerja b
                    ON a.`id_unit_kerja`=b.`id_unit_kerja` $where";
                    
        echo $this->dbFwSelectPaging($sql,$params,$start,$limit);
    }

    public function data_list(){
        $sql ="SELECT na.*,b.group_id FROM users na, group_has_users b where na.user_id=b.user_id
                ";

        echo $this->dbFwSelectAndReturnAll($sql);

    }

    public function save_data() {
        $params = isset($_GET) ? $_GET : $_POST;
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);
        $params['user']=$userParams[0]['user_id'];
        // $params=$param['data'];
        // print_r($params);exit();

        $flag=$params['flag'];
        if($flag=="ins_data"){
            $sql = "INSERT INTO reff_no_terpakai(id,nomor_surat,perihal,status,pembuat)
            VALUES ('',:nomor,:perihal,0,:user)";
            // print_r($params);exit();
            //echo $this->dbFwSelectAndReturnAll($sql,$params);
            //echo $this->debugSql($sql,$params);exit();
            if($this->dbDataExecute($sql,$params)){
                $a=array("success"=>true,"msg"=>"Data Berhasil Disimpan");
                echo json_encode($a);
            }
        }elseif($flag=="upd_data"){
            $sql = "UPDATE reff_no_terpakai SET nomor_surat=:nomor_surat, perihal=:perihal
            WHERE id=:id";
           // echo $this->debugSql($sql,$params);exit();
            echo $this->dbFwExecute($sql,$params);
        }          
        
    }

    public function delete_data(){
        $param = isset($_GET) ? $_GET : $_POST;

        $params=$param['data'];
        print_r($params);exit();

        $flag=$params['flag'];
       if($flag=="del_data"){
            $sql = "DELETE from reff_no_terpakai WHERE id=:id";        
            if($this->dbFwExecute($sql,$params)){
                $a=array("success"=>true,"msg"=>"Data Berhasil Dihapus");
                echo json_encode($a);
            }
        }
    }
    public function PUBLIC_deletedata(){
        $param = isset($_GET) ? $_GET : $_POST;

        $params=$param['instansi'];
        // print_r($params);exit();

        // $flag=$params['flag'];
       
            $sql_group = "DELETE from group_has_users WHERE user_id=:user_id";
            $this->dbFwExecute($sql_group,$params);
            
            $sql = "DELETE from users WHERE user_id=:user_id";        
            if($this->dbFwExecute($sql,$params)){
                $a=array("success"=>true,"msg"=>"Data Berhasil Dihapus");
                echo json_encode($a);
            }else{
                $a=array("success"=>false,"msg"=>"Data Gagal Dihapus");
                echo json_encode($a);
            }
       
    }
     public function PUBLIC_noList($ret = false) {
        $params = isset($_GET) ? $_GET : $_POST;
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);
        $sql  = "SELECT * FROM reff_no_surat";
        if($ret) {
            return $this->dbFwSelectAndReturnAll($sql,null,true);
        } else {
            echo $this->dbFwSelectAndReturnAll($sql);
        }
    }

    public function PUBLIC_listPrint($return = false)
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $sql = "SELECT na.username, na.nama, na.email, IFNULL(b.group_id, '') as group_id 
                FROM users na 
                LEFT JOIN group_has_users b ON na.user_id = b.user_id
                ORDER BY na.user_id DESC";
        
        $data = $this->dbFwSelectAndReturnAll($sql, $params, true);
        
        if ($return) {
            return $data;
        } else {
            echo $this->dbFwSelectAndReturnAll($sql, $params);
        }
    }

    public function PUBLIC_pdf()
    {
        $dataList = $this->PUBLIC_listPrint(true);
        date_default_timezone_set('Asia/Jakarta');
        // Tambahkan nomor urut
        $no = 1;
        foreach ($dataList as $row) {
            $row->no = $no++;
        }
        
        $data['value'] = $dataList;
        $data['judul'] = "Daftar Pengguna";
        $data['tanggal'] = date('d-m-Y H:i:s');

        // Load Mustache template (path ke root project)
        $rootPath = dirname(dirname(dirname(__FILE__)));
        require_once($rootPath . '/lib/Mustache/Autoloader.php');
        Mustache_Autoloader::register();
        
        $tplPath = dirname(__FILE__) . '/template/tpl_pdf.html';
        $content = file_get_contents($tplPath);
        
        $mus = new Mustache_Engine;
        $html = $mus->render($content, $data);

        // Gunakan mPDF (kompatibel dengan PHP 8)
        require_once $rootPath . '/vendor/autoload.php';
        
        $mpdf = new \Mpdf\Mpdf([
            'mode' => 'utf-8',
            'format' => 'A4',
            'orientation' => 'P'
        ]);
        
        $mpdf->SetCreator('System Admin');
        $mpdf->SetAuthor('System Admin');
        $mpdf->SetTitle('Daftar Pengguna');
        $mpdf->SetSubject('Export Daftar Pengguna ke PDF');
        
        $mpdf->WriteHTML($html);
        
        // Generate filename dengan timestamp
        $filename = 'daftar_pengguna_' . date('Ymd_His') . '.pdf';
        
        // Output PDF - 'D' untuk download
        $mpdf->Output($filename, 'D');
    }

    public function PUBLIC_excel()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $data = $this->PUBLIC_listPrint(true);
        
        // Buat workbook baru menggunakan PhpSpreadsheet
        $rootPath = dirname(dirname(dirname(__FILE__)));
        require_once $rootPath . '/vendor/autoload.php';
        
        $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // Set judul
        $sheet->setCellValue('A1', 'DAFTAR PENGGUNA');
        $sheet->mergeCells('A1:D1');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(14);
        $sheet->getStyle('A1')->getAlignment()->setHorizontal(\PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER);
        
        // Set header kolom
        $sheet->setCellValue('A3', 'No');
        $sheet->setCellValue('B3', 'Username');
        $sheet->setCellValue('C3', 'Nama');
        $sheet->setCellValue('D3', 'Email');
        $sheet->setCellValue('E3', 'Group ID');
        
        // Style header
        $headerStyle = [
            'font' => ['bold' => true],
            'fill' => [
                'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                'startColor' => ['rgb' => 'CCCCCC']
            ],
            'borders' => [
                'allBorders' => [
                    'borderStyle' => \PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN
                ]
            ]
        ];
        $sheet->getStyle('A3:E3')->applyFromArray($headerStyle);
        
        // Isi data
        $row = 4;
        $no = 1;
        foreach ($data as $item) {
            $sheet->setCellValue('A' . $row, $no);
            $sheet->setCellValue('B' . $row, $item->username);
            $sheet->setCellValue('C' . $row, $item->nama);
            $sheet->setCellValue('D' . $row, $item->email);
            $sheet->setCellValue('E' . $row, $item->group_id);
            
            // Border untuk setiap baris
            $sheet->getStyle('A' . $row . ':E' . $row)->getBorders()->getAllBorders()
                ->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);
            
            $row++;
            $no++;
        }
        
        // Auto size kolom
        foreach(range('A','E') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }
        
        // Generate filename
        $filename = 'daftar_pengguna_' . date('Ymd_His') . '.xlsx';
        
        // Stream langsung ke output agar browser otomatis download
        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment;filename="' . $filename . '"');
        header('Cache-Control: max-age=0');
        header('Pragma: public');

        $writer = new \PhpOffice\PhpSpreadsheet\Writer\Xlsx($spreadsheet);
        $writer->save('php://output');
        exit;
    }

}
