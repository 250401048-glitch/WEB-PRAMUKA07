/**
 * Material Management Logic - Admin
 * Features: Metadata handling & LocalStorage CRUD
 */

document.addEventListener('DOMContentLoaded', () => {
    const materiContainer = document.getElementById('materiContainer');
    const emptyState = document.getElementById('emptyState');
    const materiForm = document.getElementById('materiForm');
    const modal = new bootstrap.Modal(document.getElementById('modalMateri'));

    // Render Function
    function renderMateri() {
        const items = JSON.parse(localStorage.getItem('materi_items') || '[]');
        
        if (items.length === 0) {
            materiContainer.innerHTML = '';
            emptyState.classList.remove('d-none');
            return;
        }

        emptyState.classList.add('d-none');
        materiContainer.innerHTML = items.map(item => `
            <div class="col-xl-4 col-md-6">
                <div class="card animate-fade-in">
                    <div class="materi-card-inner">
                        <div class="pdf-icon-card">
                            <i class="bi bi-file-earmark-pdf-fill"></i>
                        </div>
                        <div class="flex-grow-1">
                            <h6 class="fw-bold mb-1">${item.judul}</h6>
                            <p class="text-muted small mb-2">${item.keterangan}</p>
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="small text-muted fw-bold"><i class="bi bi-clock me-1"></i>${item.date}</span>
                                <div class="d-flex gap-1">
                                    <a href="#" class="btn btn-sm btn-soft-success text-success p-1" title="Download">
                                        <i class="bi bi-download"></i>
                                    </a>
                                    <button class="btn btn-sm btn-soft-danger text-danger p-1" onclick="deleteMateri('${item.id}')">
                                        <i class="bi bi-trash"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Handle Submit
    materiForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const newItem = {
            id: 'mat_' + Date.now(),
            judul: document.getElementById('inpJudul').value,
            keterangan: document.getElementById('inpKet').value,
            date: new Date().toLocaleDateString('id-ID'),
            fileName: document.getElementById('inpFile').files[0].name
        };

        const items = JSON.parse(localStorage.getItem('materi_items') || '[]');
        items.push(newItem);
        localStorage.setItem('materi_items', JSON.stringify(items));

        // Reset & Close
        modal.hide();
        materiForm.reset();
        renderMateri();
    });

    // Delete Function
    window.deleteMateri = (id) => {
        if (confirm('Hapus materi ini?')) {
            let items = JSON.parse(localStorage.getItem('materi_items') || '[]');
            items = items.filter(item => item.id !== id);
            localStorage.setItem('materi_items', JSON.stringify(items));
            renderMateri();
        }
    };

    // Initial Render
    renderMateri();
});

// CSS for Soft Buttons
const style = document.createElement('style');
style.innerHTML = `
    .btn-soft-success { background: #E8F5E9; border: none; }
    .btn-soft-danger { background: #FFEBEE; border: none; }
    .btn-soft-success:hover { background: #2E7D32; color: white !important; }
    .btn-soft-danger:hover { background: #d32f2f; color: white !important; }
`;
document.head.appendChild(style);
