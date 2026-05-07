document.addEventListener('DOMContentLoaded', () => {

    const WISHLIST_KEY = 'sg_wishlist';

    function getWishlist() {
        try { return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || []; } catch(e) { return []; }
    }
    function saveWishlist(arr) {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(arr));
    }

    // ===== TOAST =====
    const toastEl = document.getElementById('wl-toast');
    function showToast(msg) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(toastEl._t);
        toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 3000);
    }

    // ===== NAV COUNT =====
    function updateNavCount() {
        const count = getWishlist().length;
        const el = document.getElementById('wl-nav-count');
        if (!el) return;
        if (count > 0) {
            el.textContent = count > 99 ? '99+' : count;
            el.style.display = 'flex';
        } else {
            el.style.display = 'none';
        }
    }

    // ===== RENDER WISHLIST =====
    function renderWishlist() {
        const items = getWishlist();
        const grid = document.getElementById('wl-grid');
        const empty = document.getElementById('wl-empty');
        const actions = document.getElementById('wl-actions');
        const subtitle = document.getElementById('wl-subtitle');

        updateNavCount();

        if (items.length === 0) {
            grid.innerHTML = '';
            if (empty) empty.style.display = 'block';
            if (actions) actions.style.display = 'none';
            if (subtitle) subtitle.textContent = 'Your saved games, all in one place.';
            return;
        }

        if (empty) empty.style.display = 'none';
        if (actions) actions.style.display = 'block';
        if (subtitle) subtitle.textContent = `${items.length} game${items.length !== 1 ? 's' : ''} saved`;

        grid.innerHTML = items.map(game => {
            const isFree = !game.price || game.price.toString().toLowerCase() === 'free' || game.price === '0' || game.price.toString().trim() === '';
            const priceDisplay = isFree ? 'Free to Play' : game.price;
            const isSoon = game.status === 'coming-soon';

            let badgeHtml = '';
            if (isFree) badgeHtml = '<span class="wl-card-badge wl-badge-free">Free</span>';
            else if (isSoon) badgeHtml = '<span class="wl-card-badge wl-badge-soon">Coming Soon</span>';
            else badgeHtml = '<span class="wl-card-badge wl-badge-paid">Available</span>';

            const coverHtml = game.cover
                ? `<img src="${game.cover}" alt="${game.title}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\'wl-card-no-img\\'><i class=\\'fas fa-gamepad\\'></i></div>'">`
                : '<div class="wl-card-no-img"><i class="fas fa-gamepad"></i></div>';

            return `
            <div class="wl-card" data-id="${game.id}">
                <div class="wl-card-img">
                    ${coverHtml}
                    ${badgeHtml}
                    <button class="wl-remove-btn" onclick="removeFromWishlist('${game.id}')" title="Remove from Wishlist">
                        <i class="fas fa-heart-broken"></i>
                    </button>
                </div>
                <div class="wl-card-body">
                    ${game.genre ? `<div class="wl-card-genre">${game.genre}</div>` : ''}
                    <div class="wl-card-title">${game.title}</div>
                    ${game.desc ? `<div class="wl-card-desc">${game.desc}</div>` : ''}
                    <div class="wl-card-footer">
                        <span class="wl-card-price ${isFree ? 'free-price' : ''}">${priceDisplay}</span>
                        <a href="game-detail.html?id=${game.id}" class="btn-wl-view ${isFree ? 'free' : ''}">
                            <i class="fas fa-${isFree ? 'play' : 'eye'}"></i> ${isFree ? 'Play' : 'View'}
                        </a>
                    </div>
                </div>
            </div>`;
        }).join('');
    }

    // ===== REMOVE FROM WISHLIST =====
    window.removeFromWishlist = function(id) {
        const card = document.querySelector(`.wl-card[data-id="${id}"]`);
        if (card) {
            card.classList.add('removing');
            setTimeout(() => {
                const wl = getWishlist().filter(g => g.id !== id);
                saveWishlist(wl);
                renderWishlist();
                showToast('Removed from wishlist');
            }, 380);
        }
    };

    // ===== CLEAR ALL =====
    const clearBtn = document.getElementById('btn-clear-wl');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (!confirm('Remove all games from your wishlist?')) return;
            saveWishlist([]);
            renderWishlist();
            showToast('Wishlist cleared');
        });
    }

    // ===== HAMBURGER =====
    const hamburger = document.getElementById('hamburger');
    const navLinks  = document.getElementById('nav-links');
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

    // ===== NAVBAR SCROLL =====
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (navbar) navbar.style.background = window.scrollY > 60 ? 'rgba(4,4,8,0.99)' : 'rgba(7,7,14,0.92)';
    });

    // ===== SUPPORT SIDEBAR =====
    const supportTrigger  = document.getElementById('support-trigger');
    const supportSidebar  = document.getElementById('support-sidebar');
    const closeSidebarBtn = document.getElementById('close-sidebar');
    const supportOverlay  = document.getElementById('support-overlay');
    function openSupport()  { supportSidebar.style.width='280px'; supportOverlay.classList.add('active'); document.body.style.overflow='hidden'; }
    function closeSupport() { supportSidebar.style.width='0'; supportOverlay.classList.remove('active'); document.body.style.overflow=''; }
    if (supportTrigger)  supportTrigger.addEventListener('click', e => { e.stopPropagation(); openSupport(); });
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSupport);
    if (supportOverlay)  supportOverlay.addEventListener('click', closeSupport);

    // ===== INIT =====
    renderWishlist();

});
