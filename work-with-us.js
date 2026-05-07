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

    // Navbar scroll effect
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

    // Roles Filter
    const filterBtns = document.querySelectorAll('.filter-btn');
    const roleCards = document.querySelectorAll('.role-card');
    const noRolesMsg = document.getElementById('no-roles-msg');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            let visible = 0;
            roleCards.forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.style.display = 'flex';
                    visible++;
                } else {
                    card.style.display = 'none';
                }
            });
            noRolesMsg.style.display = visible === 0 ? 'flex' : 'none';
        });
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const target = document.querySelector(a.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Apply Form
    const form = document.getElementById('apply-form-el');
    const successMsg = document.getElementById('apply-success');
    const submitBtn = document.getElementById('btn-submit-app');

    // Check if role is pre-selected from URL
    const urlParams = new URLSearchParams(window.location.search);
    const roleParam = urlParams.get('role');
    if (roleParam) {
        const roleSelect = document.getElementById('f-role');
        const options = Array.from(roleSelect.options);
        const match = options.find(o => o.value.toLowerCase().includes(roleParam.toLowerCase()));
        if (match) roleSelect.value = match.value;
    }

    form.addEventListener('submit', e => {
        e.preventDefault();

        const name = document.getElementById('f-name').value.trim();
        const email = document.getElementById('f-email').value.trim();
        const role = document.getElementById('f-role').value;
        const message = document.getElementById('f-message').value.trim();
        const experience = document.getElementById('f-experience').value;

        if (!name || !email || !role || !message || !experience) {
            showFormError('Please fill in all required fields.');
            return;
        }

        if (!isValidEmail(email)) {
            showFormError('Please enter a valid email address.');
            return;
        }

        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
        submitBtn.disabled = true;

        // Simulate submission (replace with real backend/email service)
        setTimeout(() => {
            form.style.display = 'none';
            successMsg.style.display = 'flex';
        }, 1500);
    });

    function showFormError(msg) {
        let errEl = document.getElementById('form-error-msg');
        if (!errEl) {
            errEl = document.createElement('div');
            errEl.id = 'form-error-msg';
            errEl.className = 'form-error-msg';
            form.insertBefore(errEl, form.firstChild);
        }
        errEl.innerHTML = '<i class="fas fa-exclamation-circle"></i> ' + msg;
        errEl.style.display = 'flex';
        setTimeout(() => { errEl.style.display = 'none'; }, 4000);
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // Animate stats on scroll
    const statVals = document.querySelectorAll('.wwu-stat-val');
    let statsAnimated = false;

    function animateStats() {
        if (statsAnimated) return;
        const statsSection = document.querySelector('.wwu-stats');
        if (!statsSection) return;
        const rect = statsSection.getBoundingClientRect();
        if (rect.top < window.innerHeight - 100) {
            statsAnimated = true;
            statVals.forEach(el => {
                el.style.opacity = '0';
                el.style.transform = 'translateY(20px)';
                el.style.transition = 'all 0.5s ease';
                setTimeout(() => {
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                }, 200);
            });
        }
    }

    window.addEventListener('scroll', animateStats);
    animateStats();

    // Scroll reveal for cards
    const revealEls = document.querySelectorAll('.perk-card, .role-card, .process-step');
    function revealOnScroll() {
        revealEls.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight - 60) {
                el.classList.add('revealed');
            }
        });
    }
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();

});
