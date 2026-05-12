/**
 * PramukaDB v3.2 - Ultra-Fast Sync Engine
 * Features: Background Sync, Non-blocking fetches
 */

window.PramukaDB = (function () {
    let _gun = null;
    let _ready = false;
    let _readyCallbacks = [];

    function _onReady(fn) {
        if (_ready) fn();
        else _readyCallbacks.push(fn);
    }

    function _fireReady() {
        _ready = true;
        _readyCallbacks.forEach(fn => fn());
        _readyCallbacks = [];
        document.dispatchEvent(new Event('pramukaDBReady'));
    }

    async function init() {
        if (_gun) return;
        try {
            _gun = Gun([
                'https://gun-manhattan.herokuapp.com/gun',
                'https://relay.peer.ooo/gun'
            ]).get('prapastam_v1_main_db');
            
            // Non-blocking sync
            _gun.get('users').map().on((data) => {
                if (data && data.nomor) {
                    const users = JSON.parse(localStorage.getItem('users') || '[]');
                    const idx = users.findIndex(u => u.nomor === data.nomor);
                    if (idx >= 0) users[idx] = { ...users[idx], ...data };
                    else users.push(data);
                    localStorage.setItem('users', JSON.stringify(users));
                    document.dispatchEvent(new CustomEvent('usersSynced', { detail: users }));
                }
            });

            _fireReady();
        } catch (e) {
            _fireReady();
        }
    }

    async function getUsers() {
        // Always return local immediately to avoid blocking
        return JSON.parse(localStorage.getItem('users') || '[]');
    }

    async function saveUser(user) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const idx = users.findIndex(u => u.nomor === user.nomor || u.email === user.email);
        if (idx >= 0) users[idx] = { ...users[idx], ...user };
        else users.push(user);
        localStorage.setItem('users', JSON.stringify(users));

        const safeId = (user.nomor || user.email).replace(/[^a-zA-Z0-9]/g, '_');
        _gun.get('users').get(safeId).put(user);
        return user;
    }

    async function addAttendance(record) {
        const recs = JSON.parse(localStorage.getItem('attendance_records') || '[]');
        recs.push(record);
        localStorage.setItem('attendance_records', JSON.stringify(recs));
        _gun.get('attendance').get(record.id).put(record);
        return record;
    }

    async function getAttendance() {
        return JSON.parse(localStorage.getItem('attendance_records') || '[]');
    }

    function onAttendanceChange(callback) {
        _gun.get('attendance').map().on((data) => {
            if (data && data.id) {
                const recs = JSON.parse(localStorage.getItem('attendance_records') || '[]');
                const idx = recs.findIndex(r => r.id === data.id);
                if (idx === -1) recs.push(data);
                else recs[idx] = data;
                localStorage.setItem('attendance_records', JSON.stringify(recs));
                callback(recs);
            }
        });
    }

    return {
        init, onReady: _onReady,
        getUsers, saveUser,
        getAttendance, addAttendance, onAttendanceChange,
        getCoachAttendance: async () => JSON.parse(localStorage.getItem('coach_attendance') || '[]'),
        getSessionOpen: async () => localStorage.getItem('attendance_session_open') === 'true',
        setSessionOpen: async (isOpen) => {
            localStorage.setItem('attendance_session_open', isOpen ? 'true' : 'false');
            _gun.get('settings').get('session').put({ isOpen });
        },
        onSessionChange: (cb) => _gun.get('settings').get('session').on(d => cb(d ? d.isOpen : false))
    };
})();
