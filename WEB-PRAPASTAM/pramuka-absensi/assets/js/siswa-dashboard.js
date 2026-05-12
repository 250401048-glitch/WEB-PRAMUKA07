/**
 * Student Dashboard Engine
 * Features: Personalized Feed, Activity Tracking, Identity Sync
 */

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user || user.role !== 'siswa') {
        // window.location.href = '../login.html';
        return;
    }

    // 1. Render Personal Stats
    function updatePersonalStats() {
        const records = JSON.parse(localStorage.getItem('attendance_records') || '[]');
        const myRecords = records.filter(r => r.userId === user.nomor);
        
        const hadir = myRecords.filter(r => r.status === 'Hadir').length;
        const izin = myRecords.filter(r => r.status === 'Izin').length;
        const total = myRecords.length;
        const ratio = total > 0 ? Math.round((hadir / total) * 100) : 0;

        if(document.getElementById('statHadir')) document.getElementById('statHadir').textContent = hadir;
        if(document.getElementById('statIzin')) document.getElementById('statIzin').textContent = izin;
        if(document.getElementById('statRatio')) document.getElementById('statRatio').textContent = ratio + '%';
        if(document.getElementById('bannerName')) document.getElementById('bannerName').textContent = user.nama.split(' ')[0];
    }

    // 2. Render Shared Feeds (Announcements & Achievements)
    function renderFeeds() {
        const ann = JSON.parse(localStorage.getItem('announcements') || '[]');
        const ach = JSON.parse(localStorage.getItem('prestasi_items') || '[]');
        
        const infoFeed = document.getElementById('studentInfoFeed');
        const achFeed = document.getElementById('studentAchieveFeed');

        // Announcements Feed
        if (infoFeed) {
            if (ann.length === 0) {
                infoFeed.innerHTML = '<div class="alert alert-light border-0 shadow-sm rounded-4">Belum ada pengumuman hari ini.</div>';
            } else {
                infoFeed.innerHTML = ann.slice(0, 2).map(item => `
                    <div class="card p-3 border-0 shadow-sm rounded-4 mb-3 border-start border-4 border-pramuka">
                        <h6 class="fw-bold mb-1 small">${item.judul}</h6>
                        <p class="small text-muted mb-0 text-truncate">${item.pesan}</p>
                    </div>
                `).join('');
            }
        }

        // Achievements Feed
        if (achFeed) {
            if (ach.length === 0) {
                achFeed.innerHTML = '<div class="col-12"><small class="text-muted">Belum ada prestasi terbaru.</small></div>';
            } else {
                achFeed.innerHTML = ach.slice(0, 2).map(item => `
                    <div class="col-6">
                        <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
                            <img src="${item.foto}" style="height: 100px; object-fit: cover;">
                            <div class="p-2">
                                <h6 class="fw-bold mb-0" style="font-size: 0.75rem;">${item.judul}</h6>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        }
    }

    updatePersonalStats();
    renderFeeds();
});
