/**
 * Student Attendance Logic v2.0
 * Features: Session Gate, Live Clock, Duplicate Check, LocalStorage Persistence
 */

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) {
        window.location.href = '../login.html';
        return;
    }

    // Display header info
    if (document.getElementById('topName'))  document.getElementById('topName').textContent  = user.nama;
    if (document.getElementById('topNisn'))  document.getElementById('topNisn').textContent   = 'NISN: ' + user.nomor;

    // ── 1. Session Gate ──────────────────────────────────────────────────────
    const lockedBox   = document.getElementById('sessionLockedBox');
    const mainCard    = document.getElementById('absenMainCard');

    function applySessionGate() {
        const isOpen = localStorage.getItem('attendance_session_open') === 'true';
        if (isOpen) {
            lockedBox.classList.add('d-none');
            mainCard.classList.remove('d-none');
        } else {
            lockedBox.classList.remove('d-none');
            mainCard.classList.add('d-none');
        }
    }

    // React to admin toggling in another tab
    window.addEventListener('storage', (e) => {
        if (e.key === 'attendance_session_open') applySessionGate();
    });

    applySessionGate();

    // ── 2. Live Digital Clock ────────────────────────────────────────────────
    function updateClock() {
        const now = new Date();
        const h = String(now.getHours()).padStart(2, '0');
        const m = String(now.getMinutes()).padStart(2, '0');
        const s = String(now.getSeconds()).padStart(2, '0');
        const clockEl = document.getElementById('liveClock');
        const dateEl  = document.getElementById('liveDate');
        if (clockEl) clockEl.textContent = `${h}:${m}:${s}`;
        if (dateEl) {
            const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
            dateEl.textContent = now.toLocaleDateString('id-ID', options);
        }
    }
    setInterval(updateClock, 1000);
    updateClock();

    // ── 3. Check if Already Submitted Today ──────────────────────────────────
    function checkStatus() {
        const today   = new Date().toISOString().split('T')[0];
        const records = JSON.parse(localStorage.getItem('attendance_records') || '[]');
        const existing = records.find(r => r.userId === user.nomor && r.date === today);
        if (existing) showSuccess(existing.status, existing.time);
    }

    function showSuccess(status, time) {
        const actionBox  = document.getElementById('absenActionBox');
        const successBox = document.getElementById('successBox');
        const resStatus  = document.getElementById('resultStatus');
        const resTime    = document.getElementById('resultTime');
        if (actionBox)  actionBox.classList.add('d-none');
        if (successBox) successBox.classList.remove('d-none');
        if (resStatus)  resStatus.textContent = status;
        if (resTime)    resTime.textContent   = time;
    }

    // ── 4. Handle "Hadir" ────────────────────────────────────────────────────
    const btnHadir = document.getElementById('btnHadir');
    if (btnHadir) {
        btnHadir.addEventListener('click', () => {
            if (localStorage.getItem('attendance_session_open') !== 'true') {
                alert('Sesi absensi belum dibuka oleh pembina!');
                return;
            }
            saveAbsen('Hadir');
        });
    }

    // ── 5. Handle "Izin" ─────────────────────────────────────────────────────
    const btnIzin = document.getElementById('btnConfirmIzin');
    if (btnIzin) {
        btnIzin.addEventListener('click', () => {
            if (localStorage.getItem('attendance_session_open') !== 'true') {
                alert('Sesi absensi belum dibuka oleh pembina!');
                return;
            }
            const alasan = document.getElementById('inpAlasan').value;
            const ket    = document.getElementById('inpKet').value;
            saveAbsen('Izin', `${alasan}${ket ? ' - ' + ket : ''}`);
            const modalEl = document.getElementById('modalIzin');
            if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();
        });
    }

    // ── 6. Save Record ───────────────────────────────────────────────────────
    function saveAbsen(status, reason = '') {
        const now = new Date();
        const record = {
            id:       'rec_' + Date.now(),
            userId:   user.nomor,
            userName: user.nama,
            date:     now.toISOString().split('T')[0],
            time:     now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            status,
            alasan:   reason
        };
        const records = JSON.parse(localStorage.getItem('attendance_records') || '[]');
        records.push(record);
        localStorage.setItem('attendance_records', JSON.stringify(records));
        showSuccess(status, record.time);
    }

    // Init
    checkStatus();
});
