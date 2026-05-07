// navbar-auth.js — Navbar auth state + profile dropdown on all pages

(function () {

    // ── Inject shared CSS once ───────────────────────────────────────────────
    if (!document.getElementById('navbar-auth-styles')) {
        const style = document.createElement('style');
        style.id = 'navbar-auth-styles';
        style.textContent = `
            /* ── Trigger button ── */
            .nav-user-btn {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                background: none;
                border: none;
                cursor: pointer;
                font-family: inherit;
                padding: 0;
                position: relative;
                text-decoration: none;
            }
            .nav-avatar {
                width: 34px;
                height: 34px;
                border-radius: 50%;
                background: linear-gradient(135deg, #00d2ff, #3a7bd5);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 0.78rem;
                font-weight: 700;
                color: #fff;
                overflow: hidden;
                border: 2px solid #00d2ff;
                flex-shrink: 0;
                transition: box-shadow 0.25s;
            }
            .nav-avatar img { width: 100%; height: 100%; object-fit: cover; }
            .nav-avatar:hover, .nav-user-btn:hover .nav-avatar {
                box-shadow: 0 0 0 3px rgba(0, 210, 255, 0.35);
            }
            .nav-username {
                font-size: 0.88rem;
                font-weight: 600;
                color: #f0f0f5;
                max-width: 90px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .nav-caret {
                font-size: 0.6rem;
                color: rgba(255,255,255,0.45);
                transition: transform 0.25s;
            }
            .nav-user-btn.open .nav-caret { transform: rotate(180deg); }

            /* ── Dropdown panel ── */
            .nav-profile-dropdown {
                position: absolute;
                top: calc(100% + 14px);
                right: 0;
                width: 260px;
                background: #0d0d1a;
                border: 1px solid rgba(255,255,255,0.1);
                border-radius: 16px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,210,255,0.08);
                z-index: 2000;
                overflow: hidden;
                opacity: 0;
                transform: translateY(-8px) scale(0.97);
                pointer-events: none;
                transition: opacity 0.22s ease, transform 0.22s ease;
            }
            .nav-profile-dropdown.open {
                opacity: 1;
                transform: translateY(0) scale(1);
                pointer-events: all;
            }

            /* Dropdown header */
            .npd-header {
                display: flex;
                align-items: center;
                gap: 0.9rem;
                padding: 1.1rem 1.2rem;
                border-bottom: 1px solid rgba(255,255,255,0.07);
                background: rgba(0,210,255,0.04);
            }
            .npd-avatar {
                width: 44px;
                height: 44px;
                border-radius: 50%;
                background: linear-gradient(135deg, #00d2ff, #3a7bd5);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1rem;
                font-weight: 700;
                color: #fff;
                overflow: hidden;
                flex-shrink: 0;
                border: 2px solid rgba(0,210,255,0.4);
            }
            .npd-avatar img { width: 100%; height: 100%; object-fit: cover; }
            .npd-info { flex: 1; min-width: 0; }
            .npd-name {
                font-size: 0.9rem;
                font-weight: 700;
                color: #f0f0f5;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .npd-email {
                font-size: 0.73rem;
                color: rgba(255,255,255,0.4);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                margin-top: 2px;
            }
            .npd-badge {
                font-size: 0.65rem;
                background: rgba(0,210,255,0.12);
                color: #00d2ff;
                border: 1px solid rgba(0,210,255,0.2);
                border-radius: 20px;
                padding: 2px 7px;
                font-weight: 600;
                margin-top: 4px;
                display: inline-block;
            }

            /* Dropdown menu items */
            .npd-menu {
                padding: 0.5rem 0;
            }
            .npd-item {
                display: flex;
                align-items: center;
                gap: 0.75rem;
                padding: 0.7rem 1.2rem;
                text-decoration: none;
                color: rgba(255,255,255,0.75);
                font-size: 0.85rem;
                font-weight: 500;
                cursor: pointer;
                border: none;
                background: none;
                width: 100%;
                text-align: left;
                font-family: inherit;
                transition: background 0.18s, color 0.18s;
            }
            .npd-item:hover {
                background: rgba(0,210,255,0.07);
                color: #fff;
            }
            .npd-item i {
                width: 16px;
                font-size: 0.82rem;
                color: #00d2ff;
                text-align: center;
            }
            .npd-divider {
                height: 1px;
                background: rgba(255,255,255,0.07);
                margin: 0.3rem 0;
            }
            .npd-item.signout {
                color: rgba(255, 100, 100, 0.8);
            }
            .npd-item.signout i { color: rgba(255,100,100,0.8); }
            .npd-item.signout:hover {
                background: rgba(255,80,80,0.08);
                color: #ff6b6b;
            }

            /* Toast */
            #nav-auth-toast {
                position: fixed;
                bottom: 2rem;
                left: 50%;
                transform: translateX(-50%) translateY(80px);
                background: linear-gradient(135deg, #00d2ff, #3a7bd5);
                color: #fff;
                padding: 0.7rem 1.8rem;
                border-radius: 30px;
                font-size: 0.88rem;
                font-weight: 600;
                z-index: 9999;
                opacity: 0;
                pointer-events: none;
                transition: all 0.35s ease;
                white-space: nowrap;
                font-family: 'Poppins', sans-serif;
            }
            #nav-auth-toast.show {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }
        `;
        document.head.appendChild(style);
    }

    // ── Toast helper ─────────────────────────────────────────────────────────
    function showAuthToast(msg) {
        let toast = document.getElementById('nav-auth-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'nav-auth-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // ── Sign-out helper ───────────────────────────────────────────────────────
    async function doSignOut() {
        try {
            if (typeof firebase !== 'undefined') {
                const app = firebase.app();
                if (app.options.apiKey && app.options.apiKey !== 'YOUR_API_KEY') {
                    await firebase.auth().signOut();
                }
            }
        } catch (e) {}
        localStorage.removeItem('sg_user');
        showAuthToast('Signed out successfully.');
        setTimeout(() => window.location.href = 'index.html', 1100);
    }

    // ── Build dropdown HTML ───────────────────────────────────────────────────
    function buildDropdown(user) {
        const initials = (user.displayName || 'P').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
        const photo = user.photoURL;
        const firstName = (user.displayName || 'Player').split(' ')[0];
        const email = user.email || '';

        const avatarHTML = photo
            ? `<img src="${photo}" alt="avatar">`
            : initials;

        const wrapper = document.createElement('li');
        wrapper.style.position = 'relative';
        wrapper.style.listStyle = 'none';

        wrapper.innerHTML = `
            <button class="nav-user-btn" id="nav-user-trigger" title="My Account" aria-expanded="false">
                <div class="nav-avatar">${avatarHTML}</div>
                <i class="fas fa-chevron-down nav-caret"></i>
            </button>

            <div class="nav-profile-dropdown" id="nav-profile-dropdown">
                <div class="npd-header">
                    <div class="npd-avatar">${avatarHTML}</div>
                    <div class="npd-info">
                        <div class="npd-name">${user.displayName || 'Player'}</div>
                        <div class="npd-email">${email}</div>
                        <span class="npd-badge"><i class="fas fa-check-circle"></i> SG Member</span>
                    </div>
                </div>
                <div class="npd-menu">
                    <a class="npd-item" href="profile.html">
                        <i class="fas fa-user-circle"></i> My Profile
                    </a>
                    <a class="npd-item" href="game-store.html">
                        <i class="fas fa-gamepad"></i> Game Store
                    </a>
                    <a class="npd-item" href="https://discord.gg/CZTMpndwvZ" target="_blank">
                        <i class="fab fa-discord"></i> Join Discord
                    </a>
                    <div class="npd-divider"></div>
                    <button class="npd-item signout" id="nav-signout-btn">
                        <i class="fas fa-sign-out-alt"></i> Sign Out
                    </button>
                </div>
            </div>
        `;

        return wrapper;
    }

    // ── Update navbar with dropdown ───────────────────────────────────────────
    function updateNavbar(user) {
        const authItem = document.getElementById('nav-auth-item');
        if (!authItem) return;

        if (user) {
            const dropdownWrapper = buildDropdown(user);

            // Copy the id so our selector still works on future updates
            dropdownWrapper.id = 'nav-auth-item';
            authItem.replaceWith(dropdownWrapper);

            // Toggle dropdown open/close
            const trigger = document.getElementById('nav-user-trigger');
            const dropdown = document.getElementById('nav-profile-dropdown');

            trigger.addEventListener('click', (e) => {
                e.stopPropagation();
                const isOpen = dropdown.classList.contains('open');
                dropdown.classList.toggle('open', !isOpen);
                trigger.classList.toggle('open', !isOpen);
                trigger.setAttribute('aria-expanded', String(!isOpen));
            });

            // Close on outside click
            document.addEventListener('click', () => {
                dropdown.classList.remove('open');
                trigger.classList.remove('open');
                trigger.setAttribute('aria-expanded', 'false');
            });

            // Sign-out button inside dropdown
            document.getElementById('nav-signout-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                dropdown.classList.remove('open');
                doSignOut();
            });

        } else {
            authItem.innerHTML = `<a href="login.html" class="nav-login-btn"><i class="fas fa-user"></i> Login</a>`;
        }
    }

    // ── Auth detection ────────────────────────────────────────────────────────
    try {
        const app = firebase.app();
        const config = app.options;
        if (config.apiKey && config.apiKey !== 'YOUR_API_KEY') {
            firebase.auth().onAuthStateChanged(user => {
                if (user) {
                    localStorage.setItem('sg_user', JSON.stringify({
                        uid: user.uid,
                        displayName: user.displayName,
                        email: user.email,
                        photoURL: user.photoURL,
                        loginTime: new Date().toISOString()
                    }));
                } else {
                    localStorage.removeItem('sg_user');
                }
                updateNavbar(user);
            });
            return;
        }
    } catch (e) {}

    // Fallback: localStorage
    try {
        const stored = localStorage.getItem('sg_user');
        if (stored) {
            updateNavbar(JSON.parse(stored));
        }
    } catch (e) {}

})();
