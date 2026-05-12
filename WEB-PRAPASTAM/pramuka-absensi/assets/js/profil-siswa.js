/**
 * Student Profile Management - Dynamic Sync v2.0
 * Features: Image Processing, Multi-field Editing, Data Sync
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Data Retrieval
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = '../login.html';
        return;
    }

    const editForm = document.getElementById('editForm');
    const inpAvatar = document.getElementById('inpAvatar');
    const profImg = document.getElementById('profImg');
    let currentPhotoBase64 = currentUser.foto || '';

    // 2. Render Identity
    function renderProfile() {
        document.getElementById('profNama').textContent = currentUser.nama;
        document.getElementById('profNisn').textContent = currentUser.nomor;
        document.getElementById('profEmail').textContent = currentUser.email;
        
        // Show custom photo or avatar
        if (currentUser.foto) {
            profImg.src = currentUser.foto;
        } else {
            profImg.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.nama)}&background=2E7D32&color=fff`;
        }

        // Pre-fill Modal Form
        document.getElementById('inpNama').value = currentUser.nama;
        document.getElementById('inpEmail').value = currentUser.email;
    }

    // 3. Render Stats (Dynamic from shared logs)
    function renderStats() {
        const records = JSON.parse(localStorage.getItem('attendance_records') || '[]');
        const myRecords = records.filter(r => r.userId === currentUser.nomor);
        
        const hadir = myRecords.filter(r => r.status === 'Hadir').length;
        const izin = myRecords.filter(r => r.status === 'Izin').length;
        const total = myRecords.length;
        const ratio = total > 0 ? Math.round((hadir / total) * 100) : 0;

        document.getElementById('statHadir').textContent = hadir + ' Hari';
        document.getElementById('statIzin').textContent = izin + ' Hari';
        document.getElementById('statRatio').textContent = ratio + '%';
    }

    // 4. Handle Photo Upload & Preview
    inpAvatar.addEventListener('change', function() {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                currentPhotoBase64 = e.target.result;
                profImg.src = currentPhotoBase64; // Instant preview
                
                // Auto-save photo instantly
                saveChanges({ foto: currentPhotoBase64 });
            };
            reader.readAsDataURL(file);
        }
    });

    // 5. Handle Form Submit (Names/Email/Pass)
    editForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const updates = {
            nama: document.getElementById('inpNama').value,
            email: document.getElementById('inpEmail').value
        };

        const newPass = document.getElementById('inpPass').value;
        if (newPass) updates.password = newPass;

        saveChanges(updates);
        
        // Success feedback
        const btn = this.querySelector('button[type="submit"]');
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Menyimpan...';
        
        setTimeout(() => {
            bootstrap.Modal.getInstance(document.getElementById('modalEdit')).hide();
            location.reload();
        }, 1000);
    });

    // 6. Core Save Logic (Syncs Session + User Database)
    function saveChanges(updates) {
        // Merge updates into local object
        currentUser = { ...currentUser, ...updates };

        // Update global users list
        let users = JSON.parse(localStorage.getItem('users') || '[]');
        const idx = users.findIndex(u => u.nomor === currentUser.nomor);
        
        if (idx !== -1) {
            users[idx] = currentUser;
            localStorage.setItem('users', JSON.stringify(users));
        }

        // Update session
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Update display without reload if possible
        renderProfile();
    }

    // Init
    renderProfile();
    renderStats();
});
