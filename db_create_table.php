<?php
$conn = new mysqli('localhost', 'root', '', 'subdomain');
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$sql = "CREATE TABLE IF NOT EXISTS `unit_layanan` (
  `id_unit_layanan` int(11) NOT NULL AUTO_INCREMENT,
  `unit_layanan` varchar(255) NOT NULL,
  `deskripsi` text NOT NULL,
  PRIMARY KEY (`id_unit_layanan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";

if ($conn->query($sql) === TRUE) {
    echo "Table unit_layanan created successfully!";
} else {
    echo "Error creating table: " . $conn->error;
}
?>
