document.addEventListener('DOMContentLoaded', () => {

    // ===================== WISHLIST HELPERS =====================
    const WISHLIST_KEY = 'sg_wishlist';
    function getWishlist() {
        try { return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || []; } catch(e) { return []; }
    }
    function saveWishlist(arr) { localStorage.setItem(WISHLIST_KEY, JSON.stringify(arr)); }
    function isInWishlist(id) { return getWishlist().some(g => String(g.id) === String(id)); }

    function updateWishlistNavCount() {
        const count = getWishlist().length;
        const el = document.getElementById('wl-nav-count');
        if (!el) return;
        if (count > 0) { el.textContent = count > 99 ? '99+' : count; el.style.display = 'flex'; }
        else { el.style.display = 'none'; }
    }

    function toggleWishlist(game, btn) {
        const currentUser = localStorage.getItem('sg_user');
        if (!currentUser) {
            showStoreToast('Please login to add games to your wishlist');
            setTimeout(() => { window.location.href = 'login.html'; }, 1200);
            return;
        }
        let wl = getWishlist();
        if (isInWishlist(game.id)) {
            wl = wl.filter(g => String(g.id) !== String(game.id));
            saveWishlist(wl);
            btn.classList.remove('wl-active');
            btn.title = 'Add to Wishlist';
            showStoreToast(`Removed from wishlist`);
        } else {
            const isFree = isFreeGame(game.price);
            wl.push({
                id:    game.id,
                title: game.title,
                cover: game.cover || '',
                price: isFree ? 'Free' : (game.price || ''),
                genre: game.genre || '',
                desc:  game.desc  || '',
                status: game.status || 'active'
            });
            saveWishlist(wl);
            btn.classList.add('wl-active');
            btn.title = 'Remove from Wishlist';
            showStoreToast(`❤️ "${game.title}" added to wishlist`);
        }
        updateWishlistNavCount();
    }

    function showStoreToast(msg) {
        let toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toast._t);
        toast._t = setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // ===================== HAMBURGER =====================
    const hamburger = document.getElementById('hamburger');
    const navLinks  = document.getElementById('nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('open');
            navLinks.classList.toggle('open');
        });
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('open');
                navLinks.classList.remove('open');
            });
        });
    }

    // ===================== SUPPORT SIDEBAR =====================
    const supportTrigger = document.getElementById('support-trigger');
    const supportSidebar = document.getElementById('support-sidebar');
    const closeSidebarBtn = document.getElementById('close-sidebar');
    const supportOverlay  = document.getElementById('support-overlay');

    function openSupport()  { supportSidebar.style.width = '280px'; supportOverlay.classList.add('active'); document.body.style.overflow = 'hidden'; }
    function closeSupport() { supportSidebar.style.width = '0'; supportOverlay.classList.remove('active'); document.body.style.overflow = ''; }

    if (supportTrigger)  supportTrigger.addEventListener('click', e => { e.stopPropagation(); openSupport(); });
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSupport);
    if (supportOverlay)  supportOverlay.addEventListener('click', closeSupport);

    // ===================== NAVBAR SCROLL =====================
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        navbar.style.background = window.scrollY > 60 ? 'rgba(5,5,5,0.99)' : 'rgba(10,10,10,0.88)';
    });

    // ===================== STORE PAGE SYSTEM =====================
    const STORE_FEATURED_KEY = 'sg_store_featured';
    const STORE_CARDS_KEY    = 'sg_store_cards';

    const DEFAULT_FEATURED = {
        title: 'Shadow Realm',
        desc:  'Enter a dark fantasy world filled with mythical beasts. Survive the shadows or become one.',
        price: '$19.99', badge: 'Featured Game',
        buyLink: 'game-sell.html', detailLink: 'game-sell.html', bgImage: ''
    };

    const DEFAULT_STORE_CARDS = [
        { id:'sc_1', title:'Shadow Realm',  desc:'Enter a dark fantasy world filled with mythical beasts and epic quests. Survive the shadows.',         cover:'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&q=80', genre:'RPG / Action',      price:'$19.99', oldPrice:'',       badge:'New',  category:'action rpg',     link:'game-sell.html' },
        { id:'sc_2', title:'Neon Strike',   desc:'Fast-paced action shooter set in a glowing cyberpunk city. Outrun, outshoot, outlast.',                 cover:'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80', genre:'Action',            price:'$24.99', oldPrice:'',       badge:'Hot',  category:'action',          link:'game-sell.html' },
        { id:'sc_3', title:'Galactic Wars', desc:'Command your fleet across the galaxy. Build alliances, conquer planets, dominate the universe.',        cover:'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=600&q=80', genre:'Strategy',          price:'Free',   oldPrice:'',       badge:'Free', category:'strategy free',  link:'game-sell.html' },
        { id:'sc_4', title:'Dragon Siege',  desc:'Forge your destiny in an epic fantasy. Raise dragons, build kingdoms, and wage war.',                   cover:'https://images.unsplash.com/photo-1519744346361-7a029b427a59?w=600&q=80', genre:'RPG',               price:'$29.99', oldPrice:'$42.99', badge:'Sale', category:'rpg',             link:'game-sell.html' },
        { id:'sc_5', title:'Iron Fortress', desc:'Defend your base, build defenses, and crush waves of incoming enemy forces.',                           cover:'https://images.unsplash.com/photo-1605647540924-852290f6b0d5?w=600&q=80', genre:'Action / Strategy', price:'$14.99', oldPrice:'',       badge:'',     category:'action strategy', link:'game-sell.html' },
        { id:'sc_6', title:'Void Runner',   desc:'Sprint through endless digital voids. Dodge obstacles, collect energy, beat your highscore.',           cover:'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&q=80', genre:'Action',            price:'Free',   oldPrice:'',       badge:'Free', category:'action free',    link:'game-sell.html' },
    ];

    function getStoreFeatured() { try { return JSON.parse(localStorage.getItem(STORE_FEATURED_KEY)) || DEFAULT_FEATURED; } catch(e) { return DEFAULT_FEATURED; } }
    function getStoreCards()    { const r = localStorage.getItem(STORE_CARDS_KEY); if (r === null) return null; try { return JSON.parse(r) || []; } catch(e) { return []; } }

    function seedStoreDefaults() {
        if (!localStorage.getItem(STORE_FEATURED_KEY)) localStorage.setItem(STORE_FEATURED_KEY, JSON.stringify(DEFAULT_FEATURED));
        if (!localStorage.getItem(STORE_CARDS_KEY))    localStorage.setItem(STORE_CARDS_KEY,    JSON.stringify(DEFAULT_STORE_CARDS));
    }

    function renderStoreHero() {
        const f = getStoreFeatured();
        const heroContent = document.getElementById('store-hero-content');
        if (!heroContent) return;
        const heroSection = document.getElementById('store-hero');
        if (f.bgImage && heroSection) {
            const vid = heroSection.querySelector('.store-hero-video');
            if (vid) vid.style.display = 'none';
            heroSection.style.cssText += `;background-image:url('${f.bgImage}');background-size:cover;background-position:center;`;
        }
        heroContent.innerHTML = `
            <span class="store-tag"><i class="fas fa-fire"></i> ${f.badge || 'Featured Game'}</span>
            <h1>${f.title || ''}</h1>
            <p>${f.desc || ''}</p>
            <div class="store-hero-actions">
                <a href="${f.buyLink || 'game-sell.html'}" class="btn-primary"><i class="fas fa-shopping-bag"></i> Buy Now${f.price ? ' — ' + f.price : ''}</a>
                <a href="${f.detailLink || 'game-sell.html'}" class="btn-secondary"><i class="fas fa-play"></i> View Details</a>
            </div>`;
    }

    function storeBadgeHtml(badge, price) {
        const isFr = !price || ['free','0','free to play'].includes((price+'').toLowerCase());
        if (badge === 'Free' || (isFr && !badge)) return '<span class="badge badge-free">Free</span>';
        if (badge === 'Hot')  return '<span class="badge badge-hot">Hot</span>';
        if (badge === 'Sale') return '<span class="badge badge-sale">Sale</span>';
        if (badge === 'Beta' || badge === 'New') return '<span class="badge badge-new">' + badge + '</span>';
        if (badge === 'Soon') return '<span class="badge badge-coming">Soon</span>';
        return '';
    }

    function buildStoreCard(card) {
        const isFree       = !card.price || ['free','0','free to play'].includes((card.price+'').toLowerCase());
        const priceDisplay = isFree ? 'Free to Play' : card.price;
        const btnClass     = isFree ? 'btn-buy btn-free' : 'btn-buy';
        const btnIcon      = isFree ? '<i class="fas fa-play"></i> Play Now' : '<i class="fas fa-shopping-bag"></i> Buy Now';
        const link         = card.link || 'game-sell.html';
        const wishlisted   = isInWishlist(card.id);
        const priceHtml    = card.oldPrice
            ? `<div class="price-group"><span class="game-price-old">${card.oldPrice}</span><span class="game-price">${priceDisplay}</span></div>`
            : `<span class="game-price ${isFree ? 'free' : ''}">${priceDisplay}</span>`;
        return `
        <div class="game-card store-static-card"
             data-category="${card.category || 'action'}" data-name="${(card.title||'').toLowerCase()}"
             data-price="${isFree ? 0 : 1}" data-id="${card.id}" style="cursor:pointer;"
             onclick="window.location='${link}'">
            <div class="game-card-img">
                ${card.cover ? `<img src="${card.cover}" alt="${card.title}" onerror="this.parentElement.innerHTML='<div class=\\'no-cover-icon\\'><i class=\\'fas fa-gamepad\\'></i></div>'">` : '<div class="no-cover-icon"><i class="fas fa-gamepad"></i></div>'}
                ${storeBadgeHtml(card.badge, card.price)}
                <button class="card-wl-btn ${wishlisted ? 'wl-active' : ''}" data-store-id="${card.id}"
                        title="${wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}" onclick="event.stopPropagation()">
                    <i class="${wishlisted ? 'fas' : 'far'} fa-heart"></i>
                </button>
            </div>
            <div class="game-card-body">
                <div class="game-meta"><span class="game-genre"><i class="fas fa-gamepad"></i> ${card.genre || 'Action'}</span></div>
                <h3>${card.title}</h3>
                ${card.desc ? `<p>${card.desc}</p>` : ''}
                <div class="game-card-footer">
                    ${priceHtml}
                    <a href="${link}" class="${btnClass}" onclick="event.stopPropagation()">${btnIcon}</a>
                </div>
            </div>
        </div>`;
    }

    function renderStoreCards() {
        let cards = getStoreCards();
        if (cards === null) { seedStoreDefaults(); cards = DEFAULT_STORE_CARDS; }
        gamesGrid.innerHTML = cards.map(buildStoreCard).join('');
        gamesGrid.querySelectorAll('.card-wl-btn[data-store-id]').forEach(btn => {
            const card = cards.find(c => String(c.id) === String(btn.dataset.storeId));
            if (card) btn.addEventListener('click', () => {
                toggleWishlist(card, btn);
                btn.querySelector('i').className = isInWishlist(card.id) ? 'fas fa-heart' : 'far fa-heart';
            });
        });
    }

    seedStoreDefaults();
    renderStoreHero();
    renderStoreCards();

    // ===================== LOAD ADMIN GAMES =====================
    const GAMES_KEY  = 'sg_admin_games';
    const gamesGrid  = document.getElementById('games-grid');

    // Map admin genre to filter category
    function genreToCategory(genre) {
        if (!genre) return 'action';
        const g = genre.toLowerCase();
        if (g.includes('rpg'))        return 'rpg action';
        if (g.includes('fps') || g.includes('shooter') || g.includes('battle') || g.includes('survival') || g.includes('racing') || g.includes('sports')) return 'action';
        if (g.includes('strategy') || g.includes('puzzle')) return 'strategy';
        if (g.includes('adventure'))  return 'rpg';
        return 'action';
    }

    // Map status to badge HTML
    function statusBadge(status, price) {
        const isFree = !price || price.toString().toLowerCase() === 'free' || price === '0';
        if (isFree)               return '<span class="badge badge-free">Free</span>';
        if (status === 'beta')    return '<span class="badge badge-new">Beta</span>';
        if (status === 'coming-soon') return '<span class="badge badge-coming">Soon</span>';
        return '<span class="badge badge-new">New</span>';
    }

    function isFreeGame(price) {
        if (!price) return true;
        const p = price.toString().toLowerCase().trim();
        return p === 'free' || p === '0' || p === 'free to play' || p === '' ;
    }

    function buildAdminGameCard(game) {
        const category = genreToCategory(game.genre);
        const free     = isFreeGame(game.price);
        const priceDisplay = free ? 'Free to Play' : game.price;
        const btnClass = free ? 'btn-buy btn-free' : 'btn-buy';
        const btnIcon  = free ? '<i class="fas fa-play"></i> Play Now' : '<i class="fas fa-shopping-bag"></i> Buy Now';
        const coverHtml = game.cover
            ? `<img src="${game.cover}" alt="${game.title}" onerror="this.parentElement.innerHTML='<div class=\\'no-cover-icon\\'><i class=\\'fas fa-gamepad\\'></i></div>'">`
            : '<div class="no-cover-icon"><i class="fas fa-gamepad"></i></div>';
        const descText = game.desc || '';
        const platformHtml = game.platform ? `<div class="admin-game-platform"><i class="fas fa-desktop"></i> ${game.platform}</div>` : '';

        const wishlisted = isInWishlist(game.id);

        return `
        <div class="game-card admin-published-card"
             data-category="${category}"
             data-name="${game.title.toLowerCase()}"
             data-price="${free ? 0 : 1}"
             data-id="${game.id}"
             style="cursor:pointer;"
             onclick="window.location='game-detail.html?id=${game.id}'">
            <div class="game-card-img">
                ${coverHtml}
                ${statusBadge(game.status, game.price)}
                <button class="card-wl-btn ${wishlisted ? 'wl-active' : ''}"
                        data-game-id="${game.id}"
                        title="${wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}"
                        onclick="event.stopPropagation()">
                    <i class="${wishlisted ? 'fas' : 'far'} fa-heart"></i>
                </button>
            </div>
            <div class="game-card-body">
                <div class="game-meta">
                    <span class="game-genre"><i class="fas fa-gamepad"></i> ${game.genre || 'Action'}</span>
                    <div class="game-rating">
                        <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
                        <span>New</span>
                    </div>
                </div>
                <h3>${game.title}</h3>
                ${descText ? `<p>${descText}</p>` : ''}
                ${platformHtml}
                <div class="game-card-footer">
                    <span class="game-price ${free ? 'free' : ''}">${priceDisplay}</span>
                    <a href="game-detail.html?id=${game.id}" class="${btnClass}" onclick="event.stopPropagation()">${btnIcon}</a>
                </div>
            </div>
        </div>`;
    }

    function loadAdminGames() {
        let games = [];
        try { games = JSON.parse(localStorage.getItem(GAMES_KEY)) || []; } catch(e) {}

        // Only show active / beta / coming-soon (not discontinued)
        const visible = games.filter(g => g.status !== 'discontinued');
        if (visible.length === 0) { updateWishlistNavCount(); return; }

        // Create a separate grid for admin games below
        const adminGrid = document.createElement('div');
        adminGrid.className = 'games-grid';
        adminGrid.id = 'admin-games-grid';
        adminGrid.innerHTML = visible.map(buildAdminGameCard).join('');
        gamesGrid.parentNode.insertBefore(adminGrid, gamesGrid.nextSibling);

        // Attach wishlist button click handlers
        adminGrid.querySelectorAll('.card-wl-btn').forEach(btn => {
            const id = btn.dataset.gameId;
            const game = visible.find(g => String(g.id) === String(id));
            if (game) {
                btn.addEventListener('click', () => {
                    toggleWishlist(game, btn);
                    // Update heart icon
                    btn.querySelector('i').className = isInWishlist(game.id) ? 'fas fa-heart' : 'far fa-heart';
                });
            }
        });

        updateWishlistNavCount();
    }

    loadAdminGames();

    // ===================== SEARCH + FILTER =====================
    const searchInput = document.getElementById('search-input');
    const noResults   = document.getElementById('no-results');

    function getAllCards() {
        return document.querySelectorAll('.game-card');
    }

    function filterCards() {
        const query       = searchInput ? searchInput.value.toLowerCase().trim() : '';
        const activeBtn   = document.querySelector('.filter-btn.active');
        const activeFilter = activeBtn ? activeBtn.dataset.filter : 'all';
        let visible = 0;

        getAllCards().forEach(card => {
            const name    = (card.dataset.name || '').toLowerCase();
            const cats    = (card.dataset.category || '');
            const isFreeCard = card.dataset.price === '0';
            const matchSearch = !query || name.includes(query);
            const matchFilter =
                activeFilter === 'all'     ? true :
                activeFilter === 'free'    ? isFreeCard :
                activeFilter === 'action'  ? cats.includes('action') :
                activeFilter === 'rpg'     ? cats.includes('rpg') :
                activeFilter === 'strategy'? cats.includes('strategy') :
                true;

            if (matchSearch && matchFilter) {
                card.classList.remove('hidden');
                visible++;
            } else {
                card.classList.add('hidden');
            }
        });

        noResults.style.display = visible === 0 ? 'block' : 'none';
    }

    if (searchInput) searchInput.addEventListener('input', filterCards);

    // ===================== FILTER TABS =====================
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterCards();
        });
    });

    // ===================== HERO VIDEO FALLBACK =====================
    const heroVideo = document.querySelector('.store-hero-video');
    if (heroVideo) {
        heroVideo.addEventListener('error', () => {
            heroVideo.style.display = 'none';
            document.querySelector('.store-hero').style.background =
                'linear-gradient(135deg, #0a0a12 0%, #0d1b2a 60%, #0a0a0a 100%)';
        });
    }

});
