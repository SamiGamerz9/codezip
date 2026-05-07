document.addEventListener('DOMContentLoaded', () => {

    // Hamburger
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('open');
            navLinks.classList.toggle('open');
        });
        navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
            hamburger.classList.remove('open');
            navLinks.classList.remove('open');
        }));
    }

    // Navbar scroll
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        navbar.style.background = window.scrollY > 60 ? 'rgba(4,4,8,0.99)' : 'rgba(7,7,14,0.92)';
    });

    // Support Sidebar
    const supportTrigger = document.getElementById('support-trigger');
    const supportSidebar = document.getElementById('support-sidebar');
    const closeSidebarBtn = document.getElementById('close-sidebar');
    const supportOverlay = document.getElementById('support-overlay');
    function openSupport() { if (supportSidebar) supportSidebar.style.width = '280px'; if (supportOverlay) supportOverlay.classList.add('active'); document.body.style.overflow = 'hidden'; }
    function closeSupport() { if (supportSidebar) supportSidebar.style.width = '0'; if (supportOverlay) supportOverlay.classList.remove('active'); document.body.style.overflow = ''; }
    if (supportTrigger) supportTrigger.addEventListener('click', e => { e.stopPropagation(); openSupport(); });
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSupport);
    if (supportOverlay) supportOverlay.addEventListener('click', closeSupport);

    // Toast
    const toast = document.getElementById('profile-toast');
    function showToast(msg, isError = false) {
        toast.textContent = msg;
        toast.style.background = isError ? 'linear-gradient(135deg,#ff416c,#ff4b2b)' : 'linear-gradient(135deg,#00d2ff,#3a7bd5)';
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
        });
    });

    // ===== PROFILE DATA STORAGE =====
    const PROFILE_KEY = 'sg_profile_data';

    function getSavedProfile() {
        try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {}; } catch(e) { return {}; }
    }
    function saveProfileLocal(data) {
        const existing = getSavedProfile();
        const merged = Object.assign({}, existing, data);
        localStorage.setItem(PROFILE_KEY, JSON.stringify(merged));
    }

    // Save to Firestore
    async function saveProfileFirestore(uid, data) {
        try {
            const db = firebase.firestore();
            await db.collection('users').doc(uid).set(data, { merge: true });
        } catch(e) {}
    }

    // Load from Firestore
    async function loadProfileFirestore(uid) {
        try {
            const db = firebase.firestore();
            const doc = await db.collection('users').doc(uid).get();
            if (doc.exists) return doc.data();
        } catch(e) {}
        return null;
    }

    // ===== AVATAR HELPERS =====
    let currentAvatarDataUrl = null;

    function buildAvatarEl(el, photoURL, customAvatar, name) {
        const initials = (name || 'P').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
        const src = customAvatar || photoURL || '';
        if (src) {
            el.innerHTML = `<img src="${src}" alt="avatar">`;
        } else {
            el.innerHTML = initials;
        }
    }

    function fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    // ===== POPULATE MY PROFILE =====
    function populateProfile(user, extra) {
        const name = (extra && extra.displayName) || user.displayName || 'Player';
        const email = user.email || '';
        const customAvatar = extra && extra.customAvatar;
        const bio = extra && extra.bio ? extra.bio : '';

        currentAvatarDataUrl = customAvatar || null;

        // Hero
        buildAvatarEl(document.getElementById('profile-avatar-img'), user.photoURL, customAvatar, name);
        document.getElementById('profile-display-name').textContent = name;
        document.getElementById('profile-email-hero').textContent = email;

        const bioDisplay = document.getElementById('profile-bio-display');
        if (bio) {
            bioDisplay.textContent = bio;
            bioDisplay.style.display = 'block';
        } else {
            bioDisplay.style.display = 'none';
        }

        // Detail card
        buildAvatarEl(document.getElementById('detail-avatar'), user.photoURL, customAvatar, name);
        document.getElementById('detail-name').textContent = name;
        document.getElementById('detail-email').textContent = email;
        document.getElementById('dname').textContent = name;
        document.getElementById('demail').textContent = email;

        if (bio) {
            document.getElementById('dbio').textContent = bio;
            document.getElementById('bio-row').style.display = 'flex';
        } else {
            document.getElementById('bio-row').style.display = 'none';
        }

        // Dates
        const loginTime = (extra && extra.loginTime) || user.loginTime || user.lastLogin;
        if (loginTime) {
            const date = new Date(loginTime);
            document.getElementById('dlast-login').textContent = date.toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
            document.getElementById('dmember-since').textContent = date.toLocaleDateString('en-US', { year:'numeric', month:'long' });
        }
    }

    function showProfile(user, extra) {
        document.getElementById('not-loggedin-screen').style.display = 'none';
        document.getElementById('profile-page').style.display = 'block';
        document.getElementById('public-profile-page').style.display = 'none';
        populateProfile(user, extra);
    }

    function showNotLoggedIn() {
        document.getElementById('not-loggedin-screen').style.display = 'flex';
        document.getElementById('profile-page').style.display = 'none';
        document.getElementById('public-profile-page').style.display = 'none';
    }

    // ===== PUBLIC PROFILE VIEW =====
    async function showPublicProfile(uid) {
        document.getElementById('not-loggedin-screen').style.display = 'none';
        document.getElementById('profile-page').style.display = 'none';
        document.getElementById('public-profile-page').style.display = 'block';

        let data = {};
        try {
            const db = firebase.firestore();
            const doc = await db.collection('users').doc(uid).get();
            if (doc.exists) data = doc.data();
        } catch(e) {}

        const name = data.displayName || 'SG Player';
        const bio = data.bio || '';
        const customAvatar = data.customAvatar || '';

        buildAvatarEl(document.getElementById('pub-avatar'), '', customAvatar, name);
        buildAvatarEl(document.getElementById('pub-detail-avatar'), '', customAvatar, name);
        document.getElementById('pub-display-name').textContent = name;
        document.getElementById('pub-detail-name').textContent = name;

        const bioHero = document.getElementById('pub-bio-hero');
        const bioBody = document.getElementById('pub-bio-body');
        if (bio) {
            bioHero.textContent = bio;
            bioHero.style.display = 'block';
            bioBody.textContent = bio;
            bioBody.style.display = 'block';
        } else {
            bioHero.style.display = 'none';
            bioBody.style.display = 'none';
        }

        document.title = name + ' — SG Games';
    }

    // ===== EDIT PROFILE MODAL =====
    const editModal = document.getElementById('edit-modal-overlay');
    const editBtn = document.getElementById('edit-profile-btn');
    const closeModalBtn = document.getElementById('edit-modal-close');
    const cancelBtn = document.getElementById('btn-cancel-edit');
    const saveBtn = document.getElementById('btn-save-edit');
    const nameInput = document.getElementById('edit-display-name');
    const bioInput = document.getElementById('edit-bio');
    const nameCount = document.getElementById('name-char-count');
    const bioCount = document.getElementById('bio-char-count');
    const modalAvatarPreview = document.getElementById('modal-avatar-preview');
    const avatarFileInput = document.getElementById('avatar-file-input');
    const removeAvatarBtn = document.getElementById('remove-avatar-btn');
    const heroAvatarBtn = document.getElementById('avatar-change-btn');
    const heroAvatarInput = document.getElementById('hero-avatar-file-input');

    let tempAvatarDataUrl = null;
    let firebaseUser = null;

    function openEditModal() {
        const saved = getSavedProfile();
        const curName = document.getElementById('profile-display-name').textContent;
        const curBio = document.getElementById('profile-bio-display').textContent;
        nameInput.value = curName === 'Player' ? '' : curName;
        bioInput.value = curBio;
        nameCount.textContent = nameInput.value.length + '/30';
        bioCount.textContent = bioInput.value.length + '/150';
        tempAvatarDataUrl = currentAvatarDataUrl;
        updateModalAvatarPreview();
        editModal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeEditModal() {
        editModal.classList.remove('open');
        document.body.style.overflow = '';
        tempAvatarDataUrl = null;
    }

    function updateModalAvatarPreview() {
        const name = nameInput.value.trim() || document.getElementById('profile-display-name').textContent || 'P';
        const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
        if (tempAvatarDataUrl) {
            modalAvatarPreview.innerHTML = `<img src="${tempAvatarDataUrl}" alt="avatar">`;
        } else {
            modalAvatarPreview.innerHTML = initials;
        }
    }

    if (editBtn) editBtn.addEventListener('click', openEditModal);
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeEditModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeEditModal);
    editModal.addEventListener('click', e => { if (e.target === editModal) closeEditModal(); });

    nameInput.addEventListener('input', () => {
        nameCount.textContent = nameInput.value.length + '/30';
        updateModalAvatarPreview();
    });
    bioInput.addEventListener('input', () => {
        bioCount.textContent = bioInput.value.length + '/150';
    });

    // Avatar file upload via modal
    avatarFileInput.addEventListener('change', async e => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) { showToast('Image must be under 2MB', true); return; }
        tempAvatarDataUrl = await fileToBase64(file);
        updateModalAvatarPreview();
        avatarFileInput.value = '';
    });

    // Avatar change via hero button
    if (heroAvatarBtn) {
        heroAvatarBtn.addEventListener('click', () => heroAvatarInput.click());
    }
    if (heroAvatarInput) {
        heroAvatarInput.addEventListener('change', async e => {
            const file = e.target.files[0];
            if (!file) return;
            if (file.size > 2 * 1024 * 1024) { showToast('Image must be under 2MB', true); return; }
            const dataUrl = await fileToBase64(file);
            currentAvatarDataUrl = dataUrl;
            const saved = getSavedProfile();
            saved.customAvatar = dataUrl;
            saveProfileLocal(saved);
            if (firebaseUser) saveProfileFirestore(firebaseUser.uid, { customAvatar: dataUrl });
            buildAvatarEl(document.getElementById('profile-avatar-img'), firebaseUser ? firebaseUser.photoURL : '', dataUrl, document.getElementById('profile-display-name').textContent);
            buildAvatarEl(document.getElementById('detail-avatar'), firebaseUser ? firebaseUser.photoURL : '', dataUrl, document.getElementById('profile-display-name').textContent);
            showToast('Avatar updated!');
            heroAvatarInput.value = '';
        });
    }

    removeAvatarBtn.addEventListener('click', () => {
        tempAvatarDataUrl = null;
        updateModalAvatarPreview();
    });

    // Save changes
    saveBtn.addEventListener('click', async () => {
        const newName = nameInput.value.trim();
        const newBio = bioInput.value.trim();

        if (!newName) { showToast('Display name cannot be empty.', true); return; }

        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        saveBtn.disabled = true;

        const profileData = {
            displayName: newName,
            bio: newBio,
            customAvatar: tempAvatarDataUrl || null
        };

        saveProfileLocal(profileData);
        if (firebaseUser) {
            await saveProfileFirestore(firebaseUser.uid, profileData);
        }

        currentAvatarDataUrl = tempAvatarDataUrl;

        // Update UI
        document.getElementById('profile-display-name').textContent = newName;
        document.getElementById('detail-name').textContent = newName;
        document.getElementById('dname').textContent = newName;

        const bioDisplay = document.getElementById('profile-bio-display');
        if (newBio) {
            bioDisplay.textContent = newBio;
            bioDisplay.style.display = 'block';
            document.getElementById('dbio').textContent = newBio;
            document.getElementById('bio-row').style.display = 'flex';
        } else {
            bioDisplay.style.display = 'none';
            document.getElementById('bio-row').style.display = 'none';
        }

        buildAvatarEl(document.getElementById('profile-avatar-img'), firebaseUser ? firebaseUser.photoURL : '', currentAvatarDataUrl, newName);
        buildAvatarEl(document.getElementById('detail-avatar'), firebaseUser ? firebaseUser.photoURL : '', currentAvatarDataUrl, newName);

        saveBtn.innerHTML = '<i class="fas fa-check"></i> Save Changes';
        saveBtn.disabled = false;
        closeEditModal();
        showToast('Profile updated successfully!');
    });

    // Sign out
    document.getElementById('btn-signout-profile').addEventListener('click', async () => {
        try {
            if (typeof firebase !== 'undefined') {
                const app = firebase.app();
                if (app.options.apiKey && app.options.apiKey !== 'YOUR_API_KEY') {
                    await firebase.auth().signOut();
                }
            }
        } catch(e) {}
        localStorage.removeItem('sg_user');
        showToast('Signed out.');
        setTimeout(() => window.location.href = 'index.html', 1000);
    });

    // ===== NOTIFICATIONS =====
    const DISMISSED_KEY = 'sg_dismissed_notifs';
    const READ_KEY = 'sg_read_notifs';

    function getDismissed() { try { return JSON.parse(localStorage.getItem(DISMISSED_KEY)) || []; } catch(e) { return []; } }
    function saveDismissed(arr) { localStorage.setItem(DISMISSED_KEY, JSON.stringify(arr)); }
    function getRead() { try { return JSON.parse(localStorage.getItem(READ_KEY)) || []; } catch(e) { return []; } }
    function saveRead(arr) { localStorage.setItem(READ_KEY, JSON.stringify(arr)); }

    const dismissed = getDismissed();
    const read = getRead();

    document.querySelectorAll('.notif-item').forEach(item => {
        const id = item.dataset.id;
        if (dismissed.includes(id)) { item.remove(); }
        else if (read.includes(id)) { item.classList.remove('unread'); }
    });

    let unreadCount = document.querySelectorAll('.notif-item.unread').length;
    const badge = document.getElementById('notif-badge');

    function updateBadge() {
        if (unreadCount > 0) { badge.textContent = unreadCount; badge.style.display = 'inline-block'; }
        else { badge.style.display = 'none'; }
    }
    updateBadge();

    if (document.querySelectorAll('.notif-item').length === 0) {
        document.getElementById('notif-empty').style.display = 'block';
    }

    document.querySelectorAll('.notif-dismiss').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.notif-item');
            const id = item.dataset.id;
            if (item.classList.contains('unread')) { unreadCount = Math.max(0, unreadCount - 1); updateBadge(); }
            const d = getDismissed();
            if (!d.includes(id)) { d.push(id); saveDismissed(d); }
            item.style.transition = 'opacity 0.3s, transform 0.3s';
            item.style.opacity = '0';
            item.style.transform = 'translateX(20px)';
            setTimeout(() => {
                item.remove();
                if (document.querySelectorAll('.notif-item').length === 0) {
                    document.getElementById('notif-empty').style.display = 'block';
                }
            }, 300);
        });
    });

    document.getElementById('btn-mark-all').addEventListener('click', () => {
        const ids = [];
        document.querySelectorAll('.notif-item.unread').forEach(item => {
            item.classList.remove('unread');
            ids.push(item.dataset.id);
        });
        const r = getRead();
        ids.forEach(id => { if (!r.includes(id)) r.push(id); });
        saveRead(r);
        unreadCount = 0;
        updateBadge();
        showToast('All notifications marked as read.');
    });

    // ===== CHECK URL FOR PUBLIC PROFILE =====
    const urlParams = new URLSearchParams(window.location.search);
    const viewUid = urlParams.get('uid');

    if (viewUid) {
        // Show another user's public profile
        showPublicProfile(viewUid);
        return;
    }

    // ===== AUTH CHECK (own profile) =====
    try {
        const app = firebase.app();
        if (app.options.apiKey && app.options.apiKey !== 'YOUR_API_KEY') {
            firebase.auth().onAuthStateChanged(async user => {
                if (user) {
                    firebaseUser = user;
                    const fsData = await loadProfileFirestore(user.uid);
                    const localData = getSavedProfile();
                    const extra = Object.assign({}, localData, fsData, { loginTime: new Date().toISOString() });
                    if (fsData) saveProfileLocal(fsData);
                    showProfile(user, extra);
                } else {
                    showNotLoggedIn();
                }
            });
            return;
        }
    } catch(e) {}

    // Fallback: localStorage
    try {
        const stored = localStorage.getItem('sg_user');
        if (stored) {
            const user = JSON.parse(stored);
            const extra = getSavedProfile();
            showProfile(user, Object.assign({}, extra, { loginTime: user.loginTime || new Date().toISOString() }));
        } else {
            showNotLoggedIn();
        }
    } catch(e) {
        showNotLoggedIn();
    }

});
