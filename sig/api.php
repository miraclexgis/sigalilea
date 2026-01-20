<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, DELETE");

// ==========================================
// 1. KONEKSI DATABASE (INFINITYFREE)
// ==========================================
$host = "sql203.infinityfree.com";   // MySQL 
$user = "if0_39547178";              // MySQL 
$pass = "dede13042006";              // MySQL 
$db   = "if0_39547178_sig_gereja";   // MySQL 

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die(json_encode(["status" => "error", "message" => "Koneksi Gagal: " . $conn->connect_error]));
}

// 2. TANGKAP REQUEST
$action = isset($_GET['action']) ? $_GET['action'] : '';
$table  = isset($_GET['table']) ? $_GET['table'] : '';

// Validasi Tabel yang Diizinkan
$allowed_tables = ['jemaat', 'jadwal', 'komsel', 'talenta', 'pelayanan', 'penyerahan', 'baptisan', 'pernikahan', 'kedukaan'];

// --- READ DATA (BACA) ---
if ($action == 'read') {
    if (!in_array($table, $allowed_tables)) { echo json_encode([]); exit; }
    
    $sql = "SELECT * FROM $table ORDER BY id DESC";
    $result = $conn->query($sql);
    
    $data = [];
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
    echo json_encode($data);
}

// --- CREATE DATA (TAMBAH) ---
elseif ($action == 'create') {
    $input = json_decode(file_get_contents("php://input"), true);
    
    // Ambil input value dengan fallback string kosong
    $v1 = isset($input['val1']) ? $input['val1'] : '';
    $v2 = isset($input['val2']) ? $input['val2'] : '';
    $v3 = isset($input['val3']) ? $input['val3'] : '';
    $v4 = isset($input['val4']) ? $input['val4'] : '';

    $stmt = null;

    // Logika Insert untuk SEMUA TABEL
    if ($table == 'jemaat') {
        $stmt = $conn->prepare("INSERT INTO jemaat (nama, alamat, hp, tgl_lahir) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("ssss", $v1, $v2, $v3, $v4);
    } 
    elseif ($table == 'jadwal') {
        $stmt = $conn->prepare("INSERT INTO jadwal (hari, jam, ibadah, lokasi) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("ssss", $v1, $v2, $v3, $v4);
    }
    // --- MASTER DATA LAIN ---
    elseif ($table == 'komsel') {
        $stmt = $conn->prepare("INSERT INTO komsel (nama, ketua, wilayah) VALUES (?, ?, ?)");
        $stmt->bind_param("sss", $v1, $v2, $v3);
    }
    elseif ($table == 'talenta') {
        $stmt = $conn->prepare("INSERT INTO talenta (bidang, keterangan) VALUES (?, ?)");
        $stmt->bind_param("ss", $v1, $v2);
    }
    elseif ($table == 'pelayanan') {
        $stmt = $conn->prepare("INSERT INTO pelayanan (nama, deskripsi) VALUES (?, ?)");
        $stmt->bind_param("ss", $v1, $v2);
    }
    // --- PASTORAL ---
    elseif ($table == 'penyerahan') {
        $stmt = $conn->prepare("INSERT INTO penyerahan (tgl_penyerahan, nama_anak, nama_ortu) VALUES (?, ?, ?)");
        $stmt->bind_param("sss", $v1, $v2, $v3);
    }
    elseif ($table == 'baptisan') {
        $stmt = $conn->prepare("INSERT INTO baptisan (tgl_baptis, nama_lengkap, jenis_kelamin) VALUES (?, ?, ?)");
        $stmt->bind_param("sss", $v1, $v2, $v3);
    }
    elseif ($table == 'pernikahan') {
        $stmt = $conn->prepare("INSERT INTO pernikahan (tgl_nikah, pria, wanita) VALUES (?, ?, ?)");
        $stmt->bind_param("sss", $v1, $v2, $v3);
    }
    elseif ($table == 'kedukaan') {
        $stmt = $conn->prepare("INSERT INTO kedukaan (tgl_meninggal, nama_almarhum, tempat_makam) VALUES (?, ?, ?)");
        $stmt->bind_param("sss", $v1, $v2, $v3);
    }
    else {
        echo json_encode(["status" => "error", "message" => "Tabel tidak ditemukan"]);
        exit;
    }

    // Eksekusi Query
    if ($stmt && $stmt->execute()) {
        echo json_encode(["status" => "success"]);
    } else {
        echo json_encode(["status" => "error", "message" => $conn->error]);
    }
}

// --- DELETE DATA (HAPUS) ---
elseif ($action == 'delete') {
    $id = $_GET['id'];
    if (in_array($table, $allowed_tables)) {
        $stmt = $conn->prepare("DELETE FROM $table WHERE id = ?");
        $stmt->bind_param("i", $id);
        
        if ($stmt->execute()) {
            echo json_encode(["status" => "success"]);
        } else {
            echo json_encode(["status" => "error", "message" => $conn->error]);
        }
    }
}

$conn->close();
?>