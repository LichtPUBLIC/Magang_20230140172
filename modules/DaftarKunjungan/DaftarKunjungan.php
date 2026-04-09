<?php

class DaftarKunjungan extends Database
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
            "k.id_tamu",
            "k.kepentingan",
            "k.Catatan",
            "k.tgl_input",
            "t.nama"
        ];
        return $findField;
    }

    private function buildSqlSearchingCriteria($keywords, $findField)
    {
        $arrayKata = explode(' ', $keywords);
        foreach ($arrayKata as $hasil) {
            foreach ($findField as $fieldName) {
                $criteria[] = "LOWER($fieldName) like '%$hasil%'";
            }
            $queryCriteria[] = implode(" OR ", $criteria);
        }
        $resultCriteria = implode(" OR ", $queryCriteria);
        return $resultCriteria;
    }


    public function PUBLIC_list($return = false)
    {
        $params = isset($_GET) ? $_GET : $_POST;
        // print_r($params);
        // exit;

        $userId = $this->get_userId();
        $sql = 'SELECT k.*, t.nama, date(k.tgl_input) tanggal FROM kunjungan k left join tamu t on k.id_tamu = t.id ';
        $where = ' where 1=1 ';
        if (isset($_POST['search']['value']) && $_POST['search']['value'] != '') {
            $keywords = strtolower($_POST['search']['value']);
            $findField = $this->findField();
            $criteria = $this->buildSqlSearchingCriteria($keywords, $findField);
            // $where .= $where . ' and ' . $criteria;
            $where = " where " . $criteria;
            // $sql .= $krit;
        }
        // echo $sql;
        // exit;

        if ((isset($_POST['startDate']) && $_POST['startDate'] != '') && (isset($_POST['endDate']) && $_POST['endDate'] != '')) {
            $startDate = $_POST['startDate'];
            $endDate = $_POST['endDate'];
            $where .= " and " . "DATE(k.tgl_input) BETWEEN '$startDate' AND '$endDate'";
        }

        $sql .=  $where;
        // echo $sql;
        // exit;

        // if(isset($_POST[]))
        $sql .= ' order by k.id desc ';
        if (isset($_POST['start'])) {
            $start = $_POST['start'];
            $limit = $_POST['length'];
            if ($limit == '-1') {
                $limit = 100000;
            }
            $sql .= " limit $start,$limit ";
        }
        // echo $sql;
        // exit;
        $arrayData = $this->dbDataSelectAndReturnAll($sql, $params, true);
        if ($return) {
            return $arrayData;
        }
        $array = array();
        $sqlCount = "SELECT count(*) FROM kunjungan k left join tamu t on k.id_tamu = t.id " . $where;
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
        $sql = 'SELECT * FROM kunjungan';
        if (isset($_POST['search']['value']) && $_POST['search']['value'] != '') {
            $keywords = strtolower($_POST['search']['value']);
            $findField = $this->findField();
            $criteria = $this->buildSqlSearchingCriteria($keywords, $findField);
            $sql .= " where " . $criteria;
        }
        if (isset($_POST['start'])) {
            $start = $_POST['start'];
            $limit = $_POST['length'];
            if ($limit == '-1') {
                $limit = 100000;
            }
            $sql .= " limit $start,$limit ";
        }
        echo $this->dbDataSelectAndReturnAll($sql, $params);
    }

    public function PUBLIC_add()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        date_default_timezone_set('Asia/Jakarta');
        if (!isset($params['data']['tgl_input']) || empty($params['data']['tgl_input'])) {
             $params['data']['tgl_input'] = date('Y-m-d H:i:s');
        } else {
             $params['data']['tgl_input'] = $params['data']['tgl_input'] . ' ' . date('H:i:s');
        }
        $sql = "insert into kunjungan (id_tamu,kepentingan,Catatan,tgl_input) VALUES 
                                          (:id_tamu,:kepentingan,:Catatan,:tgl_input)";
        echo $this->dbDataExecute($sql, $params['data']);
    }

    public function PUBLIC_update()
    {
        $params = $_REQUEST;
        date_default_timezone_set('Asia/Jakarta');
        if (!isset($params['data']['tgl_input']) || empty($params['data']['tgl_input'])) {
             $params['data']['tgl_input'] = date('Y-m-d H:i:s');
        } else {
             $params['data']['tgl_input'] = $params['data']['tgl_input'] . ' ' . date('H:i:s');
        }
        $sql = "update kunjungan set id_tamu=:id_tamu,kepentingan=:kepentingan,Catatan=:Catatan,tgl_input=:tgl_input
                 WHERE id=:id";
        echo $this->dbDataExecute($sql, $params['data']);
    }

    public function PUBLIC_delete()
    {
        $params = $_REQUEST;
        if (!isset($params['data'])) {
            echo json_encode(['success' => false, 'message' => 'Data tidak ditemukan']);
            return;
        }
        $sql = "delete from kunjungan WHERE id=:id";
        echo $this->dbDataExecute($sql, $params['data']);
    }

    public function PUBLIC_pdf()
    {
        $data['value'] = $this->PUBLIC_list(true);
        $i = 0;
        $data['judul'] = "Export data pdf";

        /**
         * Untuk memanggil fungsi create html2pdf, ada 3 parameter yang dikirimkan yaitu :
         *  - module name
         *  - data
         *  - template html
         *
         * @contributor arkan
         * */
        $pdf = $this->createHtml2Pdf(null, $data, 'tpl_pdf.html');
        // set document information
        $pdf->SetCreator(PDF_CREATOR);
        $pdf->SetAuthor('Arkan Herawan');
        $pdf->SetTitle('Contoh export pdf');
        $pdf->SetSubject('export pdf dengan digital signature');
        $pdf->SetKeywords('TCPDF, PDF, example, test, guide');

        // remove default header/footer
        $pdf->setPrintHeader(false);
        $pdf->setPrintFooter(false);

        // set default monospaced font
        $pdf->SetDefaultMonospacedFont(PDF_FONT_MONOSPACED);

        // set margins
        $pdf->SetMargins(PDF_MARGIN_LEFT, PDF_MARGIN_RIGHT, PDF_MARGIN_TOP);
        $pdf->SetHeaderMargin(PDF_MARGIN_HEADER);
        $pdf->SetFooterMargin(PDF_MARGIN_FOOTER);

        // set auto page breaks
        $pdf->SetAutoPageBreak(TRUE, PDF_MARGIN_BOTTOM);

        // add a page
        $pdf->AddPage();

        // print a some of text
        $pdf->writeHTML($pdf->content, true, 0, true, 0);

        //Close and output PDF document
        $pdf->Output('export_pdf_file.pdf', 'D');
    }


    /*public function PUBLIC_pdf()
    {
        $data['value'] = $this->PUBLIC_list(true);
        $i=0;
        $data['judul'] = "Export data pdf";
        $pdf = $this->createHtml2Pdf();
        $pdf->setPageSize(210, 330, 'P'); // width, height, orientation = [P]ortrait [L]anscape
        $pdf->setMargins(7, 7, 10, 15); // left, right, top, bottom (milimeter)
        $pdf->mpdf->defaultfooterline = 0;
        $pdf->addHtmlFile('tpl_pdf.html', $data);
        $pdf->savePdf("Data-pdf.pdf");
    }*/
}
