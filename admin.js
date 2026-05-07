document.addEventListener('DOMContentLoaded', () => {

    // ===== ADMIN EMAILS =====
    const ADMIN_EMAILS_KEY = 'sg_admin_emails';
    const ADMIN_PASS_KEY   = 'sg_admin_pass';
    const ADMIN_SESSION_KEY = 'sg_admin_session';
    const DEFAULT_PASS = 'sgadmin99';

    function getAdminEmails() {
        try {
            const saved = localStorage.getItem(ADMIN_EMAILS_KEY);
            if (saved) return JSON.parse(saved);
        } catch(e) {}
        return ['samigamerz99@gamil.com'];
    }
    function saveAdminEmails(arr) { localStorage.setItem(ADMIN_EMAILS_KEY, JSON.stringify(arr)); }
    function getAdminPass() { return localStorage.getItem(ADMIN_PASS_KEY) || DEFAULT_PASS; }
    function saveAdminPass(p) { localStorage.setItem(ADMIN_PASS_KEY, p); }

    // ===== STORAGE KEYS =====
    const GAMES_KEY = 'sg_admin_games';
    const NOTIFS_KEY = 'sg_admin_sent_notifs';
    const SETTINGS_KEY = 'sg_admin_settings';
    const COMMENTS_KEY = 'sg_admin_comments';

    function getGames() { try { return JSON.parse(localStorage.getItem(GAMES_KEY)) || []; } catch(e) { return []; } }
    function saveGames(arr) { localStorage.setItem(GAMES_KEY, JSON.stringify(arr)); }
    function getSentNotifs() { try { return JSON.parse(localStorage.getItem(NOTIFS_KEY)) || []; } catch(e) { return []; } }
    function saveSentNotifs(arr) { localStorage.setItem(NOTIFS_KEY, JSON.stringify(arr)); }
    function getSettings() { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch(e) { return {}; } }
    function saveSettings(data) { const ex = getSettings(); localStorage.setItem(SETTINGS_KEY, JSON.stringify(Object.assign({}, ex, data))); }
    function getComments() { try { return JSON.parse(localStorage.getItem(COMMENTS_KEY)) || []; } catch(e) { return []; } }
    function saveComments(arr) { localStorage.setItem(COMMENTS_KEY, JSON.stringify(arr)); }

    // ===== TOAST =====
    const toastEl = document.getElementById('admin-toast');
    function showToast(msg, type = 'success') {
        toastEl.innerHTML = (type === 'success' ? '<i class="fas fa-check-circle" style="color:#2ed573"></i> ' : '<i class="fas fa-exclamation-circle" style="color:#ff416c"></i> ') + msg;
        toastEl.className = 'admin-toast show ' + type;
        clearTimeout(toastEl._t);
        toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 3200);
    }

    // ===== LOGIN =====
    const loginScreen = document.getElementById('admin-login-screen');
    const adminPanel = document.getElementById('admin-panel');
    const loginErr = document.getElementById('login-err');
    let currentAdminUser = null;

    function showPanel(user) {
        currentAdminUser = user;
        loginScreen.style.display = 'none';
        adminPanel.style.display = 'flex';
        document.getElementById('topbar-user').textContent = user.email || '';
        document.getElementById('admin-account-info').innerHTML =
            '<strong>Email:</strong> ' + (user.email || '—') + '<br><strong>Status:</strong> <span style="color:#2ed573">Admin</span>';
        loadSettings();
        loadDashboard();
        loadGamesSection();
        loadNotifHistory();
        loadComments();
    }

    function doLogin() {
        const email = document.getElementById('admin-email').value.trim();
        const password = document.getElementById('admin-password').value;
        loginErr.style.display = 'none';

        if (!email || !password) {
            loginErr.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please enter email and password.';
            loginErr.style.display = 'flex';
            return;
        }

        const admins = getAdminEmails();
        if (!admins.map(e => e.toLowerCase()).includes(email.toLowerCase())) {
            loginErr.innerHTML = '<i class="fas fa-ban"></i> Access denied. This email is not an admin.';
            loginErr.style.display = 'flex';
            return;
        }

        if (password !== getAdminPass()) {
            loginErr.innerHTML = '<i class="fas fa-lock"></i> Incorrect password.';
            loginErr.style.display = 'flex';
            return;
        }

        // Save session
        sessionStorage.setItem(ADMIN_SESSION_KEY, email);
        showPanel({ email });
    }

    document.getElementById('btn-admin-login').addEventListener('click', doLogin);
    document.getElementById('admin-password').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });

    // Auto-restore session
    const savedSession = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (savedSession) {
        const admins = getAdminEmails();
        if (admins.map(e => e.toLowerCase()).includes(savedSession.toLowerCase())) {
            showPanel({ email: savedSession });
        }
    }

    // Logout
    document.getElementById('admin-logout').addEventListener('click', async () => {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        try { await firebase.auth().signOut(); } catch(e) {}
        loginScreen.style.display = 'flex';
        adminPanel.style.display = 'none';
    });

    // ===== SIDEBAR NAVIGATION =====
    const snavBtns = document.querySelectorAll('.snav-btn');
    const sections = document.querySelectorAll('.admin-section');
    const topbarTitle = document.getElementById('topbar-title');
    const adminSidebar = document.getElementById('admin-sidebar');

    snavBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            snavBtns.forEach(b => b.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            btn.classList.add('active');
            const sec = document.getElementById('section-' + btn.dataset.section);
            if (sec) sec.classList.add('active');
            topbarTitle.textContent = btn.textContent.trim();
            // Load section data
            if (btn.dataset.section === 'users') loadUsersSection();
            if (btn.dataset.section === 'comments') loadComments();
            if (btn.dataset.section === 'home-games') renderHomeGamesAdmin();
            if (btn.dataset.section === 'store-page') renderStorePage();
            // Close mobile sidebar
            adminSidebar.classList.remove('mobile-open');
        });
    });

    // Mobile sidebar toggle
    document.getElementById('sidebar-toggle').addEventListener('click', () => {
        adminSidebar.classList.toggle('mobile-open');
    });

    // ===== DASHBOARD =====
    function loadDashboard() {
        const games = getGames();
        const notifs = getSentNotifs();
        const comments = getComments();
        document.getElementById('dash-games-count').textContent = games.length;
        document.getElementById('dash-notifs-count').textContent = notifs.length;
        document.getElementById('dash-comments-count').textContent = comments.length;
        document.getElementById('dash-users-count').textContent = '—';

        // Recent games
        const recentGames = document.getElementById('dash-recent-games');
        if (games.length === 0) {
            recentGames.innerHTML = '<div class="empty-state"><i class="fas fa-gamepad"></i><p>No games yet</p></div>';
        } else {
            recentGames.innerHTML = games.slice(-5).reverse().map(g => `
                <div style="display:flex;align-items:center;gap:0.8rem;padding:0.7rem 0;border-bottom:1px solid rgba(255,255,255,0.04);">
                    <div class="game-cover-thumb">${g.cover ? `<img src="${g.cover}" alt="">` : '<i class="fas fa-gamepad"></i>'}</div>
                    <div>
                        <div style="font-size:0.88rem;font-weight:700;">${g.title}</div>
                        <div style="font-size:0.75rem;color:var(--muted);">${g.genre || ''} &bull; <span class="status-badge ${g.status}">${g.status}</span></div>
                    </div>
                </div>`).join('');
        }

        // Users from Firestore
        try {
            const db = firebase.firestore();
            db.collection('users').get().then(snap => {
                document.getElementById('dash-users-count').textContent = snap.size;
                const recentUsers = document.getElementById('dash-recent-users');
                if (snap.size === 0) {
                    recentUsers.innerHTML = '<div class="empty-state"><i class="fas fa-user"></i><p>No users yet</p></div>';
                } else {
                    let html = '';
                    let count = 0;
                    snap.forEach(doc => {
                        if (count >= 5) return;
                        const d = doc.data();
                        const name = d.displayName || doc.id.slice(0,8);
                        const initials = name.slice(0,2).toUpperCase();
                        html += `<div style="display:flex;align-items:center;gap:0.8rem;padding:0.7rem 0;border-bottom:1px solid rgba(255,255,255,0.04);">
                            <div class="user-avatar-sm">${d.customAvatar ? `<img src="${d.customAvatar}" alt="">` : initials}</div>
                            <div>
                                <div style="font-size:0.88rem;font-weight:700;">${name}</div>
                                <div style="font-size:0.75rem;color:var(--muted);">${d.bio ? d.bio.slice(0,40)+'...' : 'No bio'}</div>
                            </div>
                        </div>`;
                        count++;
                    });
                    recentUsers.innerHTML = html;
                }
            }).catch(() => {});
        } catch(e) {}
    }

    // ===== GAMES =====
    let editingGameId = null;

    function loadGamesSection() {
        renderGamesTable();
    }

    function renderGamesTable(filter = '') {
        const games = getGames();
        const grid = document.getElementById('admin-games-grid');
        const emptyEl = document.getElementById('games-empty');
        const filtered = games.filter(g => g.title.toLowerCase().includes(filter.toLowerCase()) || (g.genre || '').toLowerCase().includes(filter.toLowerCase()));

        if (filtered.length === 0) {
            grid.innerHTML = '';
            emptyEl.style.display = 'flex';
        } else {
            emptyEl.style.display = 'none';
            grid.innerHTML = filtered.map(g => `
                <div class="admin-game-card">
                    <div class="agc-cover">
                        ${g.cover ? `<img src="${g.cover}" alt="${g.title}">` : '<div class="agc-cover-placeholder"><i class="fas fa-gamepad"></i></div>'}
                        ${g.logo ? `<div class="agc-logo"><img src="${g.logo}" alt="logo"></div>` : ''}
                        <span class="agc-status status-badge ${g.status}">${g.status}</span>
                    </div>
                    <div class="agc-body">
                        <div class="agc-title">${g.title}</div>
                        <div class="agc-meta">
                            <span><i class="fas fa-layer-group"></i> ${g.genre || '—'}</span>
                            <span><i class="fas fa-tag"></i> ${g.price || 'Free'}</span>
                        </div>
                        ${g.platform ? `<div class="agc-platform"><i class="fas fa-desktop"></i> ${g.platform}</div>` : ''}
                        <div class="agc-actions">
                            <button class="btn-edit-row" onclick="editGame('${g.id}')"><i class="fas fa-pen"></i> Edit</button>
                            <button class="btn-del-row" onclick="deleteGame('${g.id}')"><i class="fas fa-trash"></i> Delete</button>
                        </div>
                    </div>
                </div>`).join('');
        }
        document.getElementById('dash-games-count').textContent = games.length;
    }

    document.getElementById('games-search').addEventListener('input', e => renderGamesTable(e.target.value));

    // Add game button
    document.getElementById('btn-add-game').addEventListener('click', () => {
        editingGameId = null;
        document.getElementById('game-modal-title').innerHTML = '<i class="fas fa-plus"></i> Add New Game';
        clearGameForm();
        openModal('game-modal-overlay');
    });

    // ===== DYNAMIC IMAGE LIST =====
    function addImageRow(url = '') {
        const list = document.getElementById('gm-images-list');
        const count = list.querySelectorAll('.dynamic-item').length;
        if (count >= 5) { showToast('Maximum 5 images allowed.', 'error'); return; }
        const div = document.createElement('div');
        div.className = 'dynamic-item';
        div.innerHTML = `<input type="url" class="gm-img-url" placeholder="Image URL ${count + 1}..."><button type="button" class="btn-remove-dynamic"><i class="fas fa-times"></i></button>`;
        div.querySelector('.btn-remove-dynamic').addEventListener('click', () => div.remove());
        if (url) div.querySelector('input').value = url;
        list.appendChild(div);
    }
    document.getElementById('btn-add-image').addEventListener('click', () => addImageRow());
    document.getElementById('gm-images-list').querySelector('.btn-remove-dynamic').addEventListener('click', function() { this.closest('.dynamic-item').remove(); });

    // ===== DYNAMIC BUNDLES =====
    function addBundleRow(bundle = {}) {
        const list = document.getElementById('gm-bundles-list');
        const div = document.createElement('div');
        div.className = 'bundle-item';
        div.innerHTML = `
            <div class="bundle-fields">
                <input type="text" class="bundle-name" placeholder="Bundle name (e.g. Standard Edition)" value="${bundle.name || ''}">
                <input type="text" class="bundle-price" placeholder="Price (e.g. ₹999 / Free)" value="${bundle.price || ''}">
                <input type="text" class="bundle-includes" placeholder="Includes (e.g. Base Game + DLC)" value="${bundle.includes || ''}" style="grid-column:1/-1;">
            </div>
            <button type="button" class="btn-remove-dynamic" style="margin-top:4px;"><i class="fas fa-times"></i></button>`;
        div.querySelector('.btn-remove-dynamic').addEventListener('click', () => div.remove());
        list.appendChild(div);
    }
    document.getElementById('btn-add-bundle').addEventListener('click', () => addBundleRow());

    // ===== DYNAMIC EVENTS =====
    function addEventRow(ev = {}) {
        const list = document.getElementById('gm-events-list');
        const div = document.createElement('div');
        div.className = 'dynamic-item event-item';
        div.innerHTML = `
            <div class="event-inputs">
                <input type="text" class="gm-event-title" placeholder="Event/Announcement title..." value="${ev.title || ''}">
                <textarea class="gm-event-desc" rows="2" placeholder="Event description...">${ev.desc || ''}</textarea>
            </div>
            <button type="button" class="btn-remove-dynamic"><i class="fas fa-times"></i></button>`;
        div.querySelector('.btn-remove-dynamic').addEventListener('click', () => div.remove());
        list.appendChild(div);
    }
    document.getElementById('btn-add-event').addEventListener('click', () => addEventRow());
    document.getElementById('gm-events-list').querySelector('.btn-remove-dynamic').addEventListener('click', function() { this.closest('.dynamic-item').remove(); });

    // ===== COLLECT FORM DATA =====
    function collectGameFormData() {
        const tags = [...document.querySelectorAll('input[name="gm-tag"]:checked')].map(c => c.value);
        const genres = [...document.querySelectorAll('input[name="gm-genre"]:checked')].map(c => c.value);
        const platforms = [...document.querySelectorAll('input[name="gm-platform"]:checked')].map(c => c.value);
        const images = [...document.querySelectorAll('.gm-img-url')].map(i => i.value.trim()).filter(Boolean);
        const bundles = [...document.querySelectorAll('.bundle-item')].map(b => ({
            name: b.querySelector('.bundle-name').value.trim(),
            price: b.querySelector('.bundle-price').value.trim(),
            includes: b.querySelector('.bundle-includes').value.trim(),
        })).filter(b => b.name);
        const events = [...document.querySelectorAll('#gm-events-list .dynamic-item')].map(e => ({
            title: e.querySelector('.gm-event-title').value.trim(),
            desc: e.querySelector('.gm-event-desc').value.trim(),
        })).filter(e => e.title);

        return {
            logo: document.getElementById('gm-logo').value.trim(),
            title: document.getElementById('gm-title').value.trim(),
            desc: document.getElementById('gm-desc').value.trim(),
            date: document.getElementById('gm-date').value.trim(),
            status: document.getElementById('gm-status').value,
            price: document.getElementById('gm-price').value.trim(),
            tags,
            genres,
            genre: genres[0] || '',
            platforms,
            platform: platforms.join(', '),
            trailer: document.getElementById('gm-trailer').value.trim(),
            cover: document.getElementById('gm-cover').value.trim(),
            images,
            bundles,
            story: document.getElementById('gm-story').value.trim(),
            events,
            sysreq: {
                min: {
                    os: document.getElementById('sysreq-min-os').value.trim(),
                    cpu: document.getElementById('sysreq-min-cpu').value.trim(),
                    ram: document.getElementById('sysreq-min-ram').value.trim(),
                    gpu: document.getElementById('sysreq-min-gpu').value.trim(),
                    storage: document.getElementById('sysreq-min-storage').value.trim(),
                },
                rec: {
                    os: document.getElementById('sysreq-rec-os').value.trim(),
                    cpu: document.getElementById('sysreq-rec-cpu').value.trim(),
                    ram: document.getElementById('sysreq-rec-ram').value.trim(),
                    gpu: document.getElementById('sysreq-rec-gpu').value.trim(),
                    storage: document.getElementById('sysreq-rec-storage').value.trim(),
                }
            }
        };
    }

    // ===== POPULATE FORM FOR EDIT =====
    function populateGameForm(game) {
        document.getElementById('gm-logo').value = game.logo || '';
        document.getElementById('gm-title').value = game.title || '';
        document.getElementById('gm-desc').value = game.desc || '';
        document.getElementById('gm-date').value = game.date || '';
        document.getElementById('gm-status').value = game.status || 'active';
        document.getElementById('gm-price').value = game.price || '';
        document.getElementById('gm-trailer').value = game.trailer || '';
        document.getElementById('gm-cover').value = game.cover || '';
        document.getElementById('gm-story').value = game.story || '';

        // Tags
        document.querySelectorAll('input[name="gm-tag"]').forEach(cb => {
            cb.checked = (game.tags || []).includes(cb.value);
        });
        // Genres
        document.querySelectorAll('input[name="gm-genre"]').forEach(cb => {
            cb.checked = (game.genres || []).includes(cb.value);
        });
        // Platforms
        document.querySelectorAll('input[name="gm-platform"]').forEach(cb => {
            cb.checked = (game.platforms || []).includes(cb.value);
        });

        // Images
        const imgList = document.getElementById('gm-images-list');
        imgList.innerHTML = '';
        const imgs = game.images && game.images.length ? game.images : [''];
        imgs.forEach(url => {
            const div = document.createElement('div');
            div.className = 'dynamic-item';
            div.innerHTML = `<input type="url" class="gm-img-url" placeholder="Image URL..."><button type="button" class="btn-remove-dynamic"><i class="fas fa-times"></i></button>`;
            div.querySelector('input').value = url;
            div.querySelector('.btn-remove-dynamic').addEventListener('click', () => div.remove());
            imgList.appendChild(div);
        });

        // Bundles
        const bundleList = document.getElementById('gm-bundles-list');
        bundleList.innerHTML = '';
        (game.bundles || []).forEach(b => addBundleRow(b));

        // Events
        const eventList = document.getElementById('gm-events-list');
        eventList.innerHTML = '';
        const evts = game.events && game.events.length ? game.events : [{}];
        evts.forEach(ev => addEventRow(ev));

        // System requirements
        const sr = game.sysreq || {};
        const min = sr.min || {};
        const rec = sr.rec || {};
        document.getElementById('sysreq-min-os').value = min.os || '';
        document.getElementById('sysreq-min-cpu').value = min.cpu || '';
        document.getElementById('sysreq-min-ram').value = min.ram || '';
        document.getElementById('sysreq-min-gpu').value = min.gpu || '';
        document.getElementById('sysreq-min-storage').value = min.storage || '';
        document.getElementById('sysreq-rec-os').value = rec.os || '';
        document.getElementById('sysreq-rec-cpu').value = rec.cpu || '';
        document.getElementById('sysreq-rec-ram').value = rec.ram || '';
        document.getElementById('sysreq-rec-gpu').value = rec.gpu || '';
        document.getElementById('sysreq-rec-storage').value = rec.storage || '';
    }

    window.editGame = function(id) {
        const games = getGames();
        const game = games.find(g => g.id === id);
        if (!game) return;
        editingGameId = id;
        document.getElementById('game-modal-title').innerHTML = '<i class="fas fa-pen"></i> Edit Game';
        populateGameForm(game);
        openModal('game-modal-overlay');
    };

    window.deleteGame = function(id) {
        openConfirm('Delete this game? This cannot be undone.', () => {
            const games = getGames().filter(g => g.id !== id);
            saveGames(games);
            renderGamesTable();
            loadDashboard();
            showToast('Game deleted.');
        });
    };

    function clearGameForm() {
        document.getElementById('gm-logo').value = '';
        document.getElementById('gm-title').value = '';
        document.getElementById('gm-desc').value = '';
        document.getElementById('gm-date').value = '';
        document.getElementById('gm-status').value = 'active';
        document.getElementById('gm-price').value = '';
        document.getElementById('gm-trailer').value = '';
        document.getElementById('gm-cover').value = '';
        document.getElementById('gm-story').value = '';

        document.querySelectorAll('input[name="gm-tag"]').forEach(cb => cb.checked = false);
        document.querySelectorAll('input[name="gm-genre"]').forEach(cb => cb.checked = false);
        document.querySelectorAll('input[name="gm-platform"]').forEach(cb => cb.checked = false);

        const imgList = document.getElementById('gm-images-list');
        imgList.innerHTML = '<div class="dynamic-item"><input type="url" class="gm-img-url" placeholder="Image URL 1..."><button type="button" class="btn-remove-dynamic"><i class="fas fa-times"></i></button></div>';
        imgList.querySelector('.btn-remove-dynamic').addEventListener('click', function() { this.closest('.dynamic-item').remove(); });

        document.getElementById('gm-bundles-list').innerHTML = '';

        const eventList = document.getElementById('gm-events-list');
        eventList.innerHTML = '';
        addEventRow();

        ['sysreq-min-os','sysreq-min-cpu','sysreq-min-ram','sysreq-min-gpu','sysreq-min-storage',
         'sysreq-rec-os','sysreq-rec-cpu','sysreq-rec-ram','sysreq-rec-gpu','sysreq-rec-storage'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
    }

    document.getElementById('game-modal-save').addEventListener('click', () => {
        const gameData = collectGameFormData();
        if (!gameData.title) { showToast('Game title is required.', 'error'); return; }
        if (!gameData.logo) { showToast('Game logo URL is required.', 'error'); return; }

        const games = getGames();
        if (editingGameId) {
            const idx = games.findIndex(g => g.id === editingGameId);
            if (idx !== -1) { games[idx] = Object.assign(games[idx], gameData); }
            showToast('Game updated!');
        } else {
            gameData.id = 'game_' + Date.now();
            games.push(gameData);
            showToast('Game added!');
        }
        saveGames(games);
        closeModal('game-modal-overlay');
        renderGamesTable();
        loadDashboard();

        try {
            const db = firebase.firestore();
            const docId = editingGameId || gameData.id;
            db.collection('games').doc(docId).set(gameData, { merge: true });
        } catch(e) {}
    });

    document.getElementById('game-modal-close').addEventListener('click', () => closeModal('game-modal-overlay'));
    document.getElementById('game-modal-cancel').addEventListener('click', () => closeModal('game-modal-overlay'));

    // ===== USERS =====
    function loadUsersSection() {
        const tbody = document.getElementById('users-tbody');
        const emptyEl = document.getElementById('users-empty');
        const loadingEl = document.getElementById('users-loading');

        tbody.innerHTML = '';
        emptyEl.style.display = 'none';
        loadingEl.style.display = 'flex';

        try {
            const db = firebase.firestore();
            db.collection('users').get().then(snap => {
                loadingEl.style.display = 'none';
                if (snap.size === 0) {
                    emptyEl.style.display = 'flex';
                    document.getElementById('dash-users-count').textContent = '0';
                    return;
                }
                document.getElementById('dash-users-count').textContent = snap.size;
                let rows = [];
                snap.forEach(doc => {
                    const d = doc.data();
                    const uid = doc.id;
                    const name = d.displayName || uid.slice(0,8);
                    const initials = name.slice(0,2).toUpperCase();
                    rows.push({ uid, d, name, initials });
                });
                renderUsersTable(rows);
            }).catch(() => {
                loadingEl.style.display = 'none';
                emptyEl.style.display = 'flex';
            });
        } catch(e) {
            loadingEl.style.display = 'none';
            emptyEl.style.display = 'flex';
        }
    }

    let allUsers = [];

    function renderUsersTable(rows, filter = '') {
        allUsers = rows;
        const tbody = document.getElementById('users-tbody');
        const filtered = rows.filter(r =>
            r.name.toLowerCase().includes(filter.toLowerCase()) ||
            (r.d.bio || '').toLowerCase().includes(filter.toLowerCase())
        );
        tbody.innerHTML = filtered.map(({ uid, d, name, initials }) => `
            <tr>
                <td><div class="user-avatar-sm">${d.customAvatar ? `<img src="${d.customAvatar}" alt="">` : initials}</div></td>
                <td><strong>${name}</strong></td>
                <td style="font-size:0.8rem;color:var(--muted);">${uid.slice(0,16)}...</td>
                <td style="font-size:0.8rem;color:var(--muted);">${d.bio ? d.bio.slice(0,40) + (d.bio.length > 40 ? '...' : '') : '—'}</td>
                <td>
                    <div class="action-btns">
                        <a href="profile.html?uid=${uid}" target="_blank" class="btn-edit-row"><i class="fas fa-eye"></i></a>
                        <button class="btn-del-row" onclick="deleteUserData('${uid}')"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>`).join('');
    }

    document.getElementById('users-search').addEventListener('input', e => renderUsersTable(allUsers, e.target.value));
    document.getElementById('btn-refresh-users').addEventListener('click', loadUsersSection);

    window.deleteUserData = function(uid) {
        openConfirm('Delete this user\'s profile data from Firestore?', async () => {
            try {
                const db = firebase.firestore();
                await db.collection('users').doc(uid).delete();
                showToast('User data deleted.');
                loadUsersSection();
            } catch(e) {
                showToast('Error deleting user.', 'error');
            }
        });
    };

    // ===== COMMENTS =====
    function loadComments() {
        const comments = getComments();
        renderComments(comments);
    }

    function renderComments(comments, filter = '') {
        const listEl = document.getElementById('comments-list');
        const emptyEl = document.getElementById('comments-empty');
        document.getElementById('comments-loading').style.display = 'none';

        // Also try to load from Firestore
        try {
            const db = firebase.firestore();
            db.collection('comments').get().then(snap => {
                const fsComments = [];
                snap.forEach(doc => { fsComments.push(Object.assign({ id: doc.id }, doc.data())); });
                if (fsComments.length > 0) {
                    const all = [...fsComments, ...comments.filter(c => !fsComments.find(f => f.id === c.id))];
                    saveComments(all);
                    renderCommentsList(all, filter);
                    document.getElementById('dash-comments-count').textContent = all.length;
                }
            }).catch(() => {});
        } catch(e) {}

        renderCommentsList(comments, filter);
    }

    function renderCommentsList(comments, filter = '') {
        const listEl = document.getElementById('comments-list');
        const emptyEl = document.getElementById('comments-empty');
        const filtered = comments.filter(c =>
            (c.text || c.comment || '').toLowerCase().includes(filter.toLowerCase()) ||
            (c.author || c.name || '').toLowerCase().includes(filter.toLowerCase())
        );

        if (filtered.length === 0) {
            listEl.innerHTML = '';
            emptyEl.style.display = 'flex';
        } else {
            emptyEl.style.display = 'none';
            listEl.innerHTML = filtered.map(c => {
                const author = c.author || c.name || 'Anonymous';
                const text = c.text || c.comment || '';
                const game = c.game || c.gameName || '';
                const date = c.date || c.createdAt || '';
                const initials = author.slice(0,2).toUpperCase();
                return `<div class="comment-item" data-id="${c.id}">
                    <div class="comment-avatar">${c.avatar ? `<img src="${c.avatar}" alt="">` : initials}</div>
                    <div class="comment-body">
                        <div class="comment-meta">
                            <span class="comment-author">${author}</span>
                            ${game ? `<span class="comment-game">${game}</span>` : ''}
                            ${date ? `<span class="comment-date">${date}</span>` : ''}
                        </div>
                        <div class="comment-text">${text}</div>
                    </div>
                    <button class="btn-del-comment" onclick="deleteComment('${c.id}')"><i class="fas fa-trash"></i></button>
                </div>`;
            }).join('');
        }
        document.getElementById('dash-comments-count').textContent = comments.length;
    }

    document.getElementById('comments-search').addEventListener('input', e => {
        renderCommentsList(getComments(), e.target.value);
    });

    window.deleteComment = function(id) {
        openConfirm('Delete this comment?', async () => {
            const comments = getComments().filter(c => c.id !== id);
            saveComments(comments);
            renderCommentsList(comments);
            try {
                const db = firebase.firestore();
                await db.collection('comments').doc(id).delete();
            } catch(e) {}
            showToast('Comment deleted.');
        });
    };

    document.getElementById('btn-clear-all-comments').addEventListener('click', () => {
        openConfirm('Delete ALL comments? This cannot be undone.', () => {
            saveComments([]);
            renderCommentsList([]);
            showToast('All comments cleared.');
        });
    });

    // ===== NOTIFICATIONS =====
    let selectedNotifType = 'event';

    document.querySelectorAll('.notif-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.notif-type-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedNotifType = btn.dataset.type;
        });
    });

    function loadNotifHistory() {
        const notifs = getSentNotifs();
        renderNotifHistory(notifs);
    }

    function renderNotifHistory(notifs) {
        const listEl = document.getElementById('notif-sent-list');
        const emptyEl = document.getElementById('notifs-sent-empty');
        if (notifs.length === 0) {
            listEl.innerHTML = '';
            emptyEl.style.display = 'flex';
        } else {
            emptyEl.style.display = 'none';
            listEl.innerHTML = notifs.slice().reverse().map(n => `
                <div class="notif-sent-item">
                    <div><span class="nsi-type ${n.type}">${n.type.toUpperCase()}</span></div>
                    <div class="nsi-title">${n.title}</div>
                    <div class="nsi-desc">${n.desc}</div>
                    <div class="nsi-date"><i class="fas fa-clock"></i> Sent: ${n.sentAt}</div>
                    <button class="btn-del-nsi" onclick="deleteNotif('${n.id}')"><i class="fas fa-times"></i></button>
                </div>`).join('');
        }
        document.getElementById('dash-notifs-count').textContent = notifs.length;
    }

    document.getElementById('btn-send-notif').addEventListener('click', async () => {
        const title = document.getElementById('notif-title-input').value.trim();
        const desc = document.getElementById('notif-desc-input').value.trim();
        const date = document.getElementById('notif-date-input').value.trim();

        if (!title || !desc) { showToast('Title and description are required.', 'error'); return; }

        const notif = {
            id: 'notif_' + Date.now(),
            type: selectedNotifType,
            title,
            desc,
            date: date || new Date().toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' }),
            sentAt: new Date().toLocaleString('en-US', { month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit' })
        };

        // Save to Firestore notifications collection (user profiles load from here)
        try {
            const db = firebase.firestore();
            await db.collection('notifications').doc(notif.id).set(notif);
        } catch(e) {}

        const notifs = getSentNotifs();
        notifs.push(notif);
        saveSentNotifs(notifs);
        renderNotifHistory(notifs);

        document.getElementById('notif-title-input').value = '';
        document.getElementById('notif-desc-input').value = '';
        document.getElementById('notif-date-input').value = '';
        showToast('Notification sent to all users!');
    });

    window.deleteNotif = function(id) {
        const notifs = getSentNotifs().filter(n => n.id !== id);
        saveSentNotifs(notifs);
        renderNotifHistory(notifs);
        try { firebase.firestore().collection('notifications').doc(id).delete(); } catch(e) {}
        showToast('Notification removed.');
    };

    document.getElementById('btn-clear-notifs').addEventListener('click', () => {
        openConfirm('Clear all sent notification history?', () => {
            saveSentNotifs([]);
            renderNotifHistory([]);
            showToast('Notification history cleared.');
        });
    });

    // ===== SETTINGS =====
    function loadSettings() {
        const s = getSettings();
        if (s.siteName) document.getElementById('setting-site-name').value = s.siteName;
        if (s.tagline) document.getElementById('setting-tagline').value = s.tagline;
        if (s.discord) document.getElementById('setting-discord').value = s.discord;
        if (s.twitter) document.getElementById('setting-twitter').value = s.twitter;
        if (s.banner) document.getElementById('setting-banner').value = s.banner;
        if (s.bannerColor) { document.getElementById('setting-banner-color').value = s.bannerColor; document.getElementById('banner-color-val').textContent = s.bannerColor; }
        if (s.heroVideo) document.getElementById('setting-hero-video').value = s.heroVideo;
        if (s.maintenance !== undefined) document.getElementById('toggle-maintenance').checked = s.maintenance;
        if (s.registrations !== undefined) document.getElementById('toggle-registrations').checked = s.registrations;
        if (s.commentsEnabled !== undefined) document.getElementById('toggle-comments').checked = s.commentsEnabled;
        if (s.storeVisible !== undefined) document.getElementById('toggle-store').checked = s.storeVisible;
        const admins = getAdminEmails();
        document.getElementById('setting-admin-emails').value = admins.join('\n');
    }

    document.getElementById('setting-banner-color').addEventListener('input', e => {
        document.getElementById('banner-color-val').textContent = e.target.value;
    });

    document.getElementById('btn-save-general').addEventListener('click', () => {
        saveSettings({
            siteName: document.getElementById('setting-site-name').value,
            tagline: document.getElementById('setting-tagline').value,
            discord: document.getElementById('setting-discord').value,
            twitter: document.getElementById('setting-twitter').value,
        });
        try { firebase.firestore().collection('settings').doc('general').set(getSettings(), { merge: true }); } catch(e) {}
        showToast('General settings saved!');
    });

    document.getElementById('btn-save-toggles').addEventListener('click', () => {
        saveSettings({
            maintenance: document.getElementById('toggle-maintenance').checked,
            registrations: document.getElementById('toggle-registrations').checked,
            commentsEnabled: document.getElementById('toggle-comments').checked,
            storeVisible: document.getElementById('toggle-store').checked,
        });
        try { firebase.firestore().collection('settings').doc('controls').set(getSettings(), { merge: true }); } catch(e) {}
        showToast('Site controls saved!');
    });

    document.getElementById('btn-save-appearance').addEventListener('click', () => {
        saveSettings({
            banner: document.getElementById('setting-banner').value,
            bannerColor: document.getElementById('setting-banner-color').value,
            heroVideo: document.getElementById('setting-hero-video').value,
        });
        try { firebase.firestore().collection('settings').doc('appearance').set(getSettings(), { merge: true }); } catch(e) {}
        showToast('Appearance settings saved!');
    });

    document.getElementById('btn-save-admins').addEventListener('click', () => {
        const raw = document.getElementById('setting-admin-emails').value;
        const admins = raw.split('\n').map(e => e.trim()).filter(Boolean);
        if (admins.length === 0) { showToast('At least one admin email required.', 'error'); return; }
        saveAdminEmails(admins);
        showToast('Admin list saved!');
    });

    document.getElementById('btn-save-pass').addEventListener('click', () => {
        const np = document.getElementById('setting-new-pass').value;
        const cp = document.getElementById('setting-confirm-pass').value;
        if (!np || np.length < 6) { showToast('Password must be at least 6 characters.', 'error'); return; }
        if (np !== cp) { showToast('Passwords do not match.', 'error'); return; }
        saveAdminPass(np);
        document.getElementById('setting-new-pass').value = '';
        document.getElementById('setting-confirm-pass').value = '';
        showToast('Admin password updated!');
    });

    // ===== MODAL HELPERS =====
    function openModal(id) { document.getElementById(id).classList.add('open'); document.body.style.overflow = 'hidden'; }
    function closeModal(id) { document.getElementById(id).classList.remove('open'); document.body.style.overflow = ''; }

    document.getElementById('game-modal-overlay').addEventListener('click', e => { if (e.target.id === 'game-modal-overlay') closeModal('game-modal-overlay'); });

    // ===== CONFIRM MODAL =====
    let confirmCallback = null;
    function openConfirm(msg, callback) {
        document.getElementById('confirm-modal-msg').textContent = msg;
        confirmCallback = callback;
        openModal('confirm-modal-overlay');
    }
    document.getElementById('confirm-modal-ok').addEventListener('click', () => {
        closeModal('confirm-modal-overlay');
        if (confirmCallback) confirmCallback();
        confirmCallback = null;
    });
    document.getElementById('confirm-modal-close').addEventListener('click', () => closeModal('confirm-modal-overlay'));
    document.getElementById('confirm-modal-cancel').addEventListener('click', () => closeModal('confirm-modal-overlay'));
    document.getElementById('confirm-modal-overlay').addEventListener('click', e => { if (e.target.id === 'confirm-modal-overlay') closeModal('confirm-modal-overlay'); });

    // ===== HOME GAMES MANAGEMENT =====
    const HOME_GAMES_KEY = 'sg_home_games';

    function getHomeGames() {
        try { return JSON.parse(localStorage.getItem(HOME_GAMES_KEY)) || []; } catch(e) { return []; }
    }
    function saveHomeGames(arr) { localStorage.setItem(HOME_GAMES_KEY, JSON.stringify(arr)); }

    let editingHomeGameId = null;

    function renderHomeGamesAdmin() {
        const games = getHomeGames();
        const grid = document.getElementById('home-games-admin-grid');
        const emptyEl = document.getElementById('home-games-empty-admin');
        if (!grid) return;

        if (games.length === 0) {
            grid.innerHTML = '';
            if (emptyEl) emptyEl.style.display = 'flex';
        } else {
            if (emptyEl) emptyEl.style.display = 'none';
            grid.innerHTML = games.map(g => `
                <div class="admin-game-card">
                    <div class="agc-cover">
                        ${g.cover ? `<img src="${g.cover}" alt="${g.title}">` : '<div class="agc-cover-placeholder"><i class="fas fa-gamepad"></i></div>'}
                        ${g.badge ? `<span class="agc-status status-badge active">${g.badge}</span>` : ''}
                    </div>
                    <div class="agc-body">
                        <div class="agc-title">${g.title}</div>
                        <div class="agc-meta">
                            <span><i class="fas fa-tag"></i> ${g.price || 'Free'}</span>
                            ${g.link ? `<span><i class="fas fa-link"></i> ${g.link.slice(0,20)}...</span>` : ''}
                        </div>
                        <div class="agc-actions">
                            <button class="btn-edit-row" onclick="editHomeGame('${g.id}')"><i class="fas fa-pen"></i> Edit</button>
                            <button class="btn-del-row" onclick="deleteHomeGame('${g.id}')"><i class="fas fa-trash"></i> Delete</button>
                        </div>
                    </div>
                </div>`).join('');
        }
    }

    function clearHomeGameForm() {
        document.getElementById('hg-title').value = '';
        document.getElementById('hg-desc').value = '';
        document.getElementById('hg-cover').value = '';
        document.getElementById('hg-price').value = '';
        document.getElementById('hg-badge').value = '';
        document.getElementById('hg-link').value = '';
    }

    function populateHomeGameForm(g) {
        document.getElementById('hg-title').value = g.title || '';
        document.getElementById('hg-desc').value = g.desc || '';
        document.getElementById('hg-cover').value = g.cover || '';
        document.getElementById('hg-price').value = g.price || '';
        document.getElementById('hg-badge').value = g.badge || '';
        document.getElementById('hg-link').value = g.link || '';
    }

    document.getElementById('btn-add-home-game').addEventListener('click', () => {
        editingHomeGameId = null;
        document.getElementById('hg-modal-title').innerHTML = '<i class="fas fa-plus"></i> Add Home Game Card';
        clearHomeGameForm();
        openModal('hg-modal-overlay');
    });

    document.getElementById('hg-modal-save').addEventListener('click', () => {
        const title = document.getElementById('hg-title').value.trim();
        const cover = document.getElementById('hg-cover').value.trim();
        if (!title) { showToast('Game title is required.', 'error'); return; }
        if (!cover) { showToast('Cover image URL is required.', 'error'); return; }

        const gameData = {
            title,
            desc: document.getElementById('hg-desc').value.trim(),
            cover,
            price: document.getElementById('hg-price').value.trim(),
            badge: document.getElementById('hg-badge').value,
            link: document.getElementById('hg-link').value.trim() || 'game-store.html',
        };

        const games = getHomeGames();
        if (editingHomeGameId) {
            const idx = games.findIndex(g => g.id === editingHomeGameId);
            if (idx !== -1) games[idx] = Object.assign(games[idx], gameData);
            showToast('Home game card updated!');
        } else {
            gameData.id = 'hg_' + Date.now();
            games.push(gameData);
            showToast('Home game card added!');
        }
        saveHomeGames(games);
        closeModal('hg-modal-overlay');
        renderHomeGamesAdmin();
    });

    window.editHomeGame = function(id) {
        const games = getHomeGames();
        const game = games.find(g => g.id === id);
        if (!game) return;
        editingHomeGameId = id;
        document.getElementById('hg-modal-title').innerHTML = '<i class="fas fa-pen"></i> Edit Home Game Card';
        populateHomeGameForm(game);
        openModal('hg-modal-overlay');
    };

    window.deleteHomeGame = function(id) {
        openConfirm('Delete this home page game card?', () => {
            const games = getHomeGames().filter(g => g.id !== id);
            saveHomeGames(games);
            renderHomeGamesAdmin();
            showToast('Home game card deleted.');
        });
    };

    // ===== STORE PAGE MANAGEMENT =====
    const STORE_FEATURED_KEY_A = 'sg_store_featured';
    const STORE_CARDS_KEY_A    = 'sg_store_cards';

    function getStoreFeatured() { try { return JSON.parse(localStorage.getItem(STORE_FEATURED_KEY_A)) || {}; } catch(e) { return {}; } }
    function saveStoreFeatured(o) { localStorage.setItem(STORE_FEATURED_KEY_A, JSON.stringify(o)); }
    function getStoreCards()    { try { return JSON.parse(localStorage.getItem(STORE_CARDS_KEY_A))    || []; } catch(e) { return []; } }
    function saveStoreCards(a)  { localStorage.setItem(STORE_CARDS_KEY_A,    JSON.stringify(a)); }

    function renderStorePage() {
        const f = getStoreFeatured();
        document.getElementById('sf-title').value      = f.title      || '';
        document.getElementById('sf-badge').value      = f.badge      || 'Featured Game';
        document.getElementById('sf-desc').value       = f.desc       || '';
        document.getElementById('sf-price').value      = f.price      || '';
        document.getElementById('sf-bgimage').value    = f.bgImage    || '';
        document.getElementById('sf-buylink').value    = f.buyLink    || '';
        document.getElementById('sf-detaillink').value = f.detailLink || '';
        renderStoreCardsAdmin();
    }

    function renderStoreCardsAdmin() {
        const cards = getStoreCards();
        const grid  = document.getElementById('store-cards-admin-grid');
        const empty = document.getElementById('store-cards-empty');
        if (!grid) return;
        if (cards.length === 0) {
            grid.innerHTML = '';
            if (empty) empty.style.display = 'flex';
        } else {
            if (empty) empty.style.display = 'none';
            grid.innerHTML = cards.map(c => `
                <div class="admin-game-card">
                    <div class="agc-cover">
                        ${c.cover ? `<img src="${c.cover}" alt="${c.title}">` : '<div class="agc-cover-placeholder"><i class="fas fa-gamepad"></i></div>'}
                        ${c.badge ? `<span class="agc-status status-badge active">${c.badge}</span>` : ''}
                    </div>
                    <div class="agc-body">
                        <div class="agc-title">${c.title}</div>
                        <div class="agc-meta">
                            <span><i class="fas fa-tag"></i> ${c.price || 'Free'}</span>
                            <span><i class="fas fa-layer-group"></i> ${c.genre || '—'}</span>
                        </div>
                        <div class="agc-actions">
                            <button class="btn-edit-row" onclick="editStoreCard('${c.id}')"><i class="fas fa-pen"></i> Edit</button>
                            <button class="btn-del-row"  onclick="deleteStoreCard('${c.id}')"><i class="fas fa-trash"></i> Delete</button>
                        </div>
                    </div>
                </div>`).join('');
        }
    }

    document.getElementById('btn-save-featured').addEventListener('click', () => {
        const title = document.getElementById('sf-title').value.trim();
        if (!title) { showToast('Featured title is required.', 'error'); return; }
        saveStoreFeatured({
            title,
            badge:      document.getElementById('sf-badge').value.trim() || 'Featured Game',
            desc:       document.getElementById('sf-desc').value.trim(),
            price:      document.getElementById('sf-price').value.trim(),
            bgImage:    document.getElementById('sf-bgimage').value.trim(),
            buyLink:    document.getElementById('sf-buylink').value.trim() || 'game-sell.html',
            detailLink: document.getElementById('sf-detaillink').value.trim() || 'game-sell.html',
        });
        showToast('Featured banner saved!');
    });

    let editingStoreCardId = null;

    function clearScForm() {
        ['sc-title','sc-genre','sc-desc','sc-cover','sc-price','sc-oldprice','sc-link'].forEach(id => document.getElementById(id).value = '');
        document.getElementById('sc-badge').value    = '';
        document.getElementById('sc-category').value = 'action';
    }
    function fillScForm(c) {
        document.getElementById('sc-title').value     = c.title    || '';
        document.getElementById('sc-genre').value     = c.genre    || '';
        document.getElementById('sc-desc').value      = c.desc     || '';
        document.getElementById('sc-cover').value     = c.cover    || '';
        document.getElementById('sc-price').value     = c.price    || '';
        document.getElementById('sc-oldprice').value  = c.oldPrice || '';
        document.getElementById('sc-badge').value     = c.badge    || '';
        document.getElementById('sc-category').value  = c.category || 'action';
        document.getElementById('sc-link').value      = c.link     || '';
    }

    document.getElementById('btn-add-store-card').addEventListener('click', () => {
        editingStoreCardId = null;
        document.getElementById('sc-modal-title').innerHTML = '<i class="fas fa-plus"></i> Add Store Card';
        clearScForm();
        openModal('sc-modal-overlay');
    });

    document.getElementById('sc-modal-save').addEventListener('click', () => {
        const title = document.getElementById('sc-title').value.trim();
        const cover = document.getElementById('sc-cover').value.trim();
        if (!title) { showToast('Title is required.', 'error'); return; }
        if (!cover) { showToast('Cover image URL is required.', 'error'); return; }
        const data = {
            title, cover,
            genre:    document.getElementById('sc-genre').value.trim(),
            desc:     document.getElementById('sc-desc').value.trim(),
            price:    document.getElementById('sc-price').value.trim(),
            oldPrice: document.getElementById('sc-oldprice').value.trim(),
            badge:    document.getElementById('sc-badge').value,
            category: document.getElementById('sc-category').value,
            link:     document.getElementById('sc-link').value.trim() || 'game-sell.html',
        };
        const cards = getStoreCards();
        if (editingStoreCardId) {
            const idx = cards.findIndex(c => c.id === editingStoreCardId);
            if (idx !== -1) cards[idx] = Object.assign(cards[idx], data);
            showToast('Store card updated!');
        } else {
            data.id = 'sc_' + Date.now();
            cards.push(data);
            showToast('Store card added!');
        }
        saveStoreCards(cards);
        closeModal('sc-modal-overlay');
        renderStoreCardsAdmin();
    });

    window.editStoreCard = function(id) {
        const card = getStoreCards().find(c => c.id === id);
        if (!card) return;
        editingStoreCardId = id;
        document.getElementById('sc-modal-title').innerHTML = '<i class="fas fa-pen"></i> Edit Store Card';
        fillScForm(card);
        openModal('sc-modal-overlay');
    };

    window.deleteStoreCard = function(id) {
        openConfirm('Delete this store card?', () => {
            saveStoreCards(getStoreCards().filter(c => c.id !== id));
            renderStoreCardsAdmin();
            showToast('Store card deleted.');
        });
    };

    document.getElementById('sc-modal-close').addEventListener('click',  () => closeModal('sc-modal-overlay'));
    document.getElementById('sc-modal-cancel').addEventListener('click', () => closeModal('sc-modal-overlay'));
    document.getElementById('sc-modal-overlay').addEventListener('click', e => { if (e.target.id === 'sc-modal-overlay') closeModal('sc-modal-overlay'); });

    document.getElementById('hg-modal-close').addEventListener('click', () => closeModal('hg-modal-overlay'));
    document.getElementById('hg-modal-cancel').addEventListener('click', () => closeModal('hg-modal-overlay'));
    document.getElementById('hg-modal-overlay').addEventListener('click', e => { if (e.target.id === 'hg-modal-overlay') closeModal('hg-modal-overlay'); });

    renderHomeGamesAdmin();

});
