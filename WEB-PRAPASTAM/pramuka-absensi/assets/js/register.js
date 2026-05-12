/**
 * Universal Registration System - Absensi Pramuka
 * Features: Duplicate prevention, Automated ID generation, Role assignment
 */

document.addEventListener('DOMContentLoaded', () => {
    const regForm = document.getElementById('registerForm');
    if (!regForm) return;

    regForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const nama = document.getElementById('regNama').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPass').value;
        const role = document.getElementById('regRole').value;
        let nomor = document.getElementById('regNomor').value;

        // Auto-generate ID for Admin if empty
        if (role === 'admin' && !nomor) {
            nomor = 'AD-' + Math.floor(100 + Math.random() * 900);
        }

        let users = JSON.parse(localStorage.getItem('users') || '[]');

        // Check Duplicates
        const isDuplicate = users.some(u => u.nomor === nomor || u.email === email);
        if (isDuplicate) {
            alert('Nomor Anggota atau Email sudah terdaftar!');
            return;
        }

        // Save New User
        const newUser = {
            nama,
            nomor,
            email,
            password,
            role,
            foto: '' // Placeholder for profile photo
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        // Feedback & Redirect
        const btn = this.querySelector('button');
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Mendaftarkan...';
        btn.disabled = true;

        setTimeout(() => {
            alert('Pendaftaran Berhasil! Silakan login.');
            window.location.href = 'login.html';
        }, 1200);
    });
});
