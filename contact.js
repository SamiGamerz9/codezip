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

    function openSupport() { if (supportSidebar) { supportSidebar.style.width = '280px'; } if (supportOverlay) { supportOverlay.classList.add('active'); } document.body.style.overflow = 'hidden'; }
    function closeSupport() { if (supportSidebar) { supportSidebar.style.width = '0'; } if (supportOverlay) { supportOverlay.classList.remove('active'); } document.body.style.overflow = ''; }

    if (supportTrigger) supportTrigger.addEventListener('click', e => { e.stopPropagation(); openSupport(); });
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSupport);
    if (supportOverlay) supportOverlay.addEventListener('click', closeSupport);

    // Message char count
    const msgTextarea = document.getElementById('ct-message');
    const msgCount = document.getElementById('msg-count');
    const MAX = 600;
    if (msgTextarea) {
        msgTextarea.addEventListener('input', () => {
            const len = msgTextarea.value.length;
            if (len > MAX) msgTextarea.value = msgTextarea.value.slice(0, MAX);
            msgCount.textContent = Math.min(len, MAX);
            msgCount.style.color = len > MAX * 0.85 ? '#ff9f43' : '';
        });
    }

    // Toast
    const toast = document.getElementById('ct-toast');
    function showToast(msg, isError = false) {
        toast.textContent = msg;
        toast.style.background = isError
            ? 'linear-gradient(135deg,#ff416c,#ff4b2b)'
            : 'linear-gradient(135deg,#00d2ff,#3a7bd5)';
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
    }

    // Form submit
    const form = document.getElementById('ct-form');
    if (form) {
        form.addEventListener('submit', e => {
            e.preventDefault();
            const name = document.getElementById('ct-name').value.trim();
            const email = document.getElementById('ct-email').value.trim();
            const subject = document.getElementById('ct-subject').value;
            const message = document.getElementById('ct-message').value.trim();

            if (!name || !email || !subject || !message) {
                showToast('Please fill in all required fields.', true);
                return;
            }

            const btn = form.querySelector('.btn-send');
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            btn.disabled = true;

            setTimeout(() => {
                form.reset();
                if (msgCount) msgCount.textContent = '0';
                btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
                btn.disabled = false;
                showToast('Message sent! We\'ll get back to you within 24–48 hours.');
            }, 1500);
        });
    }

    // Reveal on scroll
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.ct-info-grid, .ct-form-wrap').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        observer.observe(el);
    });

});
