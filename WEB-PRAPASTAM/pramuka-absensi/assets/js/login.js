/**
 * Universal Login System v2.3 - "Anti-Hang" Version
 */

document.addEventListener('DOMContentLoaded', () => {
    
    PramukaDB.onReady(async () => {
        // Auto-create default admin if not exists locally
        let users = await PramukaDB.getUsers();
        if (!users.some(u => u.role === 'admin')) {
            await PramukaDB.saveUser({
                nama: "Admin Pembina",
                nomor: "ADMIN-01",
                email: "admin@pramuka.com",
                password: "admin",
                role: "admin"
            });
        }
        setupForms();
    });

    function setupForms() {
        const formSiswa = document.getElementById('loginFormSiswa');
        const formAdmin = document.getElementById('loginFormAdmin');

        if (formSiswa) {
            formSiswa.addEventListener('submit', function(e) {
                e.preventDefault();
                handleLogin(this, 'siswa', 'errorSiswa', 'siswa/dashboard.html');
            });
        }

        if (formAdmin) {
            formAdmin.addEventListener('submit', function(e) {
                e.preventDefault();
                handleLogin(this, 'admin', 'errorAdmin', 'admin/dashboard.html');
            });
        }
    }

    async function handleLogin(form, role, errorId, redirect) {
        const userInp = form.querySelector('input[type="text"]').value.trim();
        const passInp = form.querySelector('input[type="password"]').value.trim();
        const errorBox = document.getElementById(errorId);
        const btn = form.querySelector('button');
        const originalBtnText = btn.innerHTML;

        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Masuk...';
        btn.disabled = true;
        errorBox.classList.add('d-none');

        // Logic: 
        // 1. Try local data first (instant)
        // 2. If not found, wait up to 4 seconds for Gun.js sync
        
        async function attempt() {
            const allUsers = await PramukaDB.getUsers();
            return allUsers.find(u => 
                (u.email === userInp || u.nomor === userInp || u.nama.toLowerCase() === userInp.toLowerCase()) && 
                u.password === passInp && u.role === role
            );
        }

        let user = await attempt();

        if (!user) {
            // Wait for background sync (new device)
            btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sinkronisasi Akun...';
            
            // Wait for 3 seconds while checking periodically
            for(let i=0; i<6; i++) {
                await new Promise(r => setTimeout(r, 500));
                user = await attempt();
                if (user) break;
            }
        }

        if (user) {
            btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Berhasil!';
            localStorage.setItem('currentUser', JSON.stringify(user));
            setTimeout(() => window.location.href = redirect, 500);
        } else {
            btn.innerHTML = originalBtnText;
            btn.disabled = false;
            errorBox.classList.remove('d-none');
            errorBox.classList.add('shake-animation');
            setTimeout(() => errorBox.classList.remove('shake-animation'), 500);
        }
    }
});
