/**
 * Student Personal History Logic
 * Features: Monthly Filtering, Status Summary
 */

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const tableBody = document.getElementById('riwayatTableBody');
    const filterBulan = document.getElementById('filterBulan');
    const emptyState = document.getElementById('emptyState');

    function renderRiwayat(monthQuery = '') {
        const records = JSON.parse(localStorage.getItem('attendance_records') || '[]');
        let myRecords = records.filter(r => r.userId === user.nomor);

        if (monthQuery) {
            myRecords = myRecords.filter(r => r.date.startsWith(monthQuery));
        }

        // Stats Summary
        const hadir = myRecords.filter(r => r.status === 'Hadir').length;
        const izin = myRecords.filter(r => r.status === 'Izin').length;
        const alpha = myRecords.filter(r => r.status === 'Alpha').length;

        document.getElementById('totalHadir').textContent = hadir;
        document.getElementById('totalIzin').textContent = izin;
        document.getElementById('totalAlpha').textContent = alpha;

        if (myRecords.length === 0) {
            tableBody.innerHTML = '';
            emptyState.classList.remove('d-none');
            return;
        }

        emptyState.classList.add('d-none');
        tableBody.innerHTML = myRecords.map((r, i) => `
            <tr>
                <td class="ps-4">${i + 1}</td>
                <td class="fw-bold">${r.date}</td>
                <td><code>${r.time}</code></td>
                <td><span class="badge rounded-pill ${getStatusClass(r.status)} px-3">${r.status}</span></td>
                <td><small class="text-muted">${r.alasan || '-'}</small></td>
            </tr>
        `).join('');
    }

    function getStatusClass(status) {
        if (status === 'Hadir') return 'bg-success';
        if (status === 'Izin') return 'bg-warning text-dark';
        return 'bg-danger';
    }

    filterBulan.addEventListener('change', (e) => renderRiwayat(e.target.value));

    // Initial Render
    renderRiwayat();
});
