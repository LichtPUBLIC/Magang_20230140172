<?php
date_default_timezone_set('Asia/Jakarta');
define('DB_NAME', 'fwsmartnew');

class CrudGenerator extends Database
{

    function __construct()
    {
        parent::__construct();
    }

    public function PUBLIC_getModul()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $sql = "SELECT * FROM modules ";
        echo $this->dbDataSelectAndReturnAll($sql);
    }

    public function PUBLIC_getTable()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $sql = "SELECT table_name FROM information_schema.tables WHERE table_schema='" . DB_DATA_NAME . "'";
        echo $this->dbDataSelectAndReturnAll($sql);
    }

    /*get detail modul*/
    private function get_module_info($modul)
    {
        $sql = "select * from modules WHERE module_id='$modul'";
        return $this->dbDataSelectAndReturnAll($sql, null, true);
    }

    /*get table field*/
    private function get_table_field($tabel)
    {
        $sql = "SELECT `COLUMN_NAME`, `EXTRA` 
                    FROM `INFORMATION_SCHEMA`.`COLUMNS` 
                    WHERE `TABLE_SCHEMA`='" . DB_DATA_NAME . "' 
                        AND `TABLE_NAME`='$tabel'
                    ORDER BY `ORDINAL_POSITION` ASC;";
        return $this->dbDataSelectAndReturnAll($sql, null, true);
    }

    /*
     *
     * stdClass Object
(
    [module_id] => tes-generate
    [module] => TesGenerate
    [name] => Tes Hasil Generate Modul
    [description] => Percobaan generate modul
    [menu] => 026;Percobaan/
    [iconcls] => angle-double-right
    [icon] => thumbs-o-up
    [active] => 1
    [onmenu] => 1
    [onview] => tabpanel
)

    Array
(
    [0] => stdClass Object
        (
            [COLUMN_NAME] => id
        )

    [1] => stdClass Object
        (
            [COLUMN_NAME] => nama
        )

    [2] => stdClass Object
        (
            [COLUMN_NAME] => alamat
        )

    [3] => stdClass Object
        (
            [COLUMN_NAME] => jenis_kelamin
        )

)

*/
    /*proses generate html*/
    private function generate_html($modulInfo, $tableField)
    {
        $html = file_get_contents('modules/CrudGenerator/template/template.html');
        $html = str_replace('<!--judul-module-->', $modulInfo->name, $html);
        $th = '';
        $formInput = '';
        $i = 0;
        foreach ($tableField as $tabel) {
            // Skip kolom AUTO_INCREMENT
            if (isset($tabel->EXTRA) && strpos($tabel->EXTRA, 'auto_increment') !== false) {
                continue;
            }
            
            $COLUMN_NAME_CAMEL = str_replace('_', '', ucwords($tabel->COLUMN_NAME, '_'));
            preg_match_all('/((?:^|[A-Z])[a-z]+)/',$COLUMN_NAME_CAMEL,$matches);
            $COLUMN_NAME_MODIFIED = implode(" ",$matches[0]);
            
            // Deteksi tipe input berdasarkan nama kolom
            // Default ke 'text'. Hanya set ke 'date' bila nama kolom
            // mengandung token 'tanggal', 'tgl' atau 'date' (awal/akhiran atau diapit underscore)
            $inputType = 'text';
            $lowerColumnName = strtolower($tabel->COLUMN_NAME);
            if (preg_match('/(^|_)(tanggal|tgl|date)($|_)/', $lowerColumnName)) {
                $inputType = 'date';
            }

            // print_r($COLUMN_NAME_MODIFIED);die;
            $th .= "<th data-class=\"expand\">" . $COLUMN_NAME_MODIFIED . "</th>";
            $formInput .= '<div class="form-group nopadding">
                        <label class="col-sm-2" style="margin-top: 6px;"><strong>' . $COLUMN_NAME_MODIFIED . '</strong></label>
                        <div class="col-md-10">
                            <input type="' . $inputType . '" class="form-control" name="' . $tabel->COLUMN_NAME . '">
                        </div>
                    </div>';
            $i++;
        }
        $html = str_replace('<!--th-tabel-->', $th, $html);
        $html = str_replace('<!--form-input-field-->', $formInput, $html);
        if (!file_exists('modules/' . $modulInfo->module)) {
            mkdir('modules/' . $modulInfo->module . '/');
        }
        file_put_contents('modules/' . $modulInfo->module . '/' . $modulInfo->module . '.html', $html);
    }

    /*proses generate js*/
    private function generate_js($modulInfo, $tableField)
    {
        $js = file_get_contents('modules/CrudGenerator/template/template.js');
        $js = str_replace('SampleModule', $modulInfo->module, $js);
        $judulSpasi = preg_replace('/(?<!^)([A-Z])/', ' $1', $modulInfo->module);
        $js = str_replace(
            'dataRow.judul = "' . $modulInfo->module . '"', 
            'dataRow.judul = "' . $judulSpasi . '"', 
            $js
        );
        $collumn = '';
        $perulanganTabelPrint = "data2[i]={};";
        $validatorRules = "";
        $validatorMessages = "";
        $konversiDatetime = "";
        $i = 0;
        $firstNonAutoIncrement = true;
        $primaryKeyForJS = '';
        
        foreach ($tableField as $tabel) {
            // Simpan primary key (kolom pertama) untuk referensi
            if ($i == 0) {
                $primaryKeyForJS = $tabel->COLUMN_NAME;
            }
            
            // Skip kolom AUTO_INCREMENT
            if (isset($tabel->EXTRA) && strpos($tabel->EXTRA, 'auto_increment') !== false) {
                $i++;
                continue;
            }
            
            $COLUMN_NAME_CAMEL = str_replace('_', '', ucwords($tabel->COLUMN_NAME, '_'));
            preg_match_all('/((?:^|[A-Z])[a-z]+)/',$COLUMN_NAME_CAMEL,$matches);
            $COLUMN_NAME_MODIFIED = implode(" ",$matches[0]);
            
            // Deteksi field datetime/date untuk konversi
            $lowerColumnName = strtolower($tabel->COLUMN_NAME);
            if (preg_match('/(^|_)(tanggal|tgl|date)($|_)/', $lowerColumnName)) {
                $konversiDatetime .= "if (dataRow." . $tabel->COLUMN_NAME . " && dataRow." . $tabel->COLUMN_NAME . ".length > 10) { dataRow." . $tabel->COLUMN_NAME . " = dataRow." . $tabel->COLUMN_NAME . ".substring(0, 10); }\n                ";
            }

            $collumn .= '{"data": "' . $tabel->COLUMN_NAME . '"},';
            $perulanganTabelPrint .= "data2[i].".$tabel->COLUMN_NAME." = nama=resp.result[i].".$tabel->COLUMN_NAME.";";
            $validatorRules .= $tabel->COLUMN_NAME.": 'required',";
            $validatorMessages .= $tabel->COLUMN_NAME.": 'Silahkan Isi Data $COLUMN_NAME_MODIFIED',";
            $i++;
        }

        $js = str_replace('/*<!--datatable-collumn-->*/', $collumn, $js);
        $js = str_replace('/*perulangan-tabel-print*/', $perulanganTabelPrint, $js);
        $js = str_replace('/*konversi-datetime-to-date*/', $konversiDatetime, $js);
        $js = str_replace('/*validator-rules*/', $validatorRules, $js);
        $js = str_replace('/*validator-messages*/', $validatorMessages, $js);
        if (!file_exists('modules/' . $modulInfo->module)) {
            mkdir('modules/' . $modulInfo->module . '/');
        }
        file_put_contents('modules/' . $modulInfo->module . '/' . $modulInfo->module . '.js', $js);
    }

    /*proses generate php*/
    private function generate_php($modulInfo, $tableField, $namaTabel)
    {
        $php = file_get_contents('modules/CrudGenerator/template/template.php');
        $php = str_replace('namamodulclass', $modulInfo->module, $php);
        $php = str_replace('SampleModule', $modulInfo->module, $php);

        $judulSpasi = preg_replace('/(?<!^)([A-Z])/', ' $1', $modulInfo->module);
        $php = str_replace(
            '$data[\'judul\'] = "' . $modulInfo->module . '"', 
            '$data[\'judul\'] = "' . $judulSpasi . '"', 
            $php
        );
        $php = str_replace(
            '$mpdf->SetTitle(\'' . $modulInfo->module . '\')', 
            '$mpdf->SetTitle(\'' . $judulSpasi . '\')', 
            $php
        );

        $fieldArr = array();
        $addField = array();
        $addFieldValue = array();
        $setUpdate = array();
        $where = '';
        $processParams = "";
        $theadPdf = "";
        $tdataPdf = "";
        $i = 0;
        $primaryKey = '';
        
        foreach ($tableField as $tabel) {
            // Simpan kolom pertama (biasanya primary key) untuk WHERE clause
            if ($i == 0) {
                $primaryKey = $tabel->COLUMN_NAME;
                $where = $tabel->COLUMN_NAME . '=' . ':' . $tabel->COLUMN_NAME;
            }
            
            // Skip kolom AUTO_INCREMENT dari field yang diinput
            if (isset($tabel->EXTRA) && strpos($tabel->EXTRA, 'auto_increment') !== false) {
                $i++;
                continue;
            }
            
            // Format nama kolom untuk PDF header
            $COLUMN_NAME_CAMEL = str_replace('_', '', ucwords($tabel->COLUMN_NAME, '_'));
            preg_match_all('/((?:^|[A-Z])[a-z]+)/',$COLUMN_NAME_CAMEL,$matches);
            $COLUMN_NAME_MODIFIED = implode(" ",$matches[0]);
            
            // Generate proses penambahan waktu untuk field tanggal
            $lowerColumnName = strtolower($tabel->COLUMN_NAME);
            if (preg_match('/(^|_)(tanggal|tgl|date)($|_)/', $lowerColumnName)) {
                $processParams .= "if(isset(\$params['data']['" . $tabel->COLUMN_NAME . "']) && strlen(\$params['data']['" . $tabel->COLUMN_NAME . "']) == 10) { \$dt = new DateTime('now', new DateTimeZone('Asia/Jakarta')); \$params['data']['" . $tabel->COLUMN_NAME . "'] .= ' ' . \$dt->format('H:i:s'); }\n        ";
            }
            
            $fieldArr[]= '"' . $tabel->COLUMN_NAME . '"';
            $addField[] = $tabel->COLUMN_NAME;
            $addFieldValue[] = ':' . $tabel->COLUMN_NAME;
            $setUpdate[] = $tabel->COLUMN_NAME . '=' . ':' . $tabel->COLUMN_NAME;
            $theadPdf .= "<th>" . $COLUMN_NAME_MODIFIED . "</th>";
            $tdataPdf .= "\$html .= '<td>' . htmlspecialchars(\$row->" . $tabel->COLUMN_NAME . ") . '</td>';\n            ";
            $i++;
        }
        $php = str_replace('/*array-field*/', implode(',', $fieldArr), $php);
        $php = str_replace('namatabel', $namaTabel, $php);
        $php = str_replace('tablefield', implode(',', $addField), $php);
        $php = str_replace('addFieldValue', implode(',', $addFieldValue), $php);
        $php = str_replace('setUpdate', implode(',', $setUpdate), $php);
        $php = str_replace('whereKondisi', $where, $php);
        $php = str_replace('/*process-params*/', $processParams, $php);
        $php = str_replace('<!--thead-tabel-->', $theadPdf, $php);
        $php = str_replace('/*untuk-nomor*/', $primaryKey, $php);
        if (!file_exists('modules/' . $modulInfo->module)) {
            mkdir('modules/' . $modulInfo->module . '/');
        }
        file_put_contents('modules/' . $modulInfo->module . '/' . $modulInfo->module . '.php', $php);
    }

    /*proses generate template print*/
    private function generate_tpl_print($modulInfo, $tableField, $namaTabel)
    {
        $tpl = file_get_contents('modules/CrudGenerator/template/tpl-print.html');
        $thead = "";
        $record = "";
        foreach ($tableField as $tabel) {
            // Skip kolom AUTO_INCREMENT
            if (isset($tabel->EXTRA) && strpos($tabel->EXTRA, 'auto_increment') !== false) {
                continue;
            }
            
            // Format nama kolom untuk ditampilkan
            $COLUMN_NAME_CAMEL = str_replace('_', '', ucwords($tabel->COLUMN_NAME, '_'));
            preg_match_all('/((?:^|[A-Z])[a-z]+)/',$COLUMN_NAME_CAMEL,$matches);
            $COLUMN_NAME_MODIFIED = implode(" ",$matches[0]);
            
            $thead .="<th>".$COLUMN_NAME_MODIFIED."</th>";
            $record .= "<td>{{".$tabel->COLUMN_NAME."}}</td>";
        }
        $tpl = str_replace('<!--thead-tabel-->', $thead, $tpl);
        $tpl = str_replace('<!--mustache-record-->', $record, $tpl);

        if (!file_exists('modules/' . $modulInfo->module."/template")) {
            mkdir('modules/' . $modulInfo->module . '/template');
        }
        file_put_contents('modules/' . $modulInfo->module . '/template/tpl_pdf.html', $tpl);
    }

    /**
     * Cek apakah folder modul sudah ada
     */
    public function PUBLIC_checkModuleExists()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $moduleInfo = $this->get_module_info($params['data']['modul']);
        
        if (empty($moduleInfo)) {
            echo json_encode(['success' => false, 'message' => 'Modul tidak ditemukan']);
            return;
        }
        
        $modulePath = 'modules/' . $moduleInfo[0]->module;
        $exists = file_exists($modulePath);
        
        echo json_encode([
            'success' => true,
            'exists' => $exists,
            'moduleName' => $moduleInfo[0]->module,
            'modulePath' => $modulePath
        ]);
    }

    /**
     * Backup folder yang sudah ada sebelum ditimpa
     */
    private function backupExistingModule($moduleName)
    {
        $modulePath = 'modules/' . $moduleName;
        
        if (!file_exists($modulePath)) {
            return ['success' => true, 'message' => 'Tidak ada backup diperlukan'];
        }
        
        // Buat folder backup jika belum ada
        $backupBaseDir = 'modules/_backup_crud_generator';
        if (!file_exists($backupBaseDir)) {
            mkdir($backupBaseDir, 0755, true);
        }
        
        // Nama folder backup dengan timestamp
        $timestamp = date('Y-m-d_His');
        $backupPath = $backupBaseDir . '/' . $moduleName . '_backup_' . $timestamp;
        
        // Copy folder ke backup
        $this->recursiveCopy($modulePath, $backupPath);
        
        // Catat ke log backup
        $this->logBackup($moduleName, $backupPath);
        
        return [
            'success' => true,
            'message' => 'Backup berhasil dibuat',
            'backupPath' => $backupPath,
            'timestamp' => $timestamp
        ];
    }

    /**
     * Recursive copy directory
     */
    private function recursiveCopy($src, $dst)
    {
        $dir = opendir($src);
        if (!file_exists($dst)) {
            mkdir($dst, 0755, true);
        }
        
        while (false !== ($file = readdir($dir))) {
            if (($file != '.') && ($file != '..')) {
                if (is_dir($src . '/' . $file)) {
                    $this->recursiveCopy($src . '/' . $file, $dst . '/' . $file);
                } else {
                    copy($src . '/' . $file, $dst . '/' . $file);
                }
            }
        }
        closedir($dir);
    }

    /**
     * Log aktivitas backup ke file TXT
     */
    private function logBackup($moduleName, $backupPath)
    {
        $logFile = 'modules/_backup_crud_generator/backup_log.txt';
        $timestamp = date('Y-m-d H:i:s');
        $logEntry = "[$timestamp] Modul '$moduleName' di-backup ke: $backupPath\n";
        
        file_put_contents($logFile, $logEntry, FILE_APPEND);
    }

    /**
     * Generate modul dengan opsi backup
     */
    public function PUBLIC_generate()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $backupOption = isset($params['data']['backup']) ? $params['data']['backup'] : false;
        
        $moduleInfo = $this->get_module_info($params['data']['modul']);
        $tableField = $this->get_table_field($params['data']['tabel']);
        
        // Backup jika diminta
        $backupResult = null;
        if ($backupOption && file_exists('modules/' . $moduleInfo[0]->module)) {
            $backupResult = $this->backupExistingModule($moduleInfo[0]->module);
        }
        
        // Generate files
        $this->generate_html($moduleInfo[0], $tableField);
        $this->generate_js($moduleInfo[0], $tableField);
        $this->generate_php($moduleInfo[0], $tableField, $params['data']['tabel']);
        $this->generate_tpl_print($moduleInfo[0], $tableField, $params['data']['tabel']);
        
        // Log generate
        $this->logGenerate($moduleInfo[0]->module, $params['data']['tabel'], $backupResult);
        
        echo json_encode([
            'success' => true,
            'backup' => $backupResult
        ]);
    }

    /**
     * Log aktivitas generate ke file TXT
     */
    private function logGenerate($moduleName, $tableName, $backupResult)
    {
        $logDir = 'modules/_backup_crud_generator';
        if (!file_exists($logDir)) {
            mkdir($logDir, 0755, true);
        }
        
        $logFile = $logDir . '/generate_log.txt';
        $timestamp = date('Y-m-d H:i:s');
        
        $logEntry = "\n" . str_repeat('=', 70) . "\n";
        $logEntry .= "GENERATE CRUD MODULE\n";
        $logEntry .= str_repeat('=', 70) . "\n";
        $logEntry .= "Timestamp     : $timestamp\n";
        $logEntry .= "Nama Modul    : $moduleName\n";
        $logEntry .= "Tabel Database: $tableName\n";
        
        if ($backupResult && $backupResult['success']) {
            $logEntry .= "Backup Status : BERHASIL\n";
            $logEntry .= "Backup Path   : " . $backupResult['backupPath'] . "\n";
        } else {
            $logEntry .= "Backup Status : TIDAK ADA (Modul baru atau user memilih skip)\n";
        }
        
        $logEntry .= "Files Created :\n";
        $logEntry .= "  - modules/$moduleName/{$moduleName}.html\n";
        $logEntry .= "  - modules/$moduleName/{$moduleName}.js\n";
        $logEntry .= "  - modules/$moduleName/{$moduleName}.php\n";
        $logEntry .= "  - modules/$moduleName/template/tpl_pdf.html\n";
        $logEntry .= str_repeat('=', 70) . "\n";
        
        file_put_contents($logFile, $logEntry, FILE_APPEND);
    }
}
