/**
 * Announcement Management - Admin
 * Features: Broadcast logic, Real-time feed sync
 */

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('infoContainer');
    const emptyState = document.getElementById('emptyState');
    const form = document.getElementById('infoForm');
    const modal = new bootstrap.Modal(document.getElementById('modalInfo'));

    function renderInfo() {
        const items = JSON.parse(localStorage.getItem('announcements') || '[]');
        
        if (items.length === 0) {
            container.innerHTML = '';
            emptyState.classList.remove('d-none');
            return;
        }

        emptyState.classList.add('d-none');
        container.innerHTML = items.map(item => `
            <div class="announcement-item animate-fade-in">
                <div class="card p-4 border-0 shadow-sm rounded-4">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h5 class="fw-bold mb-0 text-pramuka">${item.judul}</h5>
                        <button class="btn btn-sm btn-light text-danger" onclick="deleteInfo('${item.id}')">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                    <p class="text-muted small mb-3"><i class="bi bi-clock me-1"></i>Diterbitkan pada ${item.date}</p>
                    <p class="mb-0" style="white-space: pre-line;">${item.pesan}</p>
                </div>
            </div>
        `).join('');
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const newItem = {
            id: 'info_' + Date.now(),
            judul: document.getElementById('inpJudul').value,
            pesan: document.getElementById('inpPesan').value,
            date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        };

        const items = JSON.parse(localStorage.getItem('announcements') || '[]');
        items.unshift(newItem); // Newest first
        localStorage.setItem('announcements', JSON.stringify(items));

        modal.hide();
        form.reset();
        renderInfo();
    });

    window.deleteInfo = (id) => {
        if (confirm('Hapus pengumuman ini?')) {
            let items = JSON.parse(localStorage.getItem('announcements') || '[]');
            items = items.filter(i => i.id !== id);
            localStorage.setItem('announcements', JSON.stringify(items));
            renderInfo();
        }
    };

    renderInfo();
});
