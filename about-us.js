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

    // Support sidebar
    const supportTrigger = document.getElementById('support-trigger');
    const supportSidebar = document.getElementById('support-sidebar');
    const closeSidebarBtn = document.getElementById('close-sidebar');
    const supportOverlay = document.getElementById('support-overlay');

    if (supportTrigger) {
        supportTrigger.addEventListener('click', e => {
            e.stopPropagation();
            supportSidebar.style.width = '280px';
            supportOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSupport);
    if (supportOverlay) supportOverlay.addEventListener('click', closeSupport);
    function closeSupport() {
        if (supportSidebar) supportSidebar.style.width = '0';
        if (supportOverlay) supportOverlay.classList.remove('active');
        document.body.style.overflow = '';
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

    document.querySelectorAll('.studio-grid, .members-grid, .members-grid-4, .partners-grid, .mission-box, .studio-stats').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        observer.observe(el);
    });
});
