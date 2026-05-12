/**
 * Admin Statistics Engine - Advanced Analytics
 * Features: Circular Progress, Multi-chart analysis
 */

document.addEventListener('DOMContentLoaded', () => {
    const records = JSON.parse(localStorage.getItem('attendance_records') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const totalSiswa = users.filter(u => u.role === 'siswa').length;

    function renderAnalytics() {
        if (records.length === 0) return;

        // 1. Calculate Percentages
        const totalLog = records.length;
        const hadirCount = records.filter(r => r.status === 'Hadir').length;
        const izinCount = records.filter(r => r.status === 'Izin').length;
        const alphaCount = records.filter(r => r.status === 'Alpha').length;

        const pCircles = document.querySelectorAll('.percentage-circle');
        if (pCircles.length >= 3) {
            pCircles[0].textContent = Math.round((hadirCount / totalLog) * 100) + '%';
            pCircles[1].textContent = Math.round((izinCount / totalLog) * 100) + '%';
            pCircles[2].textContent = Math.round((alphaCount / totalLog) * 100) + '%';
        }

        // 2. Bar Chart (Monthly)
        const barCtx = document.getElementById('monthlyBarChart');
        if (barCtx) {
            const ctx = barCtx.getContext('2d');
            const gradient = ctx.createLinearGradient(0, 0, 0, 400);
            gradient.addColorStop(0, '#2E7D32');
            gradient.addColorStop(1, '#A5D6A7');

            new Chart(barCtx, {
                type: 'bar',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
                    datasets: [{
                        label: '% Kehadiran',
                        data: [85, 92, 78, 88, 94, 91],
                        backgroundColor: gradient,
                        borderRadius: 15,
                        borderSkipped: false,
                        barThickness: 30
                    }]
                },
                options: { 
                    responsive: true, 
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: { 
                        y: { 
                            beginAtZero: true, 
                            max: 100,
                            grid: { color: 'rgba(0,0,0,0.05)', drawBorder: false },
                            ticks: { callback: v => v + '%' }
                        },
                        x: {
                            grid: { display: false }
                        }
                    } 
                }
            });
        }

        // 3. Pie Chart (Proportion)
        const pieCtx = document.getElementById('statusPieChart');
        if (pieCtx) {
            new Chart(pieCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Hadir', 'Izin', 'Alpha'],
                    datasets: [{
                        data: [hadirCount, izinCount, alphaCount],
                        backgroundColor: ['#2E7D32', '#FFC107', '#E57373'],
                        hoverOffset: 15,
                        borderWidth: 5,
                        borderColor: '#ffffff'
                    }]
                },
                options: { 
                    responsive: true, 
                    maintainAspectRatio: false, 
                    cutout: '70%',
                    plugins: { 
                        legend: { 
                            position: 'bottom',
                            labels: {
                                usePointStyle: true,
                                padding: 25,
                                font: { family: 'Plus Jakarta Sans', weight: 'bold' }
                            }
                        } 
                    } 
                }
            });
        }

        // 4. Weekly Line Chart
        const lineCtx = document.getElementById('weeklyLineChart');
        if (lineCtx) {
            new Chart(lineCtx, {
                type: 'line',
                data: {
                    labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
                    datasets: [
                        {
                            label: 'Hadir',
                            data: [12, 19, 15, 17, 22, 20],
                            borderColor: '#2E7D32',
                            backgroundColor: 'rgba(46, 125, 50, 0.1)',
                            fill: true,
                            tension: 0.4,
                            pointRadius: 5,
                            pointBackgroundColor: '#2E7D32'
                        },
                        {
                            label: 'Izin',
                            data: [2, 1, 4, 2, 3, 2],
                            borderColor: '#FFC107',
                            backgroundColor: 'transparent',
                            tension: 0.4,
                            pointRadius: 5,
                            pointBackgroundColor: '#FFC107'
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { grid: { color: 'rgba(0,0,0,0.05)' } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }
    }

    renderAnalytics();
});
