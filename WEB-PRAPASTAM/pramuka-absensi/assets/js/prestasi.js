/**
 * Achievement Management - Admin
 * Features: Image-to-Base64, Dynamic Rendering, CRUD
 */

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('prestasiContainer');
    const emptyState = document.getElementById('emptyState');
    const form = document.getElementById('prestasiForm');
    const inpFoto = document.getElementById('inpFoto');
    const imgPreview = document.getElementById('imgPreview');
    const previewBox = document.getElementById('imgPreviewContainer');
    const modal = new bootstrap.Modal(document.getElementById('modalPrestasi'));

    let currentBase64 = '';

    // 1. Photo Preview Logic
    inpFoto.addEventListener('change', function() {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                currentBase64 = e.target.result;
                imgPreview.src = currentBase64;
                previewBox.classList.remove('d-none');
            };
            reader.readAsDataURL(file);
        }
    });

    // 2. Render Gallery
    function renderGallery() {
        const items = JSON.parse(localStorage.getItem('prestasi_items') || '[]');
        
        if (items.length === 0) {
            container.innerHTML = '';
            emptyState.classList.remove('d-none');
            return;
        }

        emptyState.classList.add('d-none');
        container.innerHTML = items.map(item => `
            <div class="col-xl-4 col-md-6">
                <div class="card border-0 shadow-sm rounded-4 overflow-hidden animate-fade-in">
                    <img src="${item.foto}" class="ach-card-img">
                    <div class="card-body p-4">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="fw-bold mb-0">${item.judul}</h6>
                            <span class="badge bg-soft text-pramuka rounded-pill">${item.tahun}</span>
                        </div>
                        <p class="text-muted small mb-3"><i class="bi bi-award text-accent me-1"></i>${item.juara}</p>
                        <button class="btn btn-sm btn-outline-danger w-100 rounded-3" onclick="deletePrestasi('${item.id}')">
                            <i class="bi bi-trash me-2"></i> Hapus
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // 3. Handle Form
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const newItem = {
            id: 'ach_' + Date.now(),
            judul: document.getElementById('inpJudul').value,
            juara: document.getElementById('inpJuara').value,
            tahun: document.getElementById('inpTahun').value,
            foto: currentBase64
        };

        const items = JSON.parse(localStorage.getItem('prestasi_items') || '[]');
        items.push(newItem);
        localStorage.setItem('prestasi_items', JSON.stringify(items));

        modal.hide();
        form.reset();
        previewBox.classList.add('d-none');
        renderGallery();
    });

    // 4. Delete
    window.deletePrestasi = (id) => {
        if (confirm('Hapus item prestasi ini?')) {
            let items = JSON.parse(localStorage.getItem('prestasi_items') || '[]');
            items = items.filter(i => i.id !== id);
            localStorage.setItem('prestasi_items', JSON.stringify(items));
            renderGallery();
        }
    };

    renderGallery();
});
