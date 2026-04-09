<?php
$conn = new mysqli('localhost', 'root', '', 'subdomain');
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$result = $conn->query("SHOW TABLES");
while($row = $result->fetch_row()) {
    echo $row[0] . "\n";
}

echo "--- reff_unit_kerja ---\n";
$result2 = $conn->query("DESCRIBE reff_unit_kerja");
while($row = $result2->fetch_assoc()) {
    print_r($row);
}
?>
