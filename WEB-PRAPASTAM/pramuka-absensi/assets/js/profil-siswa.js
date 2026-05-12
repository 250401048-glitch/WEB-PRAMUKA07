/**
 * Student Profile Management - Dynamic Sync v2.1
 * Features: PramukaDB Sync, Image Processing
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
        if(document.getElementById('profNama')) document.getElementById('profNama').textContent = currentUser.nama;
        if(document.getElementById('profNisn')) document.getElementById('profNisn').textContent = currentUser.nomor;
        if(document.getElementById('profEmail')) document.getElementById('profEmail').textContent = currentUser.email;
        
        // Show custom photo or avatar
        if (currentUser.foto) {
            profImg.src = currentUser.foto;
        } else {
            profImg.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.nama)}&background=2E7D32&color=fff`;
        }

        // Pre-fill Modal Form
        if(document.getElementById('inpNama')) document.getElementById('inpNama').value = currentUser.nama;
        if(document.getElementById('inpEmail')) document.getElementById('inpEmail').value = currentUser.email;
    }

    // 3. Render Stats (Synced via PramukaDB)
    async function renderStats() {
        const records = await PramukaDB.getAttendance();
        const myRecords = records.filter(r => r.userId === currentUser.nomor);
        
        const hadir = myRecords.filter(r => r.status === 'Hadir').length;
        const izin = myRecords.filter(r => r.status === 'Izin').length;
        const total = myRecords.length;
        const ratio = total > 0 ? Math.round((hadir / total) * 100) : 0;

        if(document.getElementById('statHadir')) document.getElementById('statHadir').textContent = hadir + ' Hari';
        if(document.getElementById('statIzin')) document.getElementById('statIzin').textContent = izin + ' Hari';
        if(document.getElementById('statRatio')) document.getElementById('statRatio').textContent = ratio + '%';
    }

    // 4. Handle Photo Upload & Preview
    if (inpAvatar) {
        inpAvatar.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = async function(e) {
                    currentPhotoBase64 = e.target.result;
                    profImg.src = currentPhotoBase64; // Instant preview
                    
                    // Auto-save photo instantly
                    await saveChanges({ foto: currentPhotoBase64 });
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // 5. Handle Form Submit (Names/Email/Pass)
    if (editForm) {
        editForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const updates = {
                nama: document.getElementById('inpNama').value,
                email: document.getElementById('inpEmail').value
            };

            const newPass = document.getElementById('inpPass').value;
            if (newPass) updates.password = newPass;

            await saveChanges(updates);
            
            // Success feedback
            const btn = this.querySelector('button[type="submit"]');
            btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Menyimpan...';
            
            setTimeout(() => {
                const modalEl = document.getElementById('modalEdit');
                if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();
                location.reload();
            }, 1000);
        });
    }

    // 6. Core Save Logic (Syncs Session + User Database via PramukaDB)
    async function saveChanges(updates) {
        // Merge updates into local object
        currentUser = { ...currentUser, ...updates };

        // Save via PramukaDB (Handles Gun.js sync)
        await PramukaDB.saveUser(currentUser);

        // Update session
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Update display
        renderProfile();
    }

    // Init
    PramukaDB.onReady(() => {
        PramukaDB.onAttendanceChange(() => renderStats());
        renderProfile();
        renderStats();
    });
});
