<?php

use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Shared\Date as SpreadsheetDate;

class ExportXls {

	private $fileType = null;
	private $rootDir = null;
	private $objReader = null;

	/** @var Spreadsheet|null */
	public $objPHPExcel = null; // Kept for backward compatibility with existing usage
	/** @var Worksheet|null */
	public $sheet = null;	

	function __construct($fileTemplate, $fileType) {
		$this->rootDir = dirname(dirname(dirname(__FILE__)));

		$autoload = $this->rootDir . DIRECTORY_SEPARATOR . 'vendor' . DIRECTORY_SEPARATOR . 'autoload.php';
		if (file_exists($autoload)) {
			require_once $autoload;
		} else {
			throw new RuntimeException('Composer autoload not found. Install dependencies with composer install.');
		}

		$fileTemplate = str_replace(array('/', '\\'), DIRECTORY_SEPARATOR, $fileTemplate);
		if (!file_exists($fileTemplate)) {
			throw new InvalidArgumentException('Template does not exist. [' . $fileTemplate . ']');
		}

		$this->fileType = $this->normalizeFileType($fileType);
		$this->objReader = IOFactory::createReader($this->fileType);
		$this->objPHPExcel = $this->objReader->load($fileTemplate);
		$this->sheet = $this->objPHPExcel->getActiveSheet();     
	}

	private function normalizeFileType($fileType) {
		$map = [
			'Excel2007' => 'Xlsx',
			'Excel5'    => 'Xls',
			'Xlsx'      => 'Xlsx',
			'Xls'       => 'Xls',
		];
		return $map[$fileType] ?? 'Xlsx';
	}

	function __destruct() {
		if ($this->objPHPExcel) { 
			$this->objPHPExcel->disconnectWorksheets();
			unset($this->objPHPExcel);
		}
		if ($this->objReader) {
			unset($this->objReader);
		}

	}
    
	/**
	 *   * Helper untuk mempersingkat syntax Styling
	 *  * Sepertinya tidak semua RGB di support, lihat color ref di :
	 *  * http://dmcritchie.mvps.org/excel/colors.htm
	 */
	function setBgColor($range, $colorRgb) {
		$color  = array(
			'fill' => array(
				'type' => Fill::FILL_SOLID,
				'color' => array('rgb' => $colorRgb)
			)
		);         
		$this->sheet->getStyle($range)->applyFromArray($color);
	}
    
	function clearBgColor($range) {
		$color  = array(
			'fill' => array(
				'type' => Fill::FILL_NONE
			)
		);         
		$this->sheet->getStyle($range)->applyFromArray($color);     
	}

	/**
	 *  @brief Menyimpan object Excel menjadi file di lokasi /export/tmp/
	 *  @contributor Ebta, Wimbo
	 *  
	 *  @param [in] $filename nama parameter input, bisa dengan ekstensi atau tidak
	 *  @param [in] $addRandomStr jika True berarti nama file ditambah string random
	 *  @return Menghasilkan nama file yang berhasil disimpan
	 *  
	 *  @details Jika $filename dengan ekstensi, itu yg akan digunakan. Jika tidak
	 *  * akan mendeteksi fileType ( jika Excel2007 = .xlsx selainnya .xls )
	 */
	function saveReport($filename, $addRandomStr = true) {
		$objWriter = IOFactory::createWriter($this->objPHPExcel, $this->fileType); 
		if($this->fileType === 'Xlsx') {
			$ext = '.xlsx';
		} else {
			$ext = '.xls';
		}
		if($addRandomStr) $filename = Utility::addRandomFilename($filename,$ext);
        
		$params = !empty($_GET) ? $_GET : $_POST; 
		// Null Coalescing Operator
		$export_type = $params['export_type'] ?? '';
		if($export_type === 'stream') {
			// redirect output to client browser
			if($this->fileType === 'Xlsx') {                
				header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
			} else {
				header('Content-Type: application/vnd.ms-excel');
			}
			header('Content-Disposition: attachment;filename="'. $filename .'"');
			header('Cache-Control: max-age=0');
			$objWriter->save('php://output');
		} else {
			$returnFile  = '/export/tmp/' . $filename;
			$outputFile  = $this->rootDir . $returnFile ;
			// Menyesuaikan Dir Separator, terutama agar kompatilebel di Windows
			$outputFile  = str_replace(array('/', '\\'), DIRECTORY_SEPARATOR, $outputFile);
            
			$objWriter->save($outputFile); 
			echo '{"success" : true, "filename":"'. $returnFile .'"}';         
		}
	}
    
	/**
	 *  @brief Konversi tanggal[jam] menjadi date[time] di Excel, 
	 *  @contributor Ebta,.. 
	 *  
	 *  @param [in] $tgl tanggal dalam format yyyy-mm-dd atau yyyy-mm-dd hh:mm:ss
	 *  @return Nilai date/time di Excel
	 *  
	 *  @details jadi hasilnya bisa di entry ke PHPExcel, dan di format tampilannya
	 *  
	 *  $xlsExp = $this->createExcelExport($params['Module'],'namaTemplate.xlsx');
	 *  // Didalam Loop data, tambahkan disetiap nilai date/tanggal [jam]
	 *  $tglnew = $xlsExp->strToDateTimeXls($var_tgl_jam);
		$xlsExp->sheet->setCellValue("ColNum", $tglnew);               
		$xlsExp->sheet->getStyle("ColNum")->getNumberFormat()->setFormatCode("dd/mm/yyyy hh:mm");
	 *  
	 */
	function strToDateTimeXls($tgl) {
		$tgl = (string)$tgl; 
		$ln = strlen($tgl);
		if($ln === 10) {
			$a = explode('-', $tgl);
			if(count($a) >= 3) {
				 return SpreadsheetDate::formattedPHPToExcel($a[0], $a[1], $a[2]);
			}
			return null;
		} else {
			// Jika kosong atau format salah
			if(empty($tgl)) return null;

			$a = explode(' ', $tgl);
			if(count($a) < 2) return null;

			$dt = $a[0];
			$tm = $a[1];
            
			$a = explode('-', $dt);
			$h = explode(':', $tm);
            
			if(count($a) >= 3 && count($h) >= 3) {
				return SpreadsheetDate::formattedPHPToExcel($a[0], $a[1], $a[2], $h[0], $h[1], $h[2]);
			}
			return null;
		}
	}

}