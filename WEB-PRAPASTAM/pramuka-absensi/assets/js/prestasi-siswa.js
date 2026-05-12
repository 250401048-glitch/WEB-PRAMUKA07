/**
 * Student Achievement Gallery Logic
 * Features: Shared Data Sync, Image Processing
 */

document.addEventListener('DOMContentLoaded', () => {
    const gallery = document.getElementById('prestasiGallery');
    const emptyState = document.getElementById('emptyState');

    function renderGallery() {
        const items = JSON.parse(localStorage.getItem('prestasi_items') || '[]');
        
        if (items.length === 0) {
            gallery.innerHTML = '';
            emptyState.classList.remove('d-none');
            return;
        }

        emptyState.classList.add('d-none');
        gallery.innerHTML = items.map(item => `
            <div class="col-xl-4 col-md-6">
                <div class="card border-0 shadow-sm rounded-4 overflow-hidden h-100 animate-fade-in">
                    <img src="${item.foto}" class="ach-card-img">
                    <div class="card-body p-4 text-center">
                        <div class="badge bg-soft text-pramuka rounded-pill mb-2 px-3">${item.tahun}</div>
                        <h6 class="fw-bold mb-1">${item.judul}</h6>
                        <p class="text-muted small mb-0"><i class="bi bi-award text-accent me-1"></i>${item.juara}</p>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderGallery();
});
