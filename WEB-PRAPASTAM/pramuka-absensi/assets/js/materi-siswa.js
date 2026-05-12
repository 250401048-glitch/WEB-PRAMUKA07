/**
 * Student Material Library Logic
 * Features: Shared Data Sync & Search Filter
 */

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('materiContainer');
    const emptyState = document.getElementById('emptyState');
    const searchInput = document.getElementById('searchMateri');

    // 1. Render Library
    function renderMateri(query = '') {
        const items = JSON.parse(localStorage.getItem('materi_items') || '[]');
        
        const filtered = items.filter(item => 
            item.judul.toLowerCase().includes(query.toLowerCase()) || 
            item.keterangan.toLowerCase().includes(query.toLowerCase())
        );

        if (filtered.length === 0) {
            container.innerHTML = '';
            emptyState.classList.remove('d-none');
            return;
        }

        emptyState.classList.add('d-none');
        container.innerHTML = filtered.map(item => `
            <div class="col-xl-4 col-md-6">
                <div class="card border-0 shadow-sm rounded-4 h-100 animate-fade-in">
                    <div class="materi-card-inner">
                        <div class="pdf-icon-card">
                            <i class="bi bi-file-earmark-pdf-fill"></i>
                        </div>
                        <div class="flex-grow-1 overflow-hidden">
                            <h6 class="fw-bold mb-1 text-truncate">${item.judul}</h6>
                            <p class="text-muted small mb-2 text-truncate">${item.keterangan}</p>
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="small text-muted"><i class="bi bi-calendar3 me-1"></i>${item.date}</span>
                                <a href="#" class="btn btn-sm btn-success rounded-pill px-3 py-1 fw-bold" style="font-size: 0.75rem;">
                                    <i class="bi bi-download me-1"></i> Ambil
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // 2. Search Logic
    searchInput.addEventListener('input', (e) => {
        renderMateri(e.target.value);
    });

    // Init
    renderMateri();
});
