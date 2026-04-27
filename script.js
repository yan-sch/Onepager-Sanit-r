/* ============================================================
   HEADER POSITIONING — align header flush below emergency banner
   ============================================================ */
const emergencyBanner = document.getElementById('emergencyBanner');
const mainHeader      = document.getElementById('mainHeader');

function setHeaderTop() {
    if (emergencyBanner && mainHeader) {
        mainHeader.style.top = emergencyBanner.offsetHeight + 'px';
    }
}
setHeaderTop();
window.addEventListener('resize', setHeaderTop);


/* ============================================================
   SMOOTH SCROLL — offset accounts for sticky elements
   ============================================================ */
function getStickyOffset() {
    const bannerH = emergencyBanner ? emergencyBanner.offsetHeight : 0;
    const headerH = mainHeader     ? mainHeader.offsetHeight      : 0;
    return bannerH + headerH + 8;
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - getStickyOffset();
        window.scrollTo({ top, behavior: 'smooth' });
        closeMobileMenu();
    });
});


/* ============================================================
   SCROLL EVENTS — header shadow + active nav + back-to-top
   ============================================================ */
const navLinks  = document.querySelectorAll('.nav-link');
const backToTop = document.getElementById('backToTop');
const sections  = [...document.querySelectorAll('section[id]')];

window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    // header shadow
    mainHeader.classList.toggle('shadow-deep', scrollY > 60);

    // active nav highlight
    let current = '';
    sections.forEach(sec => {
        if (scrollY >= sec.offsetTop - getStickyOffset() - 40) {
            current = sec.id;
        }
    });
    navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });

    // back-to-top visibility
    if (backToTop) backToTop.classList.toggle('visible', scrollY > 400);
}, { passive: true });

if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}


/* ============================================================
   MOBILE MENU
   ============================================================ */
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
});

function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    document.body.style.overflow = '';
}

// close on outside click
document.addEventListener('click', e => {
    if (!mainHeader.contains(e.target)) closeMobileMenu();
});


/* ============================================================
   REVEAL ON SCROLL (IntersectionObserver)
   ============================================================ */
const revealObserver = new IntersectionObserver(
    entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObserver.unobserve(entry.target);
        }
    }),
    { threshold: 0.1 }
);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


/* ============================================================
   COUNTER ANIMATION
   ============================================================ */
function animateCount(el, target, suffix) {
    const duration = 1600;
    const start    = performance.now();
    const update   = now => {
        const progress = Math.min((now - start) / duration, 1);
        const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
}

const statsEl = document.querySelector('.hero-stats');
let countersDone = false;

const statsObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !countersDone) {
        countersDone = true;
        document.querySelectorAll('.stat-num[data-target]').forEach(el => {
            const target = parseInt(el.dataset.target, 10);
            const suffix = el.dataset.suffix || '';
            animateCount(el, target, suffix);
        });
        statsObserver.disconnect();
    }
}, { threshold: 0.5 });

if (statsEl) statsObserver.observe(statsEl);


/* ============================================================
   GALLERY LIGHTBOX
   ============================================================ */
const lightbox   = document.getElementById('lightbox');
const lbImg      = document.getElementById('lbImg');
const lbCaption  = document.getElementById('lbCaption');
const lbClose    = document.getElementById('lbClose');
const lbPrev     = document.getElementById('lbPrev');
const lbNext     = document.getElementById('lbNext');

const galleryItems = [...document.querySelectorAll('.gallery-item')];
let currentLbIndex = 0;

const galleryData = galleryItems.map(item => ({
    full:    item.dataset.full,
    caption: item.dataset.caption || '',
    alt:     item.querySelector('img')?.alt || ''
}));

function openLightbox(index) {
    currentLbIndex = index;
    showLbImage();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
}

function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
}

function showLbImage() {
    const d   = galleryData[currentLbIndex];
    lbImg.src = d.full;
    lbImg.alt = d.alt;
    lbCaption.textContent = d.caption;
}

function lbStep(dir) {
    currentLbIndex = (currentLbIndex + dir + galleryData.length) % galleryData.length;
    showLbImage();
}

galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
});

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click',  () => lbStep(-1));
lbNext.addEventListener('click',  () => lbStep(1));

lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')   lbStep(-1);
    if (e.key === 'ArrowRight')  lbStep(1);
});

// touch swipe support for lightbox
let lbTouchStartX = 0;
lightbox.addEventListener('touchstart', e => { lbTouchStartX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', e => {
    const diff = lbTouchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) lbStep(diff > 0 ? 1 : -1);
}, { passive: true });


/* ============================================================
   CONTACT FORM (simulated submit)
   ============================================================ */
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const btn = this.querySelector('#submitBtn');
        btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Wird gesendet …';
        btn.disabled  = true;

        setTimeout(() => {
            this.innerHTML = `
                <div class="form-success" style="display:block">
                    <i class="fas fa-circle-check"></i>
                    <h3>Nachricht gesendet!</h3>
                    <p>Vielen Dank für Ihre Anfrage. Wir melden uns innerhalb von 24 Stunden bei Ihnen.</p>
                </div>`;
        }, 1500);
    });
}
