<?php

class CatatanTransaksi extends Database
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
            "nama_transaksi","jumlah_transaksi","harga_transaksi","user_input","tanggal_input","user_update","tanggal_update"];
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
        $userId = $this->get_userId();
        $sql = 'SELECT * FROM catatan_transaksi';
        $where = ' where 1=1 ';
        if (isset($_POST['search']['value']) && $_POST['search']['value'] != '') {
            $keywords = strtolower($_POST['search']['value']);
            $findField = $this->findField();
            $criteria = $this->buildSqlSearchingCriteria($keywords, $findField);
            $where .= ' AND (' . $criteria . ')';

        }
        if ((isset($_POST['startDate']) && $_POST['startDate'] != '') && (isset($_POST['endDate']) && $_POST['endDate'] != '')) {
            $startDate = $_POST['startDate'];
            $endDate = $_POST['endDate'];
            $where .= " and " . "DATE(tanggal_input) BETWEEN '$startDate' AND '$endDate'";
        }

        // Gabungkan WHERE ke SQL
        $sql .= $where;

        // ORDER BY
        $sql .= ' ORDER BY id DESC ';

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
        $array = array();
        $sqlCount = "SELECT count(*) FROM catatan_transaksi " . $where;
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
        $sql = 'SELECT * FROM catatan_transaksi';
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
        
        // jika tanggal_update adalah '-' atau kosong, jadikan NULL
        if (isset($params['data']['tanggal_update']) && ($params['data']['tanggal_update'] == '-' || $params['data']['tanggal_update'] == '')) {
            $params['data']['tanggal_update'] = null;
        }
        
        // Lakukan hal yang sama untuk user_update jika perlu
        if (isset($params['data']['user_update']) && $params['data']['user_update'] == '-') {
            $params['data']['user_update'] = null;
        }

        // Ambil data yang dikirim
        $data = $params['data'];
        unset($data['tanggal_input']);
        unset($data['tanggal_update']);
        unset($data['user_update']);
        $sql = "insert into catatan_transaksi (nama_transaksi, jumlah_transaksi, harga_transaksi, user_input,tanggal_input) 
                VALUES (:nama_transaksi, :jumlah_transaksi, :harga_transaksi, :user_input, NOW())";
        echo $this->dbDataExecute($sql, $params['data']);
    }

    public function PUBLIC_update()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $data = $params['data'];
        // Set `user_update` dengan userId saat ini hanya jika tidak disertakan oleh klien
        if (!isset($data['user_update']) || $data['user_update'] === '' || $data['user_update'] === '-') {
            $data['user_update'] = $this->get_userId();
        }
        unset($data['tanggal_update']);
        
        $sql = "UPDATE catatan_transaksi SET 
                    nama_transaksi = :nama_transaksi,
                    jumlah_transaksi = :jumlah_transaksi,
                    harga_transaksi = :harga_transaksi,
                    user_update = :user_update,
                    tanggal_update = NOW() 
                WHERE id = :id";

        echo $this->dbDataExecute($sql, $data);
    }

    public function PUBLIC_delete()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $sql = "delete from catatan_transaksi WHERE id=:id";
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
