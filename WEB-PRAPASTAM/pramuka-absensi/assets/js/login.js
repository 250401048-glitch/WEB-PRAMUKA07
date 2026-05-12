/**
 * Universal Login System - Absensi Pramuka
 * Features: Role-based redirects, LocalStorage sync, Dynamic validation
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize System Admins if not exists
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    const hasAdmin = users.some(u => u.role === 'admin');
    
    if (!hasAdmin) {
        users.push({
            nama: "Admin Pembina",
            nomor: "ADMIN-01",
            email: "admin@pramuka.com",
            password: "admin",
            role: "admin"
        });
        localStorage.setItem('users', JSON.stringify(users));
    }

    // --- SISWA LOGIN ---
    const formSiswa = document.getElementById('loginFormSiswa');
    if (formSiswa) {
        formSiswa.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin(this, 'siswa', 'errorSiswa', 'siswa/dashboard.html');
        });
    }

    // --- ADMIN LOGIN ---
    const formAdmin = document.getElementById('loginFormAdmin');
    if (formAdmin) {
        formAdmin.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin(this, 'admin', 'errorAdmin', 'admin/dashboard.html');
        });
    }

    function handleLogin(form, role, errorId, redirect) {
        const userInp = form.querySelector('input[type="text"]').value;
        const passInp = form.querySelector('input[type="password"]').value;
        const errorBox = document.getElementById(errorId);
        
        let allUsers = JSON.parse(localStorage.getItem('users') || '[]');
        const user = allUsers.find(u => 
            (u.email === userInp || u.nomor === userInp || u.nama.toLowerCase() === userInp.toLowerCase()) && 
            u.password === passInp && 
            u.role === role
        );

        if (user) {
            errorBox.style.display = 'none';
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            const btn = form.querySelector('button');
            btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Menghubungkan...';
            btn.disabled = true;

            setTimeout(() => {
                window.location.href = redirect;
            }, 800);
        } else {
            errorBox.style.display = 'block';
            errorBox.classList.add('shake-animation');
            setTimeout(() => errorBox.classList.remove('shake-animation'), 500);
        }
    }
});
