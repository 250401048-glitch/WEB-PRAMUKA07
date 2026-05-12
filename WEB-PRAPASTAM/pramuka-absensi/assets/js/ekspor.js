/**
 * Ekspor Manager v2.1 - PRAPASTAM
 * Engine: ExcelJS — Full Table Styling
 * Features: PramukaDB Sync, Multi-sheet styled Excel, ZIP + Foto
 */

document.addEventListener('DOMContentLoaded', () => {

    // ── Data Helpers (Synced via PramukaDB) ────────────────────────────────────
    const getSiswas  = async () => (await PramukaDB.getUsers()).filter(u => u.role === 'siswa');
    const getAbsensi = async () => await PramukaDB.getAttendance();
    const getPelatih = async () => await PramukaDB.getCoachAttendance();
    const todayStr   = () => new Date().toISOString().split('T')[0];
    const dateStamp  = () => todayStr().replace(/-/g, '');

    // ── Style Constants ───────────────────────────────────────────────────────
    const GREEN_DARK   = '1B5E20';
    const GREEN_MED    = '2E7D32';
    const GREEN_SOFT   = 'E8F5E9';
    const GREEN_ALT    = 'F1F8E9';
    const WHITE        = 'FFFFFFFF';
    const GREY_BORDER  = 'BDBDBD';

    const headerFont  = { name: 'Calibri', bold: true, size: 11, color: { argb: WHITE } };
    const normalFont  = { name: 'Calibri', size: 11 };
    const boldFont    = { name: 'Calibri', bold: true, size: 11 };
    const titleFont   = { name: 'Calibri', bold: true, size: 14, color: { argb: 'FF' + GREEN_MED } };

    const headerFill  = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + GREEN_MED } };
    const altFill     = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + GREEN_ALT } };
    const softFill    = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + GREEN_SOFT } };

    const thinBorder = {
        top:    { style: 'thin', color: { argb: 'FF' + GREY_BORDER } },
        left:   { style: 'thin', color: { argb: 'FF' + GREY_BORDER } },
        bottom: { style: 'thin', color: { argb: 'FF' + GREY_BORDER } },
        right:  { style: 'thin', color: { argb: 'FF' + GREY_BORDER } },
    };

    const centerAlign = { horizontal: 'center', vertical: 'middle', wrapText: true };
    const leftAlign   = { horizontal: 'left',   vertical: 'middle', wrapText: true };

    // ── Sheet Helpers ─────────────────────────────────────────────────────────
    function styleHeader(row) {
        row.eachCell(cell => {
            cell.font      = headerFont;
            cell.fill      = headerFill;
            cell.border    = thinBorder;
            cell.alignment = centerAlign;
        });
        row.height = 28;
    }

    function styleDataRow(row, isAlt) {
        row.eachCell(cell => {
            cell.font   = normalFont;
            cell.border = thinBorder;
            cell.fill   = isAlt ? altFill : { type: 'pattern', pattern: 'solid', fgColor: { argb: WHITE } };
            cell.alignment = leftAlign;
        });
        row.height = 22;
    }

    function addTitle(sheet, text, colSpan) {
        sheet.addRow([]);
        const titleRow = sheet.addRow([text]);
        titleRow.getCell(1).font      = titleFont;
        titleRow.getCell(1).alignment = leftAlign;
        titleRow.height = 30;
        sheet.mergeCells(`A${titleRow.number}:${colLetter(colSpan)}${titleRow.number}`);
        sheet.addRow(['Diekspor:', new Date().toLocaleString('id-ID')]).getCell(1).font = { name: 'Calibri', italic: true, size: 10, color: { argb: 'FF757575' } };
        sheet.addRow([]);
    }

    function colLetter(n) {
        let s = '';
        while (n > 0) { s = String.fromCharCode(65 + (n-1) % 26) + s; n = Math.floor((n-1) / 26); }
        return s;
    }

    // ── Sheet 1: Ringkasan ────────────────────────────────────────────────────
    function buildSummarySheet(wb, siswas, absensi, pelatih) {
        const ws = wb.addWorksheet('📊 Ringkasan');
        ws.columns = [{ width: 35 }, { width: 20 }];

        const today = todayStr();
        const todayRecs   = absensi.filter(r => r.date === today);
        const hadirToday  = todayRecs.filter(r => r.status === 'Hadir').length;
        const izinToday   = todayRecs.filter(r => r.status === 'Izin').length;
        const alphaToday  = Math.max(0, siswas.length - todayRecs.length);
        const fotoCount   = siswas.filter(s => s.foto && s.foto.startsWith('data:')).length;

        // Title
        const t = ws.addRow(['REKAP DATA PRAMUKA PRAPASTAM - SMPN 7 TAMBANG']);
        t.getCell(1).font = { name: 'Calibri', bold: true, size: 16, color: { argb: 'FF' + GREEN_DARK } };
        t.getCell(1).fill = softFill;
        t.height = 36;
        ws.mergeCells(`A1:B1`);

        ws.addRow(['Diekspor', new Date().toLocaleString('id-ID')]);
        ws.addRow([]);

        const items = [
            ['STATISTIK UMUM', ''],
            ['Total Siswa Terdaftar', siswas.length],
            ['Total Foto Profil',     fotoCount],
            ['Total Record Absensi',  absensi.length],
            ['Total Record Pelatih',  pelatih.length],
            ['', ''],
            ['KEHADIRAN HARI INI', ''],
            ['Hadir',  hadirToday],
            ['Izin',   izinToday],
            ['Alpha',  alphaToday],
        ];

        items.forEach(([label, val]) => {
            const r = ws.addRow([label, val]);
            if (val === '') {
                r.getCell(1).font = boldFont;
                r.getCell(1).fill = headerFill;
                r.getCell(1).font = headerFont;
                ws.mergeCells(`A${r.number}:B${r.number}`);
            } else {
                r.getCell(1).font   = boldFont;
                r.getCell(2).font   = { name: 'Calibri', bold: true, size: 12, color: { argb: 'FF' + GREEN_MED } };
                r.getCell(2).alignment = centerAlign;
            }
            r.eachCell(c => c.border = thinBorder);
            r.height = 22;
        });
    }

    // ── Sheet 2: Data Siswa ───────────────────────────────────────────────────
    function buildSiswaSheet(wb, siswas, absensi) {
        const ws = wb.addWorksheet('👥 Data Siswa');
        ws.columns = [
            { key: 'no',     width: 5  },
            { key: 'nama',   width: 30 },
            { key: 'nisn',   width: 18 },
            { key: 'email',  width: 32 },
            { key: 'hadir',  width: 14 },
            { key: 'izin',   width: 12 },
            { key: 'alpha',  width: 12 },
            { key: 'total',  width: 12 },
            { key: 'pct',    width: 14 },
            { key: 'foto',   width: 12 },
        ];

        addTitle(ws, 'DATA SISWA PRAMUKA PRAPASTAM', 10);

        const hdr = ws.addRow(['No', 'Nama Lengkap', 'NISN', 'Email', 'Total Hadir', 'Total Izin', 'Total Alpha', 'Total Sesi', '% Kehadiran', 'Ada Foto']);
        styleHeader(hdr);

        siswas.forEach((s, i) => {
            const recs  = absensi.filter(r => r.userId === s.nomor);
            const hadir = recs.filter(r => r.status === 'Hadir').length;
            const izin  = recs.filter(r => r.status === 'Izin').length;
            const alpha = recs.filter(r => r.status === 'Alpha').length;
            const pct   = recs.length > 0 ? Math.round(hadir / recs.length * 100) + '%' : '0%';
            const foto  = s.foto && s.foto.startsWith('data:') ? '✅ Ada' : '❌ Belum';

            const row = ws.addRow([i+1, s.nama, s.nomor, s.email, hadir, izin, alpha, recs.length, pct, foto]);
            styleDataRow(row, i % 2 === 1);
            // Center number columns
            [1,5,6,7,8,9].forEach(c => row.getCell(c).alignment = centerAlign);
        });
    }

    // ── Sheet 3: Absensi Siswa ────────────────────────────────────────────────
    function buildAbsensiSheet(wb, absensi) {
        const ws = wb.addWorksheet('📋 Absensi Siswa');
        ws.columns = [
            { key: 'no',     width: 5  },
            { key: 'tgl',    width: 14 },
            { key: 'hari',   width: 12 },
            { key: 'jam',    width: 10 },
            { key: 'nama',   width: 30 },
            { key: 'nisn',   width: 18 },
            { key: 'status', width: 12 },
            { key: 'ket',    width: 35 },
        ];

        addTitle(ws, 'RIWAYAT ABSENSI SISWA', 8);

        const hdr = ws.addRow(['No', 'Tanggal', 'Hari', 'Jam', 'Nama Siswa', 'NISN', 'Status', 'Keterangan']);
        styleHeader(hdr);

        const sorted = [...absensi].sort((a,b) => a.date.localeCompare(b.date));
        sorted.forEach((r, i) => {
            const hari = new Date(r.date).toLocaleDateString('id-ID', { weekday: 'long' });
            const row  = ws.addRow([i+1, r.date, hari, r.time, r.userName, r.userId, r.status, r.alasan || '-']);
            styleDataRow(row, i % 2 === 1);
            [1,2,4,7].forEach(c => row.getCell(c).alignment = centerAlign);

            // Color-code status
            const statusCell = row.getCell(7);
            if (r.status === 'Hadir') statusCell.font = { name:'Calibri', bold:true, color:{ argb:'FF2E7D32' } };
            else if (r.status === 'Izin') statusCell.font = { name:'Calibri', bold:true, color:{ argb:'FFF57F17' } };
            else statusCell.font = { name:'Calibri', bold:true, color:{ argb:'FFC62828' } };
        });
    }

    // ── Sheet 4: Pelatih ─────────────────────────────────────────────────────
    function buildPelatihSheet(wb, pelatih) {
        const ws = wb.addWorksheet('👨‍🏫 Absensi Pelatih');
        ws.columns = [
            { key: 'no',    width: 5  },
            { key: 'tgl',   width: 14 },
            { key: 'hari',  width: 12 },
            { key: 'jam',   width: 10 },
            { key: 'nama',  width: 30 },
            { key: 'id',    width: 16 },
            { key: 'status',width: 10 },
        ];

        addTitle(ws, 'RIWAYAT ABSENSI PELATIH / PEMBINA', 7);

        const hdr = ws.addRow(['No', 'Tanggal', 'Hari', 'Jam Masuk', 'Nama Pelatih', 'ID Pembina', 'Status']);
        styleHeader(hdr);

        const sorted = [...pelatih].sort((a,b) => a.date.localeCompare(b.date));
        sorted.forEach((r, i) => {
            const hari = new Date(r.date).toLocaleDateString('id-ID', { weekday: 'long' });
            const row  = ws.addRow([i+1, r.date, hari, r.time, r.nama, r.nomor, 'Hadir']);
            styleDataRow(row, i % 2 === 1);
            [1,2,4,7].forEach(c => row.getCell(c).alignment = centerAlign);
            row.getCell(7).font = { name:'Calibri', bold:true, color:{ argb:'FF2E7D32' } };
        });

        if (pelatih.length === 0) {
            const r = ws.addRow(['', 'Belum ada data absensi pelatih']);
            r.getCell(2).font = { name:'Calibri', italic:true, color:{ argb:'FF9E9E9E' } };
        }
    }

    // ── Progress ──────────────────────────────────────────────────────────────
    function showProgress(text, detail='') {
        document.getElementById('exportProgress').classList.remove('d-none');
        document.getElementById('progressText').textContent   = text;
        document.getElementById('progressDetail').textContent = detail;
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }
    function hideProgress() { document.getElementById('exportProgress').classList.add('d-none'); }

    async function downloadWorkbook(wb, filename) {
        const buf  = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url  = URL.createObjectURL(blob);
        const a    = Object.assign(document.createElement('a'), { href: url, download: filename });
        a.click();
        URL.revokeObjectURL(url);
    }

    // ── 1. Ekspor Excel Lengkap ───────────────────────────────────────────────
    document.getElementById('btnExportExcel').addEventListener('click', async () => {
        const siswas  = await getSiswas();
        const absensi = await getAbsensi();
        const pelatih = await getPelatih();

        if (!siswas.length && !absensi.length) { alert('Belum ada data!'); return; }

        showProgress('Membuat Excel dengan tabel bergaya...', '4 sheet sedang diproses');

        try {
            const wb = new ExcelJS.Workbook();
            wb.creator = 'PRAPASTAM System';
            wb.created = new Date();

            buildSummarySheet(wb, siswas, absensi, pelatih);
            buildSiswaSheet(wb, siswas, absensi);
            buildAbsensiSheet(wb, absensi);
            buildPelatihSheet(wb, pelatih);

            await downloadWorkbook(wb, `PRAPASTAM_Rekap_Lengkap_${dateStamp()}.xlsx`);
            hideProgress();
        } catch(e) {
            hideProgress();
            alert('Error: ' + e.message);
        }
    });

    // ── 2. Ekspor ZIP (Excel + Foto) ──────────────────────────────────────────
    document.getElementById('btnExportZip').addEventListener('click', async () => {
        const siswas  = await getSiswas();
        const absensi = await getAbsensi();
        const pelatih = await getPelatih();

        showProgress('Memproses ZIP...', 'Mengemas Excel + foto profil');

        try {
            const zip = new JSZip();

            // Excel
            const wb = new ExcelJS.Workbook();
            wb.creator = 'PRAPASTAM System'; wb.created = new Date();
            buildSummarySheet(wb, siswas, absensi, pelatih);
            buildSiswaSheet(wb, siswas, absensi);
            buildAbsensiSheet(wb, absensi);
            buildPelatihSheet(wb, pelatih);
            const xlsBuf = await wb.xlsx.writeBuffer();
            zip.file(`PRAPASTAM_Rekap_${dateStamp()}.xlsx`, xlsBuf);

            // Foto
            const fotoFolder = zip.folder('foto_profil_siswa');
            let fotoCount = 0;
            siswas.forEach(s => {
                if (s.foto && s.foto.startsWith('data:image/')) {
                    const ext    = s.foto.includes('png') ? 'png' : 'jpg';
                    const b64    = s.foto.split(',')[1];
                    const safeName = s.nama.replace(/[^a-zA-Z0-9]/g, '_');
                    fotoFolder.file(`${s.nomor}_${safeName}.${ext}`, b64, { base64: true });
                    fotoCount++;
                }
            });

            // README
            zip.file('README.txt', [
                'REKAP DATA PRAMUKA PRAPASTAM - SMPN 7 TAMBANG',
                '================================================',
                `Ekspor: ${new Date().toLocaleString('id-ID')}`,
                `Siswa : ${siswas.length} | Absensi: ${absensi.length} | Foto: ${fotoCount}`,
                '',
                'ISI ZIP:',
                '- PRAPASTAM_Rekap_*.xlsx  → Excel 4 sheet (Ringkasan, Data Siswa, Absensi, Pelatih)',
                '- foto_profil_siswa/      → Foto profil (NISN_Nama.jpg)',
            ].join('\n'));

            showProgress('Menghasilkan file ZIP...', `${fotoCount} foto + Excel siap`);
            const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
            const url  = URL.createObjectURL(blob);
            Object.assign(document.createElement('a'), { href: url, download: `PRAPASTAM_DataLengkap_${dateStamp()}.zip` }).click();
            URL.revokeObjectURL(url);
            hideProgress();
            alert(`✅ ZIP berhasil diunduh! Berisi Excel + ${fotoCount} foto profil.`);
        } catch(e) {
            hideProgress();
            alert('Error ZIP: ' + e.message);
        }
    });

    // ── 3. Ekspor per Bulan ───────────────────────────────────────────────────
    document.getElementById('btnExportBulan').addEventListener('click', async () => {
        const bulan = document.getElementById('filterBulan').value;
        if (!bulan) { alert('Pilih bulan!'); return; }

        const absensi = (await getAbsensi()).filter(r => r.date.startsWith(bulan));
        if (!absensi.length) { alert(`Tidak ada data bulan ${bulan}`); return; }

        showProgress('Ekspor per bulan...', bulan);
        try {
            const wb = new ExcelJS.Workbook();
            wb.creator = 'PRAPASTAM'; wb.created = new Date();
            const ws = wb.addWorksheet(`Absensi ${bulan}`);
            ws.columns = [
                {key:'no',width:5},{key:'tgl',width:14},{key:'hari',width:12},
                {key:'jam',width:10},{key:'nama',width:30},{key:'nisn',width:18},
                {key:'status',width:12},{key:'ket',width:35}
            ];
            addTitle(ws, `ABSENSI SISWA — ${bulan}`, 8);
            styleHeader(ws.addRow(['No','Tanggal','Hari','Jam','Nama','NISN','Status','Keterangan']));
            absensi.sort((a,b)=>a.date.localeCompare(b.date)).forEach((r,i)=>{
                const hari = new Date(r.date).toLocaleDateString('id-ID',{weekday:'long'});
                const row  = ws.addRow([i+1,r.date,hari,r.time,r.userName,r.userId,r.status,r.alasan||'-']);
                styleDataRow(row, i%2===1);
                [1,2,4,7].forEach(c=>row.getCell(c).alignment=centerAlign);
            });
            await downloadWorkbook(wb, `PRAPASTAM_Absensi_${bulan.replace('-','_')}.xlsx`);
            hideProgress();
        } catch(e) { hideProgress(); alert('Error: '+e.message); }
    });

    // ── 4. Ekspor per Siswa ───────────────────────────────────────────────────
    document.getElementById('btnExportSiswa').addEventListener('click', async () => {
        const nomor = document.getElementById('filterSiswa').value;
        if (!nomor) { alert('Pilih siswa!'); return; }

        const siswas  = await getSiswas();
        const siswa   = siswas.find(s => s.nomor === nomor);
        const absensi = (await getAbsensi()).filter(r => r.userId === nomor);
        showProgress('Membuat rekap siswa...', siswa.nama);

        try {
            const wb  = new ExcelJS.Workbook();
            wb.creator = 'PRAPASTAM'; wb.created = new Date();

            // Info sheet
            const wsInfo = wb.addWorksheet('Info Siswa');
            wsInfo.columns = [{width:22},{width:35}];
            const hadir = absensi.filter(r=>r.status==='Hadir').length;
            const izin  = absensi.filter(r=>r.status==='Izin').length;
            const alpha = absensi.filter(r=>r.status==='Alpha').length;
            const pct   = absensi.length > 0 ? Math.round(hadir/absensi.length*100)+'%' : '0%';

            [
                ['REKAP ABSENSI SISWA',''],
                ['',''],
                ['Nama Lengkap', siswa.nama],
                ['NISN',        siswa.nomor],
                ['Email',       siswa.email],
                ['',''],
                ['Total Sesi',    absensi.length],
                ['Total Hadir',   hadir],
                ['Total Izin',    izin],
                ['Total Alpha',   alpha],
                ['% Kehadiran',   pct],
            ].forEach(([a,b], i) => {
                const r = wsInfo.addRow([a,b]);
                if (i===0) { r.getCell(1).font=titleFont; wsInfo.mergeCells(`A1:B1`); r.height=32; }
                else { r.getCell(1).font=boldFont; r.getCell(2).font=normalFont; }
                if (b!=='') r.eachCell(c=>c.border=thinBorder);
                r.height = r.height||22;
            });

            // Detail sheet
            const wsDetail = wb.addWorksheet('Riwayat Absensi');
            wsDetail.columns=[{key:'no',width:5},{key:'tgl',width:14},{key:'hari',width:12},{key:'jam',width:10},{key:'status',width:12},{key:'ket',width:40}];
            addTitle(wsDetail,`RIWAYAT — ${siswa.nama} (${siswa.nomor})`,6);
            styleHeader(wsDetail.addRow(['No','Tanggal','Hari','Jam','Status','Keterangan']));
            absensi.sort((a,b)=>a.date.localeCompare(b.date)).forEach((r,i)=>{
                const hari=new Date(r.date).toLocaleDateString('id-ID',{weekday:'long'});
                const row =wsDetail.addRow([i+1,r.date,hari,r.time,r.status,r.alasan||'-']);
                styleDataRow(row,i%2===1);
                [1,2,4,5].forEach(c=>row.getCell(c).alignment=centerAlign);
            });

            const safeName = siswa.nama.replace(/\s+/g,'_');
            await downloadWorkbook(wb, `PRAPASTAM_${safeName}_${dateStamp()}.xlsx`);
            hideProgress();
        } catch(e) { hideProgress(); alert('Error: '+e.message); }
    });

    // ── Init ──────────────────────────────────────────────────────────────────
    async function renderStats() {
        const siswas    = await getSiswas();
        const absensi   = await getAbsensi();
        const pelatih   = await getPelatih();
        const fotoCount = siswas.filter(s=>s.foto&&s.foto.startsWith('data:')).length;
        
        if (document.getElementById('countSiswa'))   document.getElementById('countSiswa').textContent   = siswas.length;
        if (document.getElementById('countAbsensi')) document.getElementById('countAbsensi').textContent = absensi.length;
        if (document.getElementById('countPelatih')) document.getElementById('countPelatih').textContent = pelatih.length;
        if (document.getElementById('countFoto'))    document.getElementById('countFoto').textContent    = fotoCount;

        const sel = document.getElementById('filterSiswa');
        if (sel) {
            sel.innerHTML = '<option value="">-- Pilih Siswa --</option>';
            siswas.forEach(s=>{
                const o=document.createElement('option');
                o.value=s.nomor; o.textContent=`${s.nama} (${s.nomor})`; sel.appendChild(o);
            });
        }
        
        const mInput = document.getElementById('filterBulan');
        if (mInput) {
            const m = new Date();
            mInput.value = `${m.getFullYear()}-${String(m.getMonth()+1).padStart(2,'0')}`;
        }
    }

    PramukaDB.onReady(() => {
        PramukaDB.onAttendanceChange(() => renderStats());
        renderStats();
    });
});
