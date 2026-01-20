// Cek Login Sederhana (Username: admin, Pass: admin)
document.addEventListener("DOMContentLoaded", function() {
    
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const user = document.getElementById("username").value;
            const pass = document.getElementById("password").value;

            if (user === "admin" && pass === "admin") {
                // Simpan sesi login (dummy)
                localStorage.setItem("isLoggedIn", "true");
                alert("Login Berhasil!");
                window.location.href = "sig.html";
            } else {
                alert("Username atau Password salah!");
            }
        });
    }

    // Cek apakah user sudah login saat membuka sig.html
    if (window.location.pathname.includes("sig.html")) {
        const loggedIn = localStorage.getItem("isLoggedIn");
        if (!loggedIn) {
            alert("Anda harus login dulu!");
            window.location.href = "login.html";
        }
    }
});

// Fungsi Logout
function logout() {
    localStorage.removeItem("isLoggedIn");
    window.location.href = "login.html";
}