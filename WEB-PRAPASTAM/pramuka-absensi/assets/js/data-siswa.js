/**
 * Student Data Management - Admin v2.1
 * Features: PramukaDB Sync, List, Search, Detail, Add, Delete, Export Excel
 */

document.addEventListener('DOMContentLoaded', () => {
    const tableBody   = document.getElementById('siswaTableBody');
    const emptyState  = document.getElementById('emptyState');
    const searchInput = document.getElementById('searchSiswa');
    const resultCount = document.getElementById('resultCount');
    const btnExport   = document.getElementById('btnExportExcel');

    let deleteTargetNomor = null;

    // ── Helpers ───────────────────────────────────────────────────────────────
    async function getSiswas() {
        const users = await PramukaDB.getUsers();
        return users.filter(u => u.role === 'siswa');
    }

    async function getTodayRecords() {
        const today   = new Date().toISOString().split('T')[0];
        const records = await PramukaDB.getAttendance();
        return records.filter(r => r.date === today);
    }

    async function getAllRecords() {
        return await PramukaDB.getAttendance();
    }

    function getDefaultAvatar(nama) {
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(nama)}&background=2E7D32&color=fff`;
    }

    // ── Stat Cards ────────────────────────────────────────────────────────────
    async function updateStats() {
        const siswas      = await getSiswas();
        const todayRecs   = await getTodayRecords();
        const hadirCount  = todayRecs.filter(r => r.status === 'Hadir').length;
        const belumAbsen  = siswas.length - todayRecs.length;

        document.getElementById('statTotalSiswa').textContent  = siswas.length;
        document.getElementById('statHadirHariIni').textContent = hadirCount;
        document.getElementById('statBelumAbsen').textContent   = Math.max(0, belumAbsen);
    }

    // ── Status Badge ──────────────────────────────────────────────────────────
    async function getStatusBadge(nomor) {
        const today = new Date().toISOString().split('T')[0];
        const records = await PramukaDB.getAttendance();
        const rec = records.find(r => r.userId === nomor && r.date === today) || null;
        
        if (!rec) return '<span class="badge rounded-pill bg-soft-warning text-warning px-3">Belum Absen</span>';
        const map = {
            Hadir: 'success',
            Izin:  'warning',
            Alpha: 'danger'
        };
        const color = map[rec.status] || 'secondary';
        return `<span class="badge rounded-pill bg-${color} px-3">${rec.status}</span>`;
    }

    // ── Render Table ──────────────────────────────────────────────────────────
    async function renderTable(filter = '') {
        const siswas   = await getSiswas();
        const records  = await PramukaDB.getAttendance();
        const today    = new Date().toISOString().split('T')[0];

        const filtered = siswas.filter(s =>
            s.nama.toLowerCase().includes(filter.toLowerCase()) ||
            s.nomor.toLowerCase().includes(filter.toLowerCase())
        );

        tableBody.innerHTML = '';

        if (filtered.length === 0) {
            emptyState.classList.remove('d-none');
            resultCount.textContent = 'Tidak ada hasil ditemukan';
        } else {
            emptyState.classList.add('d-none');
            resultCount.textContent = `Menampilkan ${filtered.length} dari ${siswas.length} siswa`;

            for (const [index, siswa] of filtered.entries()) {
                const photo = siswa.foto || getDefaultAvatar(siswa.nama);
                const rec   = records.find(r => r.userId === siswa.nomor && r.date === today);
                
                let badge = '<span class="badge rounded-pill bg-soft-warning text-warning px-3">Belum Absen</span>';
                if (rec) {
                    const map = { Hadir: 'success', Izin: 'warning', Alpha: 'danger' };
                    badge = `<span class="badge rounded-pill bg-${map[rec.status]||'secondary'} px-3">${rec.status}</span>`;
                }

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td class="ps-4">
                        <img src="${photo}" class="rounded-circle border border-2 border-white shadow-sm"
                             width="45" height="45" style="object-fit: cover;">
                    </td>
                    <td>
                        <div class="fw-bold">${siswa.nama}</div>
                        <div class="small text-muted">Anggota Pramuka</div>
                    </td>
                    <td><span class="fw-bold text-pramuka">${siswa.nomor}</span></td>
                    <td class="text-muted small">${siswa.email}</td>
                    <td>${badge}</td>
                    <td class="text-center">
                        <div class="d-flex justify-content-center gap-2">
                            <button class="btn btn-soft-success btn-sm rounded-3" title="Lihat Detail"
                                    onclick="showDetail('${siswa.nomor}')">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="btn btn-soft-danger btn-sm rounded-3" title="Hapus"
                                    onclick="confirmDelete('${siswa.nomor}')">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
                tableBody.appendChild(tr);
            }
        }
    }

    // ── Show Detail Modal ─────────────────────────────────────────────────────
    window.showDetail = async function(nomor) {
        const users  = await PramukaDB.getUsers();
        const siswa  = users.find(u => u.nomor === nomor);
        if (!siswa) return;

        const all    = (await PramukaDB.getAttendance()).filter(r => r.userId === nomor);
        const hadir  = all.filter(r => r.status === 'Hadir').length;
        const izin   = all.filter(r => r.status === 'Izin').length;
        const alpha  = all.filter(r => r.status === 'Alpha').length;
        const photo  = siswa.foto || getDefaultAvatar(siswa.nama);

        document.getElementById('detailPhoto').src        = photo;
        document.getElementById('detailNama').textContent  = siswa.nama;
        document.getElementById('detailNisn').textContent  = 'NISN: ' + siswa.nomor;
        document.getElementById('detailEmail').textContent = siswa.email;
        document.getElementById('detailTotalHadir').textContent = hadir + ' kali';
        document.getElementById('detailTotalIzin').textContent  = izin  + ' kali';
        document.getElementById('detailTotalAlpha').textContent = alpha + ' kali';

        new bootstrap.Modal(document.getElementById('modalDetailSiswa')).show();
    };

    // ── Confirm Delete ────────────────────────────────────────────────────────
    window.confirmDelete = function(nomor) {
        deleteTargetNomor = nomor;
        new bootstrap.Modal(document.getElementById('modalHapusSiswa')).show();
    };

    document.getElementById('btnConfirmHapus').addEventListener('click', async () => {
        if (!deleteTargetNomor) return;

        // Remove from users and attendance
        await PramukaDB.deleteUser(deleteTargetNomor);
        
        // Remove related attendance records from localStorage (Firebase logic handles Firestore)
        let records = await PramukaDB.getAttendance();
        for (const r of records.filter(r => r.userId === deleteTargetNomor)) {
            await PramukaDB.deleteAttendance(r.id);
        }

        deleteTargetNomor = null;
        bootstrap.Modal.getInstance(document.getElementById('modalHapusSiswa')).hide();
        renderTable(searchInput.value);
        updateStats();
    });

    // ── Add Siswa Form ────────────────────────────────────────────────────────
    document.getElementById('addSiswaForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const nama     = document.getElementById('addNama').value.trim();
        const nomor    = document.getElementById('addNisn').value.trim();
        const email    = document.getElementById('addEmail').value.trim();
        const password = document.getElementById('addPassword').value.trim();

        let users = await PramukaDB.getUsers();

        // Duplicate check
        if (users.some(u => u.nomor === nomor || u.email === email)) {
            alert('NISN atau Email sudah terdaftar!');
            return;
        }

        await PramukaDB.saveUser({ nama, nomor, email, password, role: 'siswa', foto: '' });

        bootstrap.Modal.getInstance(document.getElementById('modalAddSiswa')).hide();
        this.reset();
        renderTable(searchInput.value);
        updateStats();
        alert('Siswa berhasil ditambahkan!');
    });

    // ── Export Excel ──────────────────────────────────────────────────────────
    btnExport.addEventListener('click', async () => {
        const siswas  = await getSiswas();
        const allRecs = await getAllRecords();

        if (siswas.length === 0) {
            alert('Tidak ada data siswa untuk diekspor!');
            return;
        }

        const data = siswas.map(s => {
            const recs  = allRecs.filter(r => r.userId === s.nomor);
            const hadir = recs.filter(r => r.status === 'Hadir').length;
            const izin  = recs.filter(r => r.status === 'Izin').length;
            const alpha = recs.filter(r => r.status === 'Alpha').length;
            return {
                'Nama Siswa':    s.nama,
                'NISN':         s.nomor,
                'Email':        s.email,
                'Total Hadir':  hadir,
                'Total Izin':   izin,
                'Total Alpha':  alpha,
                'Total Sesi':   recs.length
            };
        });

        const ws  = XLSX.utils.json_to_sheet(data);
        const wb  = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Data Siswa');
        XLSX.writeFile(wb, `Data_Siswa_PRAPASTAM_${new Date().toISOString().split('T')[0]}.xlsx`);
    });

    // ── Search ────────────────────────────────────────────────────────────────
    searchInput.addEventListener('input', e => renderTable(e.target.value));

    // ── Init ──────────────────────────────────────────────────────────────────
    PramukaDB.onReady(() => {
        PramukaDB.onAttendanceChange(() => {
            updateStats();
            renderTable(searchInput.value);
        });
        updateStats();
        renderTable();
    });
});
