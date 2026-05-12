/**
 * Global Web System - Absensi Pramuka
 * Features: Theme, Navigation, Animations, Auto-Active Menu
 */

const PramukaMain = {
    init: function() {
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

        // Sync Name (Global selector)
        const nameTags = document.querySelectorAll('.user-name-sync');
        nameTags.forEach(tag => tag.textContent = user.nama.split(' ')[0]);

        // Sync Photo (Global selector)
        const photoTags = document.querySelectorAll('.user-photo-sync');
        const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.nama)}&background=2E7D32&color=fff`;
        
        photoTags.forEach(tag => {
            tag.src = user.foto || defaultAvatar;
        });
    },

    // 1. Sidebar Management
    sidebar: function() {
        const toggle = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('sidebar');
        
        if (toggle && sidebar) {
            toggle.addEventListener('click', (e) => {
                e.stopPropagation();
                sidebar.classList.toggle('active');
            });

            // Close sidebar when clicking outside on mobile
            document.addEventListener('click', (e) => {
                if (window.innerWidth <= 992 && 
                    !sidebar.contains(e.target) && 
                    sidebar.classList.contains('active')) {
                    sidebar.classList.remove('active');
                }
            });
        }
    },

    // 2. Dark Mode Management
    theme: function() {
        const currentTheme = localStorage.getItem('theme') || 'light';
        if (currentTheme === 'dark') document.body.classList.add('dark-mode');

        // Create Floating Theme Toggle (Optional UI addition)
        const btn = document.createElement('button');
        btn.innerHTML = currentTheme === 'dark' ? '<i class="bi bi-sun-fill"></i>' : '<i class="bi bi-moon-stars-fill"></i>';
        btn.className = 'btn-theme-toggle shadow-lg';
        document.body.appendChild(btn);

        btn.addEventListener('click', () => {
            const isDark = document.body.classList.toggle('dark-mode');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            btn.innerHTML = isDark ? '<i class="bi bi-sun-fill"></i>' : '<i class="bi bi-moon-stars-fill"></i>';
        });
    },

    // 3. Auto-Active Menu Highlighting
    activeMenu: function() {
        const currentPath = window.location.pathname.split('/').pop();
        const links = document.querySelectorAll('.sidebar-menu a');

        links.forEach(link => {
            const linkPath = link.getAttribute('href');
            if (linkPath === currentPath) {
                // Remove other active classes
                links.forEach(l => l.classList.remove('active'));
                // Add to current
                link.classList.add('active');
            }
        });
    },

    // 4. Scroll Reveal Animations
    scrollAnimations: function() {
        const observerOptions = {
            threshold: 0.1
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-active');
                }
            });
        }, observerOptions);

        // Targeted elements for scroll reveal
        document.querySelectorAll('.card, .stat-card-inner, .announcement-item').forEach(el => {
            el.classList.add('reveal-item');
            observer.observe(el);
        });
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
            // If identity or session changes, sync immediately
            if (e.key === 'currentUser' || e.key === 'users') {
                this.syncIdentity();
            }
            
            // Optional: Auto-reload if critical data changes to ensure UI consistency
            // if (['announcements', 'attendance_records'].includes(e.key)) {
            //    location.reload(); 
            // }
        });
    }
};

// CSS Injection for Dark Mode & Reveal
const globalStyles = document.createElement('style');
globalStyles.innerHTML = `
    /* Dark Mode Tokens */
    body.dark-mode {
        background-color: #0f172a;
        color: #f8fafc;
    }
    body.dark-mode .card, 
    body.dark-mode .top-navbar,
    body.dark-mode .modal-content {
        background-color: #1e293b;
        color: #f8fafc;
        border-color: #334155;
    }
    body.dark-mode .text-muted { color: #94a3b8 !important; }
    body.dark-mode .form-control, body.dark-mode .form-select {
        background-color: #0f172a;
        border-color: #334155;
        color: white;
    }

    /* Floating Toggle */
    .btn-theme-toggle {
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        border: none;
        background: var(--p-green);
        color: white;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        transition: 0.3s;
    }
    .btn-theme-toggle:hover { transform: scale(1.1); background: var(--p-dark); }

    /* Reveal Animations */
    .reveal-item {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .reveal-active {
        opacity: 1;
        transform: translateY(0);
    }
`;
document.head.appendChild(globalStyles);

// Launch
document.addEventListener('DOMContentLoaded', () => PramukaMain.init());
