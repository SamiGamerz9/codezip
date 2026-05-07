document.addEventListener('DOMContentLoaded', () => {

    // ===== LOAD GAME DATA =====
    const params = new URLSearchParams(window.location.search);
    const gameId = params.get('id');

    const notFoundWrap = document.getElementById('not-found-wrap');
    const gameContent  = document.getElementById('game-content');

    function showNotFound() {
        if (notFoundWrap) notFoundWrap.style.display = 'flex';
        if (gameContent)  gameContent.style.display  = 'none';
        document.title = 'Game Not Found — SG Games';
    }

    if (!gameId) { showNotFound(); return; }

    let games = [];
    try { games = JSON.parse(localStorage.getItem('sg_admin_games')) || []; } catch(e) {}
    const game = games.find(g => String(g.id) === String(gameId));

    if (!game) { showNotFound(); return; }

    // ===== HELPERS =====
    function setText(id, text) {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    }
    function show(id) { const el = document.getElementById(id); if (el) el.style.display = ''; }
    function hide(id) { const el = document.getElementById(id); if (el) el.style.display = 'none'; }

    // ===== PRICE LOGIC =====
    const isFree = !game.price || game.price.toString().toLowerCase() === 'free' ||
                   game.price === '0' || game.price.toString().trim() === '';
    const priceNum = isFree ? 0 : parseFloat(game.price) || 0;

    // Page title
    document.title = `${game.title} — SG Games`;

    // ===== HERO BG (use cover for background blur) =====
    const heroBg = document.getElementById('hero-bg');
    if (heroBg) {
        if (game.cover) {
            heroBg.style.backgroundImage = `url('${game.cover}')`;
            heroBg.classList.add('has-cover');
        } else {
            heroBg.classList.add('no-cover');
        }
    }

    // ===== GAME LOGO (use logo URL, fallback to cover, then icon) =====
    const logoArea = document.getElementById('game-logo-area');
    if (logoArea) {
        const logoSrc = game.logo || '';
        if (logoSrc) {
            logoArea.innerHTML = `<img src="${logoSrc}" alt="${game.title}" onerror="this.parentElement.innerHTML='<i class=\\'fas fa-gamepad\\'></i>'">`;
        } else {
            logoArea.innerHTML = '<i class="fas fa-gamepad"></i>';
        }
    }

    // ===== TITLE =====
    setText('game-title', game.title);

    // ===== DESCRIPTION (only what admin typed) =====
    const descEl = document.getElementById('game-description');
    if (descEl) {
        if (game.desc && game.desc.trim()) {
            descEl.textContent = game.desc;
            descEl.style.display = '';
        } else {
            descEl.style.display = 'none';
        }
    }

    // ===== ROW 1: Status + Game Tags + Date + Review Rating =====
    const tagsWrap = document.getElementById('game-all-tags');
    if (tagsWrap) {
        let tagsHtml = '';

        // Status badge
        const statusMap = {
            'active':      { cls:'tag-status-active', icon:'fa-check-circle', label:'Available Now' },
            'beta':        { cls:'tag-status-beta',   icon:'fa-flask',        label:'Beta Access' },
            'coming-soon': { cls:'tag-status-soon',   icon:'fa-clock',        label:'Coming Soon' },
        };
        const s = statusMap[game.status] || statusMap['active'];
        tagsHtml += `<span class="gtag ${s.cls}"><i class="fas ${s.icon}"></i> ${s.label}</span>`;

        // Game tags (Offline, Multiplayer, etc.)
        if (game.tags && game.tags.length) {
            game.tags.forEach(t => {
                let icon = 'fa-tag';
                if (t.toLowerCase().includes('offline'))     icon = 'fa-wifi-slash';
                if (t.toLowerCase().includes('online'))      icon = 'fa-wifi';
                if (t.toLowerCase().includes('multiplayer')) icon = 'fa-users';
                if (t.toLowerCase().includes('singleplayer'))icon = 'fa-user';
                if (t.toLowerCase().includes('co-op'))       icon = 'fa-handshake';
                if (t.toLowerCase().includes('pvp'))         icon = 'fa-crosshairs';
                if (t.toLowerCase().includes('free'))        icon = 'fa-gift';
                if (t.toLowerCase().includes('early'))       icon = 'fa-seedling';
                if (t.toLowerCase().includes('open world'))  icon = 'fa-globe';
                tagsHtml += `<span class="gtag tag-game"><i class="fas ${icon}"></i> ${t}</span>`;
            });
        }

        // Release date tag
        const rDate = game.date || game.releaseDate;
        if (rDate) {
            tagsHtml += `<span class="gtag tag-date"><i class="fas fa-calendar-alt"></i> ${rDate}</span>`;
        }

        // Review rating tag (dynamic — updated after reviews load)
        tagsHtml += `<span class="gtag tag-rating" id="hero-review-tag"><i class="fas fa-star"></i> No Reviews Yet</span>`;

        tagsWrap.innerHTML = tagsHtml;
    }

    // ===== ROW 2: Genre Tags (separate row) =====
    const genreRow  = document.getElementById('genre-tags-row');
    const genreItems = document.getElementById('genre-tags-items');
    if (genreRow && genreItems) {
        const genres = (game.genres && game.genres.length) ? game.genres : (game.genre ? [game.genre] : []);
        if (genres.length > 0) {
            genreItems.innerHTML = genres.map(g =>
                `<span class="gtag tag-genre"><i class="fas fa-layer-group"></i> ${g}</span>`
            ).join('');
            genreRow.style.display = 'flex';
        }
    }

    // ===== ROW 3: Platform Tags (separate row) =====
    const platformRow   = document.getElementById('platform-tags-row');
    const platformItems = document.getElementById('platform-tags-items');
    if (platformRow && platformItems) {
        const platforms = (game.platforms && game.platforms.length) ? game.platforms
            : (game.platform ? game.platform.split(',').map(p => p.trim()).filter(Boolean) : []);
        if (platforms.length > 0) {
            const platformIcons = { 'PC':'fa-desktop', 'Mobile':'fa-mobile-alt', 'PS5':'fa-playstation', 'PS4':'fa-playstation', 'Xbox':'fa-xbox', 'Nintendo Switch':'fa-gamepad' };
            platformItems.innerHTML = platforms.map(p => {
                const iconClass = platformIcons[p] || 'fa-desktop';
                const brand = ['PS5','PS4','Xbox'].includes(p) ? 'fab' : 'fas';
                return `<span class="gtag tag-platform"><i class="${brand} ${iconClass}"></i> ${p}</span>`;
            }).join('');
            platformRow.style.display = 'flex';
        }
    }

    // ===== HERO BUY BUTTON =====
    const heroBuyBtn   = document.getElementById('btn-hero-buy');
    const heroBuyLabel = document.getElementById('hero-buy-label');
    if (heroBuyBtn) {
        if (isFree) {
            heroBuyBtn.classList.add('free');
            heroBuyBtn.querySelector('i').className = 'fas fa-play';
            if (heroBuyLabel) heroBuyLabel.textContent = 'Play Now — Free';
        } else {
            if (heroBuyLabel) heroBuyLabel.textContent = `Buy Now — ${game.price}`;
        }
        heroBuyBtn.addEventListener('click', () => showToast(isFree
            ? `"${game.title}" is Free to Play — Enjoy!`
            : `"${game.title}" added to cart — ${game.price}`
        ));
    }

    // ===== WISHLIST LOGIC =====
    (function initWishlist() {
        const WISHLIST_KEY = 'sg_wishlist';

        function getWishlist() {
            try { return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || []; } catch(e) { return []; }
        }
        function saveWishlist(arr) {
            localStorage.setItem(WISHLIST_KEY, JSON.stringify(arr));
        }
        function isWishlisted() {
            return getWishlist().some(g => String(g.id) === String(game.id));
        }

        // Update nav count badge
        function updateNavCount() {
            const count = getWishlist().length;
            const el = document.getElementById('wl-nav-count');
            if (!el) return;
            if (count > 0) { el.textContent = count > 99 ? '99+' : count; el.style.display = 'flex'; }
            else { el.style.display = 'none'; }
        }

        // Sync button state
        function syncBtn() {
            const btn   = document.getElementById('btn-hero-wishlist');
            const label = document.getElementById('wishlist-btn-label');
            if (!btn) return;
            if (isWishlisted()) {
                btn.classList.add('wishlisted');
                if (label) label.textContent = 'Wishlisted';
                btn.querySelector('i').className = 'fas fa-heart';
            } else {
                btn.classList.remove('wishlisted');
                if (label) label.textContent = 'Wishlist';
                btn.querySelector('i').className = 'far fa-heart';
            }
        }

        const wishlistBtn = document.getElementById('btn-hero-wishlist');
        if (wishlistBtn) {
            wishlistBtn.addEventListener('click', () => {
                const currentUser = localStorage.getItem('sg_user');
                if (!currentUser) {
                    showToast('Please login to add games to your wishlist');
                    setTimeout(() => { window.location.href = 'login.html'; }, 1200);
                    return;
                }
                let wl = getWishlist();
                if (isWishlisted()) {
                    wl = wl.filter(g => String(g.id) !== String(game.id));
                    saveWishlist(wl);
                    syncBtn();
                    updateNavCount();
                    showToast(`"${game.title}" removed from wishlist`);
                } else {
                    wl.push({
                        id:    game.id,
                        title: game.title,
                        cover: game.cover || game.logo || '',
                        price: isFree ? 'Free' : (game.price || ''),
                        genre: game.genre || '',
                        desc:  game.desc  || '',
                        status: game.status || 'active'
                    });
                    saveWishlist(wl);
                    syncBtn();
                    updateNavCount();
                    showToast(`❤️ "${game.title}" added to wishlist`);
                }
            });
        }

        syncBtn();
        updateNavCount();
    })();

    // ===== TRAILER SECTION (only if URL provided) =====
    if (game.trailer && game.trailer.trim()) {
        const trailerSection = document.getElementById('trailer-section');
        if (trailerSection) {
            trailerSection.style.display = '';
            const youtubeId = extractYouTubeId(game.trailer.trim());
            const trailerWrap = document.getElementById('trailer-wrap');
            if (trailerWrap && youtubeId) {
                const thumbUrl = `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`;
                trailerWrap.innerHTML = `
                    <div class="trailer-thumb" id="trailer-thumb">
                        <img src="${thumbUrl}" alt="Trailer" id="trailer-thumb-img" onerror="this.src='https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg'">
                        <button class="trailer-play-btn" id="trailer-play-btn">
                            <i class="fas fa-play"></i>
                        </button>
                    </div>`;
                document.getElementById('trailer-play-btn').addEventListener('click', () => {
                    trailerWrap.innerHTML = `<div class="trailer-iframe-wrap">
                        <iframe src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0"
                            frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>
                    </div>`;
                });
            } else if (trailerWrap) {
                trailerWrap.innerHTML = `<div class="trailer-iframe-wrap">
                    <iframe src="${game.trailer}" frameborder="0" allowfullscreen></iframe>
                </div>`;
            }
        }
    }

    // ===== IMAGES GALLERY (only if URLs provided) =====
    const validImages = (game.images || []).filter(url => url && url.trim());
    if (validImages.length > 0) {
        const imagesSection = document.getElementById('images-section');
        const imagesGallery = document.getElementById('images-gallery');
        if (imagesSection) imagesSection.style.display = '';
        if (imagesGallery) {
            imagesGallery.innerHTML = validImages.map((url, idx) => `
                <div class="gallery-item" onclick="openLightbox('${url.replace(/'/g,"\\'")}')">
                    <img src="${url}" alt="Screenshot ${idx + 1}" loading="lazy" onerror="this.closest('.gallery-item').style.display='none'">
                    <div class="gallery-zoom"><i class="fas fa-expand"></i></div>
                </div>`).join('');
        }
    }

    // ===== BUNDLES =====
    const bundlesSectionEl = document.getElementById('bundles-section');
    const bundlesGrid      = document.getElementById('bundles-grid');
    if (bundlesSectionEl && bundlesGrid && game.bundles && game.bundles.length > 0) {
        bundlesSectionEl.style.display = '';
        bundlesGrid.innerHTML = game.bundles.map(b => {
            const bPrice = b.price
                ? (isNaN(parseFloat(b.price)) ? b.price : b.price)
                : 'Free';
            return `
            <div class="bundle-card">
                <div class="bundle-card-name">${b.name || 'Bundle'}</div>
                ${b.includes ? `<div class="bundle-card-includes">${b.includes}</div>` : ''}
                <div class="bundle-card-price">${bPrice}</div>
                <button class="btn-bundle-buy"
                    data-bname="${(b.name || 'Bundle').replace(/"/g, '&quot;')}"
                    data-bprice="${bPrice}">
                    <i class="fas fa-shopping-cart"></i> Get Bundle
                </button>
            </div>`;
        }).join('');
        bundlesGrid.querySelectorAll('.btn-bundle-buy').forEach(btn => {
            btn.addEventListener('click', () => showToast(
                `"${btn.dataset.bname}" added to cart — ${btn.dataset.bprice}`
            ));
        });
    }

    // ===== PRICE SECTION =====
    const priceValEl   = document.getElementById('price-val');
    const btnBuyMain   = document.getElementById('btn-buy-main');
    const buyMainLabel = document.getElementById('buy-main-label');
    if (priceValEl) {
        if (isFree) {
            priceValEl.textContent = 'Free to Play';
            priceValEl.classList.add('free-price-val');
        } else {
            priceValEl.textContent = game.price;
        }
    }
    if (btnBuyMain) {
        if (isFree) {
            btnBuyMain.classList.add('free');
            if (buyMainLabel) buyMainLabel.textContent = 'Play Now — Free';
            btnBuyMain.querySelector('i').className = 'fas fa-play';
        } else {
            if (buyMainLabel) buyMainLabel.textContent = `Buy Now — ${game.price}`;
        }
        btnBuyMain.addEventListener('click', () => showToast(isFree
            ? `"${game.title}" is Free to Play — Enjoy!`
            : `"${game.title}" added to cart — ${game.price}`
        ));
    }

    // ===== STORY SECTION (only what admin typed, no extra) =====
    if (game.story && game.story.trim()) {
        const storySection = document.getElementById('story-section');
        const storyBody    = document.getElementById('story-body');
        if (storySection) storySection.style.display = '';
        if (storyBody) {
            storyBody.innerHTML = game.story.replace(/\n/g, '<br>');
        }
    }

    // ===== EVENTS & ANNOUNCEMENTS =====
    if (game.events && game.events.length > 0) {
        const validEvents = game.events.filter(e => e.title && e.title.trim());
        if (validEvents.length > 0) {
            const eventsSection = document.getElementById('events-section');
            const eventsList    = document.getElementById('events-list');
            if (eventsSection) eventsSection.style.display = '';
            if (eventsList) {
                eventsList.innerHTML = validEvents.map(ev => `
                    <div class="event-card">
                        <div class="event-card-icon"><i class="fas fa-bullhorn"></i></div>
                        <div class="event-card-body">
                            <div class="event-card-title">${ev.title}</div>
                            ${ev.desc ? `<div class="event-card-desc">${ev.desc.replace(/\n/g,'<br>')}</div>` : ''}
                        </div>
                    </div>`).join('');
            }
        }
    }

    // ===== SYSTEM REQUIREMENTS =====
    const sr = game.sysreq || {};
    const minReq = sr.min || {};
    const recReq = sr.rec || {};
    const minFields = [
        { label:'OS', val: minReq.os },
        { label:'CPU', val: minReq.cpu },
        { label:'RAM', val: minReq.ram },
        { label:'GPU', val: minReq.gpu },
        { label:'Storage', val: minReq.storage }
    ].filter(f => f.val && f.val.trim());
    const recFields = [
        { label:'OS', val: recReq.os },
        { label:'CPU', val: recReq.cpu },
        { label:'RAM', val: recReq.ram },
        { label:'GPU', val: recReq.gpu },
        { label:'Storage', val: recReq.storage }
    ].filter(f => f.val && f.val.trim());

    if (minFields.length > 0 || recFields.length > 0) {
        const sysreqSection = document.getElementById('sysreq-section');
        if (sysreqSection) sysreqSection.style.display = '';

        const minRows = document.getElementById('sysreq-min-rows');
        if (minRows) {
            if (minFields.length > 0) {
                minRows.innerHTML = minFields.map(f => `
                    <div class="sysreq-row">
                        <span class="sr-label">${f.label}</span>
                        <span class="sr-val">${f.val}</span>
                    </div>`).join('');
            } else {
                document.getElementById('sysreq-min-card').style.display = 'none';
            }
        }
        const recRows = document.getElementById('sysreq-rec-rows');
        if (recRows) {
            if (recFields.length > 0) {
                recRows.innerHTML = recFields.map(f => `
                    <div class="sysreq-row">
                        <span class="sr-label">${f.label}</span>
                        <span class="sr-val">${f.val}</span>
                    </div>`).join('');
            } else {
                document.getElementById('sysreq-rec-card').style.display = 'none';
            }
        }
    }

    // ===== LIGHTBOX =====
    window.openLightbox = function(src) {
        const overlay = document.getElementById('lightbox-overlay');
        const img     = document.getElementById('lightbox-img');
        if (overlay && img) {
            img.src = src;
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    };
    const lightboxOverlay = document.getElementById('lightbox-overlay');
    const lightboxClose   = document.getElementById('lightbox-close');
    function closeLightbox() {
        if (lightboxOverlay) lightboxOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxOverlay) lightboxOverlay.addEventListener('click', e => {
        if (e.target === lightboxOverlay) closeLightbox();
    });

    // ===== COMMENT TEXTAREA PLACEHOLDER =====
    const commentInput = document.getElementById('comment-input');
    if (commentInput) commentInput.placeholder = `Share your thoughts about ${game.title}...`;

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
        if (navbar) navbar.style.background = window.scrollY > 60
            ? 'rgba(4,4,8,0.99)'
            : 'rgba(7,7,14,0.92)';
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

    // ===== TOAST =====
    const toastEl = document.getElementById('gd-toast');
    function showToast(msg) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(toastEl._t);
        toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 3200);
    }

    // ===== COMMENTS =====
    const charCountEl  = document.getElementById('char-count');
    const postBtn      = document.getElementById('post-comment-btn');
    const commentsList = document.getElementById('comments-list');
    const MAX_CHARS = 300;
    let commentIdCounter = 100;

    if (commentInput) {
        commentInput.addEventListener('input', () => {
            const len = commentInput.value.length;
            if (charCountEl) {
                charCountEl.textContent = len;
                charCountEl.style.color = len > MAX_CHARS * 0.85 ? '#ff9f43' : '';
            }
            if (len > MAX_CHARS) commentInput.value = commentInput.value.slice(0, MAX_CHARS);
        });
    }

    const avatarColors = [
        'linear-gradient(135deg,#00d2ff,#3a7bd5)',
        'linear-gradient(135deg,#ff416c,#ff4b2b)',
        'linear-gradient(135deg,#11998e,#38ef7d)',
        'linear-gradient(135deg,#f7971e,#ffd200)',
        'linear-gradient(135deg,#c471ed,#f64f59)',
    ];

    if (postBtn) {
        postBtn.addEventListener('click', () => {
            const text = commentInput ? commentInput.value.trim() : '';
            if (!text) { showToast('Please write something first!'); return; }
            commentIdCounter++;
            const id = commentIdCounter;
            const color = avatarColors[id % avatarColors.length];

            const placeholder = commentsList.querySelector('.no-comments-placeholder');
            if (placeholder) placeholder.remove();

            const item = document.createElement('div');
            item.className = 'comment-item new-comment';
            item.dataset.id = id;
            item.innerHTML = `
                <div class="comment-avatar" style="background:${color}">YU</div>
                <div class="comment-body">
                    <div class="comment-header">
                        <span class="comment-user">You</span>
                        <span class="comment-time">Just now</span>
                        <button class="comment-delete-btn" title="Delete"><i class="fas fa-trash-alt"></i></button>
                    </div>
                    <p class="comment-text">${text.replace(/</g,'&lt;').replace(/>/g,'&gt;')}</p>
                    <div class="comment-reactions">
                        <button class="reaction-btn" data-reaction="like" data-id="${id}"><i class="fas fa-thumbs-up"></i> <span>0</span></button>
                        <button class="reaction-btn" data-reaction="love" data-id="${id}"><i class="fas fa-heart"></i> <span>0</span></button>
                        <button class="reaction-btn" data-reaction="fire" data-id="${id}"><i class="fas fa-fire"></i> <span>0</span></button>
                        <button class="reaction-btn" data-reaction="wow"  data-id="${id}"><i class="fas fa-surprise"></i> <span>0</span></button>
                        <button class="reaction-btn reply-btn" data-id="${id}"><i class="fas fa-reply"></i> Reply</button>
                    </div>
                </div>`;
            item.querySelector('.comment-delete-btn').addEventListener('click', () => {
                item.style.transition = 'opacity 0.3s,transform 0.3s';
                item.style.opacity = '0';
                item.style.transform = 'translateX(20px)';
                setTimeout(() => item.remove(), 300);
                showToast('Comment deleted.');
            });
            bindReactions(item);
            commentsList.prepend(item);
            commentInput.value = '';
            if (charCountEl) charCountEl.textContent = '0';
            showToast('Comment posted!');
        });
    }

    function bindReactions(container) {
        container.querySelectorAll('.reaction-btn[data-reaction]').forEach(btn => {
            btn.addEventListener('click', () => {
                const isActive = btn.classList.contains('active');
                const span = btn.querySelector('span');
                const count = parseInt(span.textContent) || 0;
                if (isActive) { btn.classList.remove('active'); span.textContent = Math.max(0,count-1); }
                else          { btn.classList.add('active');    span.textContent = count+1; }
            });
        });
    }

    // ===== REVIEWS =====
    const REVIEWS_KEY    = `sg_reviews_${gameId}`;
    const reviewInput    = document.getElementById('review-input');
    const reviewCharEl   = document.getElementById('review-char-count');
    const postReviewBtn  = document.getElementById('post-review-btn');
    const reviewsGrid    = document.getElementById('reviews-grid');
    const starSelector   = document.getElementById('star-selector');
    let selectedStars    = 0;
    let reviewIdCounter  = 200;

    function getStoredReviews() {
        try { return JSON.parse(localStorage.getItem(REVIEWS_KEY)) || []; } catch(e) { return []; }
    }
    function saveReviews(arr) { localStorage.setItem(REVIEWS_KEY, JSON.stringify(arr)); }

    function starsHtmlFn(n) {
        return Array.from({length:5}, (_,i) =>
            `<i class="${i < n ? 'fas' : 'far'} fa-star"></i>`
        ).join('');
    }

    function updateReviewSummary() {
        const reviews = getStoredReviews();
        const summaryEl   = document.getElementById('reviews-summary');
        const avgNumEl    = document.getElementById('reviews-avg-num');
        const starsEl     = document.getElementById('reviews-summary-stars');
        const countEl     = document.getElementById('reviews-count-text');
        const heroTagEl   = document.getElementById('hero-review-tag');

        if (!reviews.length) {
            if (summaryEl) summaryEl.style.display = 'none';
            if (heroTagEl) heroTagEl.innerHTML = '<i class="fas fa-star"></i> No Reviews Yet';
            return;
        }

        const avg = reviews.reduce((sum,r) => sum + r.stars, 0) / reviews.length;
        const avgFixed = avg.toFixed(1);

        if (summaryEl) summaryEl.style.display = 'flex';
        if (avgNumEl) avgNumEl.textContent = avgFixed;
        if (starsEl)  starsEl.innerHTML = starsHtmlFn(Math.round(avg));
        if (countEl)  countEl.textContent = `Based on ${reviews.length} review${reviews.length !== 1 ? 's' : ''}`;
        if (heroTagEl) heroTagEl.innerHTML = `<i class="fas fa-star"></i> ${avgFixed} / 5.0`;
    }

    function renderReviewCard(review, prepend = false) {
        const placeholder = document.getElementById('no-reviews-placeholder');
        if (placeholder) placeholder.remove();

        const card = document.createElement('div');
        card.className = 'review-card' + (prepend ? ' new-review' : '');
        card.dataset.rid = review.id;
        card.innerHTML = `
            <div class="review-top">
                <div class="reviewer-avatar" style="background:${review.color}">${review.initials}</div>
                <div>
                    <div class="reviewer-name">${review.name}</div>
                    <div class="review-stars">${starsHtmlFn(review.stars)}</div>
                    <div class="reviewer-time">${review.time}</div>
                </div>
            </div>
            <p>"${review.text.replace(/</g,'&lt;').replace(/>/g,'&gt;')}"</p>
            ${review.own ? `<button class="comment-delete-btn" title="Delete review"><i class="fas fa-trash-alt"></i></button>` : ''}
        `;
        if (review.own) {
            card.querySelector('.comment-delete-btn').addEventListener('click', () => {
                card.style.transition = 'opacity 0.3s,transform 0.3s';
                card.style.opacity = '0';
                card.style.transform = 'scale(0.92)';
                setTimeout(() => {
                    card.remove();
                    const stored = getStoredReviews().filter(r => r.id !== review.id);
                    saveReviews(stored);
                    updateReviewSummary();
                    if (reviewsGrid && !reviewsGrid.querySelector('.review-card')) {
                        reviewsGrid.innerHTML = `<div class="no-reviews-placeholder" id="no-reviews-placeholder"><i class="far fa-star"></i><p>No reviews yet. Be the first to review this game!</p></div>`;
                    }
                    showToast('Review deleted.');
                }, 300);
            });
        }
        if (prepend) reviewsGrid.prepend(card);
        else reviewsGrid.appendChild(card);
    }

    function loadExistingReviews() {
        const stored = getStoredReviews();
        stored.forEach(r => renderReviewCard(r, false));
        updateReviewSummary();
    }
    loadExistingReviews();

    // Star selector
    if (starSelector) {
        const stars = starSelector.querySelectorAll('i');
        stars.forEach((star, idx) => {
            star.addEventListener('mouseenter', () => highlightStars(idx + 1));
            star.addEventListener('mouseleave', () => highlightStars(selectedStars));
            star.addEventListener('click', () => {
                selectedStars = idx + 1;
                highlightStars(selectedStars);
            });
        });
        function highlightStars(n) {
            stars.forEach((s, i) => {
                s.style.color = i < n ? '#f9ca24' : 'rgba(255,255,255,0.2)';
            });
        }
        highlightStars(0);
    }

    if (reviewInput) {
        reviewInput.placeholder = `Write your review of ${game.title}...`;
        reviewInput.addEventListener('input', () => {
            const len = reviewInput.value.length;
            if (reviewCharEl) {
                reviewCharEl.textContent = len;
                reviewCharEl.style.color = len > 255 ? '#ff9f43' : '';
            }
            if (len > 300) reviewInput.value = reviewInput.value.slice(0, 300);
        });
    }

    if (postReviewBtn) {
        postReviewBtn.addEventListener('click', () => {
            const text = reviewInput ? reviewInput.value.trim() : '';
            if (!text) { showToast('Please write your review first!'); return; }
            if (selectedStars === 0) { showToast('Please select a star rating!'); return; }

            reviewIdCounter++;
            const id = reviewIdCounter;
            const color = avatarColors[id % avatarColors.length];

            const review = {
                id,
                name: 'You',
                initials: 'YU',
                stars: selectedStars,
                text,
                time: 'Just now',
                color,
                own: true
            };

            const stored = getStoredReviews();
            stored.unshift(review);
            saveReviews(stored);

            renderReviewCard(review, true);
            updateReviewSummary();

            reviewInput.value = '';
            if (reviewCharEl) reviewCharEl.textContent = '0';
            selectedStars = 0;
            if (starSelector) {
                starSelector.querySelectorAll('i').forEach(s => s.style.color = 'rgba(255,255,255,0.2)');
            }
            showToast('✅ Review posted!');
        });
    }

    // ===== YOUTUBE ID EXTRACTOR =====
    function extractYouTubeId(url) {
        if (!url) return null;
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([A-Za-z0-9_\-]{11})/,
            /youtube\.com\/shorts\/([A-Za-z0-9_\-]{11})/
        ];
        for (const p of patterns) {
            const m = url.match(p);
            if (m) return m[1];
        }
        return null;
    }

    // ===== REVEAL ON SCROLL =====
    const reveals = document.querySelectorAll('.trailer-wrap,.images-gallery,.bundles-grid,.price-box,.story-body,.reviews-list,.events-list,.sysreq-cards,.comments-list');
    const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.style.opacity = '1';
                e.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.06 });
    reveals.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(28px)';
        el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
        io.observe(el);
    });

});
