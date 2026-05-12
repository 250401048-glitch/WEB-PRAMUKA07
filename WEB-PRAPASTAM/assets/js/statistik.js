/**
 * Advanced Statistics Logic - Dynamic Data Sync
 * Features: Real-time Analytics from LocalStorage
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Data Retrieval
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const records = JSON.parse(localStorage.getItem('attendance_records') || '[]');
    const totalSiswa = users.filter(u => u.role === 'siswa').length;

    // --- CHECK EMPTY STATE ---
    if (records.length === 0 || totalSiswa === 0) {
        document.querySelector('.content-body').innerHTML = `
            <div class="text-center py-5">
                <i class="bi bi-bar-chart-steps text-muted display-1 opacity-25"></i>
                <h3 class="fw-bold mt-4">Belum ada data untuk dianalisis</h3>
                <p class="text-muted">Lakukan absensi siswa terlebih dahulu untuk melihat statistik lengkap.</p>
                <a href="absensi.html" class="btn btn-success mt-3 px-4 rounded-pill">Kelola Absensi</a>
            </div>
        `;
        return;
    }

    // 2. Aggregate Data for Proportion (Doughnut)
    const countHadir = records.filter(r => r.status === 'Hadir').length;
    const countIzin = records.filter(r => r.status === 'Izin').length;
    const countAlpha = records.filter(r => r.status === 'Alpha').length;

    // 3. Percentage Circles Update
    const totalCheckins = records.length;
    const hadirPerc = Math.round((countHadir / totalCheckins) * 100);
    const izinPerc = Math.round((countIzin / totalCheckins) * 100);
    const alphaPerc = Math.round((countAlpha / totalCheckins) * 100);

    const updatePerc = (index, val, color) => {
        const circles = document.querySelectorAll('.percentage-circle');
        if (circles[index]) {
            circles[index].textContent = val + '%';
            circles[index].style.borderTopColor = color;
        }
    };
    updatePerc(0, hadirPerc, '#2E7D32');
    updatePerc(1, izinPerc, '#FFC107');
    updatePerc(2, alphaPerc, '#d32f2f');

    // 4. Monthly Stats (Bar Chart)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
    const currentMonthIdx = new Date().getMonth();
    const monthlyLabels = months.slice(0, currentMonthIdx + 1);
    
    const monthlyData = monthlyLabels.map((m, idx) => {
        const monthNum = String(idx + 1).padStart(2, '0');
        const monthRecords = records.filter(r => r.date.includes(`-` + monthNum + `-`));
        if (monthRecords.length === 0) return 0;
        const monthHadir = monthRecords.filter(r => r.status === 'Hadir').length;
        return Math.round((monthHadir / monthRecords.length) * 100);
    });

    // --- CHART INITIALIZATION ---

    // 1. Monthly Bar Chart
    new Chart(document.getElementById('monthlyBarChart'), {
        type: 'bar',
        data: {
            labels: monthlyLabels,
            datasets: [{
                label: 'Presentase Kehadiran (%)',
                data: monthlyData,
                backgroundColor: '#2E7D32',
                borderRadius: 8,
                barThickness: 30
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, max: 100, grid: { borderDash: [5, 5] } }
            }
        }
    });

    // 2. Status Doughnut Chart
    new Chart(document.getElementById('statusPieChart'), {
        type: 'doughnut',
        data: {
            labels: ['Hadir', 'Izin', 'Alpha'],
            datasets: [{
                data: [countHadir, countIzin, countAlpha],
                backgroundColor: ['#2E7D32', '#FFC107', '#d32f2f'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: { legend: { position: 'bottom' } }
        }
    });

    // 3. Weekly Trends
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        last7Days.push(d.toISOString().split('T')[0]);
    }

    const weeklyLabels = last7Days.map(date => new Date(date).toLocaleDateString('id-ID', { weekday: 'short' }));
    const weeklyHadir = last7Days.map(date => records.filter(r => r.date === date && r.status === 'Hadir').length);
    const weeklyIzin = last7Days.map(date => records.filter(r => r.date === date && r.status === 'Izin').length);

    new Chart(document.getElementById('weeklyLineChart'), {
        type: 'line',
        data: {
            labels: weeklyLabels,
            datasets: [{
                label: 'Hadir',
                data: weeklyHadir,
                borderColor: '#2E7D32',
                backgroundColor: 'rgba(46, 125, 50, 0.1)',
                fill: true,
                tension: 0.4
            }, {
                label: 'Izin',
                data: weeklyIzin,
                borderColor: '#FFC107',
                borderDash: [5, 5],
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
    });
});
