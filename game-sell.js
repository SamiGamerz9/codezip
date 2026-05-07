document.addEventListener('DOMContentLoaded', () => {

    // ===== DYNAMIC GAME LOADER (Admin Published Games) =====
    const params  = new URLSearchParams(window.location.search);
    const gameId  = params.get('id');

    if (gameId) {
        let games = [];
        try { games = JSON.parse(localStorage.getItem('sg_admin_games')) || []; } catch(e) {}
        const game = games.find(g => String(g.id) === String(gameId));

        if (game) {
            // Page title
            document.title = `${game.title} — SG Games`;

            // Hero background
            const heroBg = document.querySelector('.game-hero-bg');
            if (heroBg && game.cover) {
                heroBg.style.backgroundImage = `url('${game.cover}')`;
            }

            // Logo / small thumb
            const logo = document.querySelector('.game-logo');
            if (logo) {
                if (game.cover) {
                    logo.src = game.cover;
                    logo.alt = game.title;
                } else {
                    logo.style.display = 'none';
                    logo.parentElement.innerHTML = `<div style="width:100px;height:100px;border-radius:20px;background:rgba(0,210,255,0.1);display:flex;align-items:center;justify-content:center;font-size:2.5rem;color:#00d2ff;border:1px solid rgba(0,210,255,0.2);"><i class='fas fa-gamepad'></i></div>`;
                }
            }

            // Title, tagline, description
            const titleEl = document.querySelector('.game-title');
            if (titleEl) titleEl.textContent = game.title;

            const taglineEl = document.querySelector('.game-tagline');
            if (taglineEl) taglineEl.textContent = game.genre ? `${game.genre} · Official SG Games Title` : 'An Official SG Games Title';

            const descEl = document.querySelector('.game-description');
            if (descEl) descEl.textContent = game.desc || 'An exciting game developed by SG Games studio. More details coming soon.';

            // Meta badges (status, platform)
            const metaTags = document.querySelector('.game-meta-tags');
            if (metaTags) {
                const statusLabel = { active: 'Available Now', beta: 'Beta Access', 'coming-soon': 'Coming Soon' }[game.status] || 'Available';
                const statusIcon  = { active: 'fa-check-circle', beta: 'fa-flask', 'coming-soon': 'fa-clock' }[game.status] || 'fa-check-circle';
                let badgesHtml = `<span class="meta-badge release"><i class="fas ${statusIcon}"></i> ${statusLabel}</span>`;
                if (game.platform) badgesHtml += `<span class="meta-badge online"><i class="fas fa-desktop"></i> ${game.platform}</span>`;
                const releaseDate = game.releaseDate ? new Date(game.releaseDate).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : null;
                if (releaseDate) badgesHtml += `<span class="meta-badge release"><i class="fas fa-calendar-alt"></i> ${releaseDate}</span>`;
                badgesHtml += `<span class="meta-badge rating"><i class="fas fa-shield-alt"></i> SG Studio</span>`;
                metaTags.innerHTML = badgesHtml;
            }

            // Genre tags
            const gameTags = document.querySelector('.game-tags');
            if (gameTags) {
                const tags = [game.genre, game.platform].filter(Boolean);
                if (game.status === 'beta')         tags.push('Beta');
                if (game.status === 'coming-soon')  tags.push('Coming Soon');
                gameTags.innerHTML = tags.map(t => `<span class="tag">${t}</span>`).join('');
            }

            // Platforms row
            const platformsRow = document.querySelector('.game-platforms');
            if (platformsRow) {
                if (game.platform) {
                    platformsRow.innerHTML = `
                        <span class="platform-title">Available On:</span>
                        <div class="platforms">
                            <span class="platform"><i class="fas fa-desktop"></i> ${game.platform}</span>
                        </div>`;
                } else {
                    platformsRow.style.display = 'none';
                }
            }

            // Trailer thumbnail
            const trailerImg = document.querySelector('.trailer-img');
            if (trailerImg && game.cover) {
                trailerImg.src = game.cover;
                trailerImg.alt = game.title + ' Trailer';
            }

            // Screenshots — replace with cover or placeholder
            document.querySelectorAll('.screenshot').forEach((img, i) => {
                if (game.cover) {
                    img.src = game.cover;
                    img.dataset.full = game.cover;
                }
            });

            // Purchase section heading
            document.querySelectorAll('.sec-title').forEach(el => {
                if (el.closest('.purchase-section')) el.textContent = `Get ${game.title}`;
            });

            // Purchase cards — update price
            const isFree = !game.price || game.price.toString().toLowerCase() === 'free' || game.price === '0';
            const priceVal = isFree ? 0 : parseFloat(game.price) || 0;

            const standardCard = document.querySelector('.purchase-card.standard');
            if (standardCard) {
                standardCard.querySelector('h3').textContent = game.title;
                const priceEl = standardCard.querySelector('.purchase-price');
                if (priceEl) priceEl.textContent = isFree ? 'Free to Play' : `$${priceVal.toFixed(2)}`;
                const buyBtn = standardCard.querySelector('.btn-purchase');
                if (buyBtn) {
                    if (isFree) {
                        buyBtn.innerHTML = '<i class="fas fa-play"></i> Play Now';
                        buyBtn.onclick = () => showToast(`"${game.title}" — Free to Play! Enjoy!`);
                    } else {
                        buyBtn.innerHTML = '<i class="fas fa-shopping-cart"></i> Buy Now';
                        buyBtn.onclick = () => showToast(`"${game.title}" added to cart — $${priceVal.toFixed(2)}`);
                    }
                }
            }

            const bundleCard = document.querySelector('.purchase-card.bundle');
            if (bundleCard) {
                bundleCard.querySelector('h3').textContent = `${game.title} — Ultimate Bundle`;
                const bundlePrice = isFree ? 0 : +(priceVal * 2).toFixed(2);
                const bundleOld   = isFree ? 0 : +(priceVal * 3).toFixed(2);
                const priceGrp = bundleCard.querySelector('.purchase-price-group');
                if (priceGrp) {
                    priceGrp.querySelector('.price-old').textContent   = isFree ? '' : `$${bundleOld.toFixed(2)}`;
                    priceGrp.querySelector('.purchase-price').textContent = isFree ? 'Free' : `$${bundlePrice.toFixed(2)}`;
                }
                const bundleBtn = bundleCard.querySelector('.btn-purchase');
                if (bundleBtn) {
                    bundleBtn.onclick = () => showToast(isFree
                        ? `"${game.title} Bundle" — Free! Enjoy!`
                        : `"${game.title} Ultimate Bundle" added to cart — $${bundlePrice.toFixed(2)}`
                    );
                }
            }

            // Story section — update with game description
            const storyText = document.querySelector('.story-text');
            if (storyText) {
                storyText.innerHTML = `<p>${game.desc || 'The story of ' + game.title + ' is shrouded in mystery. Stay tuned for more details from SG Games.'}</p>
                    <p>Developed exclusively by <strong>SG Games Studio</strong>, this title promises an unforgettable experience for all players.</p>`;
            }
            const storyImg = document.querySelector('.story-img-wrap img');
            if (storyImg && game.cover) {
                storyImg.src = game.cover;
                storyImg.alt = game.title;
            }

            // Comment textarea placeholder
            const commentInput = document.getElementById('comment-input');
            if (commentInput) commentInput.placeholder = `Share your thoughts about ${game.title}...`;
        }
    }

    // ===== HAMBURGER =====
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

    // ===== NAVBAR SCROLL =====
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        navbar.style.background = window.scrollY > 60 ? 'rgba(4,4,8,0.99)' : 'rgba(7,7,14,0.9)';
    });

    // ===== SUPPORT SIDEBAR =====
    const supportTrigger  = document.getElementById('support-trigger');
    const supportSidebar  = document.getElementById('support-sidebar');
    const closeSidebarBtn = document.getElementById('close-sidebar');
    const supportOverlay  = document.getElementById('support-overlay');

    function openSupport()  { supportSidebar.style.width = '280px'; supportOverlay.classList.add('active'); document.body.style.overflow = 'hidden'; }
    function closeSupport() { supportSidebar.style.width = '0'; supportOverlay.classList.remove('active'); document.body.style.overflow = ''; }

    if (supportTrigger)  supportTrigger.addEventListener('click', e => { e.stopPropagation(); openSupport(); });
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSupport);
    if (supportOverlay)  supportOverlay.addEventListener('click', closeSupport);

    // ===== TOAST =====
    const toast = document.getElementById('gs-toast');
    function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }
    window.showToast = showToast;

    // ===== YOUTUBE TRAILER MODAL =====
    const YT_VIDEO_ID = 'dQw4w9WgXcQ';

    const trailerBtn  = document.getElementById('trailer-btn');
    const trailerModal = document.getElementById('trailer-modal');
    const modalOverlay = document.getElementById('modal-overlay');
    const modalClose   = document.getElementById('modal-close');
    const ytIframe     = document.getElementById('yt-iframe');

    function openTrailer()  { ytIframe.src = `https://www.youtube.com/embed/${YT_VIDEO_ID}?autoplay=1&rel=0`; trailerModal.classList.add('open'); document.body.style.overflow = 'hidden'; }
    function closeTrailer() { ytIframe.src = ''; trailerModal.classList.remove('open'); document.body.style.overflow = ''; }

    if (trailerBtn)   trailerBtn.addEventListener('click', openTrailer);
    if (modalClose)   modalClose.addEventListener('click', closeTrailer);
    if (modalOverlay) modalOverlay.addEventListener('click', closeTrailer);

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') { closeTrailer(); closeLightbox(); }
    });

    // ===== SCREENSHOT LIGHTBOX =====
    const lightbox      = document.getElementById('lightbox');
    const lightboxImg   = document.getElementById('lightbox-img');
    const lightboxClose = document.getElementById('lightbox-close');

    function openLightbox(src)  { lightboxImg.src = src; lightbox.classList.add('open'); document.body.style.overflow = 'hidden'; }
    function closeLightbox()    { lightbox.classList.remove('open'); document.body.style.overflow = ''; }

    document.querySelectorAll('.screenshot').forEach(img => {
        img.addEventListener('click', () => openLightbox(img.dataset.full || img.src));
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightbox) lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

    // ===== PURCHASE (default / static games) =====
    window.handleBuy = function(edition, price) {
        showToast(`"${edition}" added to cart — $${price.toFixed(2)}`);
    };

    // ===== COMMENT SECTION =====
    const commentInput  = document.getElementById('comment-input');
    const charCount     = document.getElementById('char-count');
    const postBtn       = document.getElementById('post-comment-btn');
    const commentsList  = document.getElementById('comments-list');
    const MAX_CHARS = 300;
    let commentIdCounter = 100;

    if (commentInput) {
        commentInput.addEventListener('input', () => {
            const len = commentInput.value.length;
            charCount.textContent = len;
            charCount.style.color = len > MAX_CHARS * 0.85 ? '#ff9f43' : '';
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
            const text = commentInput.value.trim();
            if (!text) { showToast('Please write something first!'); return; }

            commentIdCounter++;
            const id = commentIdCounter;
            const colorIdx = id % avatarColors.length;

            const item = document.createElement('div');
            item.className = 'comment-item new-comment';
            item.dataset.id = id;
            item.innerHTML = `
                <div class="comment-avatar" style="background:${avatarColors[colorIdx]}">YU</div>
                <div class="comment-body">
                    <div class="comment-header">
                        <span class="comment-user">You</span>
                        <span class="comment-time">Just now</span>
                        <button class="comment-delete-btn" title="Delete comment"><i class="fas fa-trash-alt"></i></button>
                    </div>
                    <p class="comment-text">${text.replace(/</g,'&lt;').replace(/>/g,'&gt;')}</p>
                    <div class="comment-reactions">
                        <button class="reaction-btn" data-reaction="like" data-id="${id}"><i class="fas fa-thumbs-up"></i> <span>0</span></button>
                        <button class="reaction-btn" data-reaction="love" data-id="${id}"><i class="fas fa-heart"></i> <span>0</span></button>
                        <button class="reaction-btn" data-reaction="fire" data-id="${id}"><i class="fas fa-fire"></i> <span>0</span></button>
                        <button class="reaction-btn" data-reaction="wow" data-id="${id}"><i class="fas fa-surprise"></i> <span>0</span></button>
                        <button class="reaction-btn reply-btn" data-id="${id}"><i class="fas fa-reply"></i> Reply</button>
                    </div>
                </div>`;

            item.querySelector('.comment-delete-btn').addEventListener('click', () => {
                item.style.transition = 'opacity 0.3s, transform 0.3s';
                item.style.opacity = '0';
                item.style.transform = 'translateX(20px)';
                setTimeout(() => item.remove(), 300);
                showToast('Comment deleted.');
            });

            commentsList.prepend(item);
            commentInput.value = '';
            charCount.textContent = '0';
            showToast('Comment posted!');
            bindReactions(item);
        });
    }

    // ===== REACTIONS =====
    function bindReactions(container) {
        container.querySelectorAll('.reaction-btn[data-reaction]').forEach(btn => {
            btn.addEventListener('click', () => {
                const isActive = btn.classList.contains('active');
                const span = btn.querySelector('span');
                let count = parseInt(span.textContent) || 0;
                if (isActive) { btn.classList.remove('active'); span.textContent = Math.max(0, count - 1); }
                else          { btn.classList.add('active');    span.textContent = count + 1; }
            });
        });
        container.querySelectorAll('.reply-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (commentInput) {
                    commentInput.focus();
                    commentInput.placeholder = 'Write your reply...';
                    commentInput.scrollIntoView({ behavior:'smooth', block:'center' });
                }
            });
        });
    }

    document.querySelectorAll('.comment-item').forEach(item => bindReactions(item));

    // ===== REVEAL ON SCROLL =====
    const reveals = document.querySelectorAll('.reviews-grid,.events-grid,.purchase-grid,.sysreq-grid,.story-grid,.comments-list,.screenshots-grid');
    const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    reveals.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        io.observe(el);
    });

});
