/**
 * Attendance Management Logic - Admin v2.1
 * Features: PramukaDB Sync, CRUD Operations
 */

document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('absensiTableBody');
    const searchInp = document.getElementById('searchAbsen');
    const filterStatus = document.getElementById('filterStatus');
    const absenForm = document.getElementById('absenForm');
    const modalEl = document.getElementById('modalAbsen');
    const modal = modalEl ? new bootstrap.Modal(modalEl) : null;

    // 1. Render Table
    async function renderTable(query = '', status = 'all') {
        const records = await PramukaDB.getAttendance();
        
        let filtered = records.filter(r => 
            (r.userName || '').toLowerCase().includes(query.toLowerCase()) || 
            (r.userId || '').includes(query)
        );

        if (status !== 'all') {
            filtered = filtered.filter(r => r.status === status);
        }

        // Sort newest first
        filtered.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));

        if (!tableBody) return;

        if (filtered.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">Tidak ada data ditemukan</td></tr>';
            return;
        }

        tableBody.innerHTML = filtered.map((r, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>
                    <div class="fw-bold">${r.userName}</div>
                    <small class="text-muted">${r.userId}</small>
                </td>
                <td>${r.date}</td>
                <td><code>${r.time}</code></td>
                <td>
                    <span class="badge rounded-pill ${getStatusClass(r.status)} px-3">${r.status}</span>
                </td>
                <td>
                    <button class="btn btn-sm btn-light text-danger" onclick="confirmDelete('${r.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    function getStatusClass(status) {
        if (status === 'Hadir') return 'bg-soft-success';
        if (status === 'Izin') return 'bg-soft-warning';
        return 'bg-soft-danger';
    }

    // 2. Add Attendance (Manual by Admin)
    if (absenForm) {
        absenForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const userId = document.getElementById('inpId').value;
            const status = document.getElementById('inpStatus').value;
            const now = new Date();

            const users = await PramukaDB.getUsers();
            const user = users.find(u => u.nomor === userId);
            
            if (!user) {
                alert('Siswa dengan NISN tersebut tidak ditemukan!');
                return;
            }

            const newRecord = {
                id: 'rec_' + Date.now(),
                userId: user.nomor,
                userName: user.nama,
                date: now.toISOString().split('T')[0],
                time: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                status: status,
                alasan: status === 'Izin' ? 'Ditambah oleh Admin' : ''
            };

            await PramukaDB.addAttendance(newRecord);

            if(modal) modal.hide();
            absenForm.reset();
            renderTable();
        });
    }

    // 3. Delete Record
    window.confirmDelete = async (id) => {
        if (confirm('Hapus data absensi ini?')) {
            await PramukaDB.deleteAttendance(id);
            renderTable();
        }
    };

    // 4. Filters
    if(searchInp) searchInp.addEventListener('input', () => renderTable(searchInp.value, filterStatus.value));
    if(filterStatus) filterStatus.addEventListener('change', () => renderTable(searchInp.value, filterStatus.value));

    // Initial Load
    PramukaDB.onReady(() => {
        PramukaDB.onAttendanceChange(() => renderTable(searchInp ? searchInp.value : '', filterStatus ? filterStatus.value : 'all'));
        renderTable();
    });
});
