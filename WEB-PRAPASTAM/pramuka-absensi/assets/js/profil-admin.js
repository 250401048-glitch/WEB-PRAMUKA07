document.addEventListener('DOMContentLoaded', () => {
    // 1. Data Retrieval
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;

    const editForm = document.getElementById('adminEditForm');
    const inpAvatar = document.getElementById('inpAdminAvatar');
    const mainImg = document.getElementById('mainAdminProfImg');

    // 2. Render Initial Data
    function renderAdminData() {
        if (document.getElementById('adminId')) {
            document.getElementById('adminId').textContent = currentUser.nomor || 'AD-000';
        }
        document.getElementById('inpAdminNama').value = currentUser.nama;
        document.getElementById('inpAdminEmail').value = currentUser.email;

        const avatar = currentUser.foto || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.nama)}&background=2E7D32&color=fff`;
        if (mainImg) mainImg.src = avatar;
    }

    // 3. Handle Photo Upload
    if (inpAvatar) {
        inpAvatar.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const base64 = e.target.result;
                    if (mainImg) mainImg.src = base64;
                    saveAdminChanges({ foto: base64 });
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // 4. Handle Form Submit
    if (editForm) {
        editForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const updates = {
                nama: document.getElementById('inpAdminNama').value,
                email: document.getElementById('inpAdminEmail').value
            };

            const newPass = document.getElementById('inpAdminPass').value;
            if (newPass) updates.password = newPass;

            saveAdminChanges(updates);
            
            alert('Profil Admin Berhasil Diperbarui!');
            location.reload();
        });
    }

    // 5. Core Save Function
    function saveAdminChanges(updates) {
        // Find user in global list using a more stable identifier (email or nomor)
        let users = JSON.parse(localStorage.getItem('users') || '[]');
        const idx = users.findIndex(u => u.email === currentUser.email || u.nomor === currentUser.nomor);
        
        if (idx !== -1) {
            // Update the object in the array
            users[idx] = { ...users[idx], ...updates };
            
            // Save back to localStorage
            localStorage.setItem('users', JSON.stringify(users));
            
            // Update session
            localStorage.setItem('currentUser', JSON.stringify(users[idx]));
            currentUser = users[idx];

            // Trigger global sync
            if (window.PramukaMain) window.PramukaMain.syncIdentity();
        }
    }

    // Init
    renderAdminData();
});
