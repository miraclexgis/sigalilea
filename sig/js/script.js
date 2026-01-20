// ==========================================
// 1. CONFIG & STARTUP
// ==========================================
const API_URL = "api.php"; 

document.addEventListener("DOMContentLoaded", function() {
    
    // Logic Login
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const user = document.getElementById("username").value;
            const pass = document.getElementById("password").value;
            // Validasi Hardcode (Bisa diganti validasi database nanti)
            if (user === "admin" && pass === "admin") {
                localStorage.setItem("isLoggedIn", "true");
                window.location.href = "dashboard.html";
            } else {
                Swal.fire('Gagal', 'Username/Password salah', 'error');
            }
        });
        return;
    }

    // Cek Login di Halaman Dashboard
    if (!localStorage.getItem("isLoggedIn")) {
        window.location.href = "index.html";
        return;
    }

    // Load Data Awal
    loadAllData();
    
    // Sidebar Toggle
    $("#menu-toggle").click(function(e) { e.preventDefault(); $("#wrapper").toggleClass("toggled"); });
});

// ==========================================
// 2. FUNGSI LOAD DATA (READ)
// ==========================================
function loadAllData() {
    loadTable('jemaat');
    loadTable('jadwal');
    loadTable('penyerahan');
    // Load tabel lain sesuai kebutuhan
    updateStatistik();
}

function loadTable(table) {
    fetch(`${API_URL}?action=read&table=${table}`)
        .then(res => res.json())
        .then(data => {
            const tbody = document.getElementById(`tbody-${table}`);
            if (!tbody) return;
            tbody.innerHTML = '';

            data.forEach(item => {
                let row = '';
                
                // MAPPING TAMPILAN TABEL
                if(table === 'jemaat') {
                    row = `<td>J-${item.id}</td><td>${item.nama}</td><td>${item.alamat}</td><td>${item.hp}</td>`;
                } else if(table === 'jadwal') {
                    row = `<td>${item.hari}</td><td>${item.jam}</td><td>${item.ibadah}</td><td>${item.lokasi}</td>`;
                } else if(table === 'penyerahan') {
                    row = `<td>${item.tgl_penyerahan}</td><td>${item.nama_anak}</td><td>${item.nama_ortu}</td><td>-</td>`;
                }
                // Tambahkan else if untuk tabel lain

                // Tombol Aksi
                row += `<td><button class="btn btn-danger btn-sm" onclick="deleteData('${table}', ${item.id})"><i class="fas fa-trash"></i></button></td>`;
                
                tbody.innerHTML += `<tr>${row}</tr>`;
            });
        });
}

// ==========================================
// 3. FUNGSI TAMBAH DATA (CREATE)
// ==========================================
function aksiTambah(kategori) {
    let htmlForm = '';
    
    // FORM INPUT DINAMIS
    if (kategori === 'jemaat') {
        htmlForm = `<input id="i1" class="swal2-input" placeholder="Nama"><input id="i2" class="swal2-input" placeholder="Alamat"><input id="i3" class="swal2-input" placeholder="HP"><input id="i4" type="date" class="swal2-input">`;
    } else if (kategori === 'jadwal') {
        htmlForm = `<input id="i1" class="swal2-input" placeholder="Hari"><input id="i2" class="swal2-input" placeholder="Jam"><input id="i3" class="swal2-input" placeholder="Nama Ibadah"><input id="i4" class="swal2-input" placeholder="Lokasi">`;
    } else if (kategori === 'penyerahan') {
        htmlForm = `<label>Tgl:</label><input id="i1" type="date" class="swal2-input"><input id="i2" class="swal2-input" placeholder="Nama Anak"><input id="i3" class="swal2-input" placeholder="Nama Ortu">`;
    }
    // Tambahkan kondisi untuk tabel lain

    Swal.fire({
        title: 'Tambah Data', html: htmlForm, showCancelButton: true, confirmButtonText: 'Simpan',
        preConfirm: () => {
            return {
                val1: document.getElementById('i1').value,
                val2: document.getElementById('i2').value,
                val3: document.getElementById('i3') ? document.getElementById('i3').value : '',
                val4: document.getElementById('i4') ? document.getElementById('i4').value : ''
            }
        }
    }).then((result) => {
        if (result.isConfirmed) {
            // KIRIM REQUEST KE API
            fetch(`${API_URL}?action=create&table=${kategori}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(result.value)
            })
            .then(res => res.json())
            .then(response => {
                if (response.status === 'success') {
                    Swal.fire('Berhasil', 'Data tersimpan!', 'success');
                    loadTable(kategori); 
                    updateStatistik();
                } else {
                    Swal.fire('Gagal', 'Error: ' + response.message, 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                Swal.fire('Error', 'Terjadi kesalahan sistem', 'error');
            });
        }
    });
}

// ==========================================
// 4. FUNGSI HAPUS DATA (DELETE)
// ==========================================
function deleteData(table, id) {
    Swal.fire({
        title: 'Hapus Data?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Ya, Hapus'
    }).then((result) => {
        if (result.isConfirmed) {
            fetch(`${API_URL}?action=delete&table=${table}&id=${id}`)
            .then(res => res.json())
            .then(response => {
                if (response.status === 'success') {
                    loadTable(table);
                    updateStatistik();
                    Swal.fire('Terhapus', '', 'success');
                } else {
                    Swal.fire('Gagal', 'Tidak dapat menghapus data', 'error');
                }
            });
        }
    });
}

// ==========================================
// 5. UPDATE STATISTIK
// ==========================================
function updateStatistik() {
    fetch(`${API_URL}?action=read&table=jemaat`)
        .then(res => res.json())
        .then(data => {
            const total = data.length;
            const elJemaat = document.getElementById('val-jemaat');
            const elHadir = document.getElementById('val-hadir');
            
            if(elJemaat) elJemaat.innerText = total;
            // Simulasi kehadiran 85% dari total jemaat
            if(elHadir) elHadir.innerText = Math.floor(total * 0.85);
        });
}

// Fungsi Navigasi Halaman
function showPage(pageId, element) {
    $('.view-section').hide();
    $('#view-' + pageId).fadeIn();
    if(element) { $('.list-group-item').removeClass('active'); $(element).addClass('active'); }
}

function logout() {
    localStorage.removeItem("isLoggedIn");
    window.location.href = "index.html";
}