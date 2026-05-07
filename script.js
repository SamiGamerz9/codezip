document.addEventListener('DOMContentLoaded', () => {

    // ===================== HERO CANVAS PARTICLE ANIMATION =====================
    const canvas = document.getElementById('hero-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let animId;

        function resizeCanvas() {
            canvas.width  = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });

        function initParticles() {
            particles = [];
            const count = Math.floor((canvas.width * canvas.height) / 10000);
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    r: Math.random() * 2 + 1,
                    alpha: Math.random() * 0.6 + 0.2
                });
            }
        }
        initParticles();

        const LINK_DIST = 130;
        const C1 = 'rgba(0,210,255,';
        const C2 = 'rgba(58,123,213,';

        function drawFrame() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width)  p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = C1 + p.alpha + ')';
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const dx = p.x - q.x;
                    const dy = p.y - q.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < LINK_DIST) {
                        const op = (1 - dist / LINK_DIST) * 0.35;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.strokeStyle = (i % 2 === 0 ? C1 : C2) + op + ')';
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }
            }
            animId = requestAnimationFrame(drawFrame);
        }
        drawFrame();
    }

    // ===================== REVEAL ON SCROLL =====================
    const revealElements = document.querySelectorAll('.reveal');

    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        revealElements.forEach(el => {
            const elementTop = el.getBoundingClientRect().top;
            if (elementTop < windowHeight - 100) {
                el.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();

    // ===================== NAVBAR SCROLL EFFECT =====================
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(5,5,5,0.97)';
        } else {
            navbar.style.background = 'rgba(10,10,10,0.85)';
        }
    });

    // ===================== HAMBURGER MENU =====================
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');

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
    const closeSidebar   = document.getElementById('close-sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');

    function openSidebar() {
        supportSidebar.style.width = '280px';
        sidebarOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeSidebarFn() {
        supportSidebar.style.width = '0';
        sidebarOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (supportTrigger && supportSidebar && closeSidebar) {
        supportTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            openSidebar();
        });
        closeSidebar.addEventListener('click', closeSidebarFn);
        sidebarOverlay.addEventListener('click', closeSidebarFn);
    }

    // ===================== SMOOTH SCROLLING =====================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const navbarHeight = navbar ? navbar.offsetHeight : 0;
                const targetTop = targetElement.getBoundingClientRect().top + window.scrollY - navbarHeight;
                window.scrollTo({ top: targetTop, behavior: 'smooth' });
            }
        });
    });

    // ===================== HERO VIDEO FALLBACK =====================
    const heroVideo = document.getElementById('hero-video');
    if (heroVideo) {
        heroVideo.addEventListener('error', () => {
            heroVideo.style.display = 'none';
        });
    }

    // ===================== HOME GAMES SECTION =====================
    const homeGamesGrid = document.getElementById('home-games-grid');
    const homeGamesEmpty = document.getElementById('home-games-empty');

    if (homeGamesGrid) {
        function loadHomeGames() {
            let games = [];
            try {
                games = JSON.parse(localStorage.getItem('sg_home_games') || '[]');
            } catch(e) {}

            if (games.length === 0) {
                homeGamesGrid.innerHTML = '';
                if (homeGamesEmpty) homeGamesEmpty.style.display = 'flex';
            } else {
                if (homeGamesEmpty) homeGamesEmpty.style.display = 'none';
                homeGamesGrid.innerHTML = games.map(g => {
                    const badgeClass = g.badge === 'Hot' ? 'hot' : g.badge === 'Free' ? 'free' : '';
                    const priceDisplay = g.price && g.price.toLowerCase().includes('free') ? `<span class="game-price free-price">${g.price}</span>` : `<span class="game-price">${g.price || 'Free'}</span>`;
                    const link = g.link || 'game-store.html';
                    return `
                    <div class="game-card" onclick="window.location='${link}'" style="cursor:pointer;">
                        <div class="game-card-img">
                            <img src="${g.cover || 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&q=80'}" alt="${g.title}">
                            ${g.badge ? `<span class="game-badge ${badgeClass}">${g.badge}</span>` : ''}
                        </div>
                        <div class="game-card-body">
                            <h3>${g.title}</h3>
                            <p class="game-desc">${g.desc || ''}</p>
                            <div class="game-card-footer">
                                ${priceDisplay}
                                <a href="${link}" class="btn-game">Play Now <i class="fas fa-play"></i></a>
                            </div>
                        </div>
                    </div>`;
                }).join('');
            }
        }
        loadHomeGames();
    }

});
