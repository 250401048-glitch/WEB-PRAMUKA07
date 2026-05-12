/**
 * Coach Attendance Management Logic
 * Features: Data Rendering, Search, and Excel Export
 */

document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('coachAttendanceBody');
    const emptyState = document.getElementById('emptyState');
    const searchInput = document.getElementById('searchCoach');
    const btnExport = document.getElementById('btnExportExcel');

    function renderData(filter = '') {
        const coachAttendance = JSON.parse(localStorage.getItem('coach_attendance') || '[]');
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        tableBody.innerHTML = '';

        const filteredData = coachAttendance.filter(item => 
            item.nama.toLowerCase().includes(filter.toLowerCase()) ||
            item.nomor.toLowerCase().includes(filter.toLowerCase())
        );

        if (filteredData.length === 0) {
            emptyState.classList.remove('d-none');
        } else {
            emptyState.classList.add('d-none');
            filteredData.reverse().forEach((item, index) => {
                // Find user details to get the photo
                const user = users.find(u => u.nomor === item.nomor) || {};
                const photo = user.foto || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.nama)}&background=2E7D32&color=fff`;

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td class="ps-4">
                        <img src="${photo}" class="rounded-circle border border-2 border-white shadow-sm" width="40" height="40" style="object-fit: cover;">
                    </td>
                    <td><span class="fw-bold text-pramuka">${item.nomor}</span></td>
                    <td>
                        <div class="fw-bold">${item.nama}</div>
                        <div class="small text-muted">Pelatih / Pembina</div>
                    </td>
                    <td>${item.date}</td>
                    <td><span class="badge bg-soft-success text-success px-3">${item.time} WIB</span></td>
                    <td><span class="badge bg-success rounded-pill px-3">Hadir</span></td>
                    <td class="text-end pe-4">
                        <button class="btn btn-soft-danger btn-sm rounded-3" onclick="deleteRecord(${index})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        }
    }

    // Export to Excel Function
    btnExport.addEventListener('click', () => {
        const coachAttendance = JSON.parse(localStorage.getItem('coach_attendance') || '[]');
        if (coachAttendance.length === 0) {
            alert('Tidak ada data untuk diekspor!');
            return;
        }

        // Prepare data for SheetJS
        const data = coachAttendance.map(item => ({
            'ID Pembina': item.nomor,
            'Nama Pelatih': item.nama,
            'Tanggal': item.date,
            'Jam Masuk': item.time,
            'Status': 'Hadir',
            'Peran': 'Pembina/Pelatih'
        }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Absensi Pelatih");

        // Generate filename with date
        const filename = `Absensi_Pelatih_PRAPASTAM_${new Date().toISOString().split('T')[0]}.xlsx`;

        // Save file
        XLSX.writeFile(workbook, filename);
    });

    // Global delete function
    window.deleteRecord = (index) => {
        if (confirm('Hapus data kehadiran ini?')) {
            let coachAttendance = JSON.parse(localStorage.getItem('coach_attendance') || '[]');
            coachAttendance.reverse(); // Match display order
            coachAttendance.splice(index, 1);
            coachAttendance.reverse(); // Back to original order
            localStorage.setItem('coach_attendance', JSON.stringify(coachAttendance));
            renderData(searchInput.value);
        }
    };

    // Search event
    searchInput.addEventListener('input', (e) => {
        renderData(e.target.value);
    });

    // Init
    renderData();
});
