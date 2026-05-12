/**
 * Student Personal History Logic v2.1
 * Features: PramukaDB Sync, Monthly Filtering
 */

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const tableBody = document.getElementById('riwayatTableBody');
    const filterBulan = document.getElementById('filterBulan');
    const emptyState = document.getElementById('emptyState');

    async function renderRiwayat(monthQuery = '') {
        const records = await PramukaDB.getAttendance();
        let myRecords = records.filter(r => r.userId === user.nomor);

        if (monthQuery) {
            myRecords = myRecords.filter(r => r.date.startsWith(monthQuery));
        }

        // Stats Summary
        const hadir = myRecords.filter(r => r.status === 'Hadir').length;
        const izin = myRecords.filter(r => r.status === 'Izin').length;
        const alpha = myRecords.filter(r => r.status === 'Alpha').length;

        if(document.getElementById('totalHadir')) document.getElementById('totalHadir').textContent = hadir;
        if(document.getElementById('totalIzin')) document.getElementById('totalIzin').textContent = izin;
        if(document.getElementById('totalAlpha')) document.getElementById('totalAlpha').textContent = alpha;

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

    if (filterBulan) {
        filterBulan.addEventListener('change', (e) => renderRiwayat(e.target.value));
    }

    PramukaDB.onReady(() => {
        PramukaDB.onAttendanceChange(() => renderRiwayat(filterBulan ? filterBulan.value : ''));
        renderRiwayat();
    });
});
