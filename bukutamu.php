<?php
// require_once('tcpdf/tcpdf.php');

// // Buat objek TCPDF
// $pdf = new TCPDF();
// $pdf->AddPage();

// Query data dari database
// Koneksi ke database, ganti sesuai dengan database Anda
$conn = new mysqli("localhost", "root", "", "temankudb");
if ($conn->connect_error) {
    die("Koneksi gagal: " . $conn->connect_error);
}

$sql = "SELECT id, nama, instansi, no_telp, email, alamat, kesan, signature, tanggal FROM wp_guest_book";
$result = $conn->query($sql);


// print_r($sql);
// exit;
// Mulai membuat HTML untuk tabel
$html = '<h1>Data Tabel</h1>';
$html .= '<table border="1" cellpadding="5">
            <tr>
                <th>ID</th>
                <th>Nama</th>
                <th>Instansi</th>
                <th>No. Telp</th>
                <th>Email</th>
                <th>Alamat</th>
                <th>Kesan</th>
                <th>Signature</th>
                <th>Tanggal</th>
            </tr>';

if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $tanggal = date("d F Y", strtotime($row['tanggal']));
        $html .= '<tr>
                    <td>' . $row['id'] . '</td>
                    <td>' . $row['nama'] . '</td>
                    <td>' . $row['instansi'] . '</td>
                    <td>' . $row['no_telp'] . '</td>
                    <td>' . $row['email'] . '</td>
                    <td>' . $row['alamat'] . '</td>
                    <td>' . $row['kesan'] . '</td>
                    <td><img src="' . $row['signature'] . '" width="50" height="30"></td>
                    <td>' . $tanggal . '</td>
                </tr>';
    }
} else {
    $html .= '<tr><td colspan="9">No data available</td></tr>';
}

$html .= '</table>';

// Tutup koneksi database
$conn->close();
?>
<style>
    h1 {
        font-size: 20px;
        text-align: center;
        margin-bottom: 15px;
    }

    table {
        width: 100%;
        border-collapse: collapse;
    }

    th {
        background-color: #f2f2f2;
        font-weight: bold;
        border: 1px solid #ddd;
        padding: 8px;
        text-align: center;
    }

    td {
        border: 1px solid #ddd;
        padding: 8px;
        text-align: center;
    }

    tr:nth-child(even) {
        background-color: #f9f9f9;
    }

    img {
        width: 150px;
        height: 100px;
    }
</style>';

<?php
print_r($html);

// Tambahkan HTML ke PDF
// $pdf->writeHTML($html, true, false, true, false, '');

// Output PDF
// $pdf->Output('data_table.pdf', 'I');
