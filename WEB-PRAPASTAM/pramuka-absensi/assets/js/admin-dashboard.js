/**
 * Admin Dashboard Stats Engine
 * Features: Real-time aggregation, Dynamic Charting
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Data Aggregation
    function updateStats() {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const records = JSON.parse(localStorage.getItem('attendance_records') || '[]');
        const today = new Date().toISOString().split('T')[0];

        // Filter Students Only
        const totalSiswa = users.filter(u => u.role === 'siswa').length;
        
        // Today's Stats
        const todayRecords = records.filter(r => r.date === today);
        const hadir = todayRecords.filter(r => r.status === 'Hadir').length;
        const izin = todayRecords.filter(r => r.status === 'Izin').length;
        const alpha = totalSiswa - hadir - izin;

        // Render to UI
        if(document.getElementById('statTotalSiswa')) document.getElementById('statTotalSiswa').textContent = totalSiswa;
        if(document.getElementById('statTotalHadir')) document.getElementById('statTotalHadir').textContent = hadir;
        if(document.getElementById('statTotalIzin')) document.getElementById('statTotalIzin').textContent = izin;
        if(document.getElementById('statTotalAlpha')) document.getElementById('statTotalAlpha').textContent = Math.max(0, alpha);
        
        renderChart(records);
    }

    // 2. Weekly Chart Engine
    let myChart = null;
    function renderChart(records) {
        const ctx = document.getElementById('attendanceChart');
        if (!ctx) return;

        // Get last 7 days labels
        const labels = [];
        const dataHadir = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const dayLabel = d.toLocaleDateString('id-ID', { weekday: 'short' });
            
            labels.push(dayLabel);
            dataHadir.push(records.filter(r => r.date === dateStr && r.status === 'Hadir').length);
        }

        if (myChart) myChart.destroy();
        
        const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(46, 125, 50, 0.3)');
        gradient.addColorStop(1, 'rgba(46, 125, 50, 0)');

        myChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Kehadiran (Siswa)',
                    data: dataHadir,
                    borderColor: '#2E7D32',
                    backgroundColor: gradient,
                    borderWidth: 4,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 6,
                    pointBackgroundColor: '#fff',
                    pointBorderColor: '#2E7D32',
                    pointBorderWidth: 2,
                    pointHoverRadius: 8,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { 
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#1A202C',
                        padding: 12,
                        cornerRadius: 12,
                        titleFont: { family: 'Plus Jakarta Sans', size: 14 },
                        bodyFont: { family: 'Plus Jakarta Sans', size: 13 }
                    }
                },
                scales: {
                    y: { 
                        beginAtZero: true, 
                        grid: { color: 'rgba(0,0,0,0.03)', drawBorder: false },
                        ticks: { font: { family: 'Plus Jakarta Sans' }, stepSize: 1 }
                    },
                    x: { 
                        grid: { display: false },
                        ticks: { font: { family: 'Plus Jakarta Sans' } }
                    }
                }
            }
        });

    }

    updateStats();
    checkCoachStatus();
    renderSessionStatus();
    // Listen for storage changes to update dashboard real-time
    window.addEventListener('storage', updateStats);
});

// ── Session Toggle UI ──────────────────────────────────────────────────────
function renderSessionStatus() {
    const isOpen = localStorage.getItem('attendance_session_open') === 'true';
    const icon   = document.getElementById('sessionStatusIcon');
    const badge  = document.getElementById('sessionStatusBadge');
    const btn    = document.getElementById('btnToggleSession');
    if (!icon || !badge || !btn) return;

    if (isOpen) {
        icon.style.background = '#E8F5E9';
        icon.innerHTML = '<i class="bi bi-unlock-fill fs-4" style="color:#2E7D32;"></i>';
        badge.innerHTML = '<span class="badge bg-success rounded-pill px-3 py-2"><i class="bi bi-check-circle me-1"></i> Sesi Terbuka</span>';
        btn.className = 'btn btn-danger px-4 py-2 fw-bold rounded-4';
        btn.innerHTML = '<i class="bi bi-lock-fill me-2"></i> Tutup Sesi Absensi';
    } else {
        icon.style.background = '#FFEBEE';
        icon.innerHTML = '<i class="bi bi-lock-fill fs-4" style="color:#d32f2f;"></i>';
        badge.innerHTML = '<span class="badge bg-danger rounded-pill px-3 py-2"><i class="bi bi-x-circle me-1"></i> Ditutup</span>';
        btn.className = 'btn btn-success px-4 py-2 fw-bold rounded-4';
        btn.innerHTML = '<i class="bi bi-unlock-fill me-2"></i> Buka Sesi Absensi';
    }
}

function toggleAttendanceSession() {
    const isOpen = localStorage.getItem('attendance_session_open') === 'true';
    const newState = !isOpen;
    localStorage.setItem('attendance_session_open', String(newState));
    renderSessionStatus();
}
window.toggleAttendanceSession = toggleAttendanceSession;

// Admin Specialized Actions
const PramukaAdmin = {
    markCoachPresence: function() {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (!user) return;

        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

        let coachAttendance = JSON.parse(localStorage.getItem('coach_attendance') || '[]');
        
        // Prevent double marking for today
        const alreadyPresent = coachAttendance.some(a => a.nomor === user.nomor && a.date === dateStr);
        if (alreadyPresent) {
            alert('Anda sudah melakukan presensi hari ini.');
            return;
        }

        const newRecord = {
            nomor: user.nomor,
            nama: user.nama,
            date: dateStr,
            time: timeStr,
            role: user.role
        };

        coachAttendance.push(newRecord);
        localStorage.setItem('coach_attendance', JSON.stringify(coachAttendance));
        
        alert('Presensi Pelatih Berhasil Dicatat!');
        checkCoachStatus();
    }
};

function checkCoachStatus() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const today = new Date().toISOString().split('T')[0];
    const coachAttendance = JSON.parse(localStorage.getItem('coach_attendance') || '[]');
    
    const record = coachAttendance.find(a => a.nomor === user.nomor && a.date === today);
    const area = document.getElementById('coachAttendanceArea');
    const info = document.getElementById('coachPresenceInfo');
    const timeDisplay = document.getElementById('coachTime');

    if (record && area && info && timeDisplay) {
        area.classList.add('d-none');
        info.classList.remove('d-none');
        timeDisplay.textContent = record.time + ' WIB';
    }
}

window.PramukaAdmin = PramukaAdmin;
