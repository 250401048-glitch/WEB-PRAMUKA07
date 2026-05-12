/**
 * Pramuka Main System v2.1
 * Features: Robust Sidebar, Global Identity, Theme Persistence
 */

const PramukaMain = {
    init: function() {
        if (typeof PramukaDB !== 'undefined') PramukaDB.init();
        this.sidebar();
        this.theme();
        this.activeMenu();
        this.scrollAnimations();
        this.responsive();
        this.syncIdentity();
        this.storageSync();
    },

    // 0. Identity Sync (Across all pages)
    syncIdentity: function() {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (!user) return;

        // Sync Name (First Name)
        document.querySelectorAll('.user-name-sync').forEach(tag => {
            tag.textContent = user.nama.split(' ')[0];
        });

        // Sync Full Name
        document.querySelectorAll('.user-fullname-sync').forEach(tag => {
            tag.textContent = user.nama;
        });

        // Sync Photo
        const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.nama)}&background=2E7D32&color=fff`;
        document.querySelectorAll('.user-photo-sync').forEach(tag => {
            tag.src = user.foto || defaultAvatar;
        });
    },

    // 1. Sidebar Management
    sidebar: function() {
        const toggle  = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('sidebar');
        if (!toggle || !sidebar) return;

        // Inject backdrop once
        let backdrop = document.getElementById('sidebarBackdrop');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'sidebarBackdrop';
            backdrop.className = 'sidebar-backdrop';
            document.body.appendChild(backdrop);
        }

        const openSidebar  = () => { sidebar.classList.add('active');  backdrop.classList.add('active'); };
        const closeSidebar = () => { sidebar.classList.remove('active'); backdrop.classList.remove('active'); };

        toggle.addEventListener('click', () => {
            sidebar.classList.contains('active') ? closeSidebar() : openSidebar();
        });

        backdrop.addEventListener('click', closeSidebar);

        // Close on nav link click (mobile UX)
        sidebar.querySelectorAll('.sidebar-menu a').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 992) closeSidebar();
            });
        });
    },

    // 2. Active Menu Highlighter
    activeMenu: function() {
        const currentPath = window.location.pathname;
        const pageName = currentPath.split('/').pop();
        
        document.querySelectorAll('.sidebar-menu a').forEach(link => {
            const linkHref = link.getAttribute('href');
            if (linkHref === pageName) {
                link.classList.add('active');
            }
        });
    },

    // 3. Simple Theme Management
    theme: function() {
        const isDark = localStorage.getItem('theme_dark') === 'true';
        if (isDark) document.body.classList.add('dark-mode');
    },

    // 4. Scroll Reveal Animations
    scrollAnimations: function() {
        const reveals = document.querySelectorAll('.animate-fade-in');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        });
        reveals.forEach(el => observer.observe(el));
    },

    // 5. Responsive Helper
    responsive: function() {
        window.addEventListener('resize', () => {
            const sidebar = document.getElementById('sidebar');
            if (window.innerWidth > 992 && sidebar) {
                sidebar.classList.remove('active');
            }
        });
    },

    // 6. Real-time Storage Sync
    storageSync: function() {
        window.addEventListener('storage', (e) => {
            if (['currentUser', 'users'].includes(e.key)) {
                this.syncIdentity();
            }
        });
    }
};

document.addEventListener('DOMContentLoaded', () => PramukaMain.init());
window.PramukaMain = PramukaMain;
