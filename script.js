/**
 * Transfer Chair - AA Alive Sdn. Bhd.
 * Sales-only website — premium interactions with enhanced animations
 * Purple-Emerald theme with warm neutrals
 */

// =============================================
// ChatBaby lead tracking for Google Ads visits (gclid).
// Only links to the company's own WhatsApp number (wa.me/60...) count as a lead
// and get a [REF:...] tag; a share link (wa.me/?text=...) is left alone.
// =============================================
(function () {
    if (window.__tcLeadTracker) return;
    window.__tcLeadTracker = true;
    try {
        var g = new URLSearchParams(location.search).get('gclid');
        if (g) { localStorage.setItem('gclid', g); localStorage.setItem('gclid_landing', location.pathname); }
    } catch (e) {}
    function R() {
        var c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = '';
        for (var i = 0; i < 6; i++) r += c.charAt(Math.floor(Math.random() * c.length));
        return r;
    }
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href*="wa.me/60"]');
        if (!a) return;
        var g;
        try { g = localStorage.getItem('gclid'); } catch (_) {}
        if (!g) return;
        if (a.getAttribute('data-ref')) return;
        var ref = R();
        try {
            fetch('https://chatbaby-api.onrender.com/api/v1/tracking/lead', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ref: ref, gclid: g, page: location.pathname, landing: localStorage.getItem('gclid_landing') || location.pathname, timestamp: Date.now() }),
                mode: 'cors', keepalive: true
            }).catch(function () {});
        } catch (_) {}
        var u = a.href;
        a.href = u + (u.indexOf('?text=') > -1 ? '%20%5BREF:' + ref + '%5D' : (u.indexOf('?') > -1 ? '&text=%5BREF:' + ref + '%5D' : '?text=%5BREF:' + ref + '%5D'));
        a.setAttribute('data-ref', '1');
    }, true);
})();

// =============================================
// Floating WhatsApp / back-to-top buttons step aside while a link or button
// passes underneath them, so they never cover "Call Terus", "Beli Sekarang" etc.
// =============================================
(function () {
    function init() {
        var floats = Array.prototype.slice.call(document.querySelectorAll('.whatsapp-float, .back-to-top'));
        if (!floats.length || !('IntersectionObserver' in window)) return;
        var io = null, covered = new Set();
        var targets = Array.prototype.filter.call(
            document.querySelectorAll('a[href], button, summary, input, select, textarea'),
            function (el) { return !floats.some(function (f) { return f === el || f.contains(el); }); }
        );
        function setup() {
            if (io) io.disconnect();
            covered.clear();
            document.body.classList.remove('float-yield');
            var top = Infinity, left = Infinity;
            floats.forEach(function (f) {
                var r = f.getBoundingClientRect();
                if (r.width && r.height) { top = Math.min(top, r.top); left = Math.min(left, r.left); }
            });
            if (top === Infinity) return;
            var m = '-' + Math.max(0, Math.floor(top - 8)) + 'px 0px 0px -' + Math.max(0, Math.floor(left - 8)) + 'px';
            io = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) { if (e.isIntersecting) covered.add(e.target); else covered.delete(e.target); });
                document.body.classList.toggle('float-yield', covered.size > 0);
            }, { rootMargin: m, threshold: 0 });
            targets.forEach(function (t) { io.observe(t); });
        }
        setup();
        var tm;
        window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(setup, 200); }, { passive: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

// =============================================
// Google Ads conversion tracking
// Fires alongside default link behavior (preserves target="_blank").
// gtag uses sendBeacon transport so events aren't dropped on nav.
// =============================================
(function () {
    const WA_SEND_TO = 'AW-795120559/KTefCPqF1KEcEK-nkvsC';
    const TEL_SEND_TO = 'AW-795120559/Dc20CNbEwKEcEK-nkvsC';

    const bind = () => {
        document.querySelectorAll('a[href*="wa.me/60"]').forEach(a => {
            if (a.dataset.convBound) return;
            a.dataset.convBound = '1';
            a.addEventListener('click', () => {
                if (typeof gtag === 'function') {
                    gtag('event', 'conversion', { send_to: WA_SEND_TO });
                }
            });
        });
        document.querySelectorAll('a[href^="tel:"]').forEach(a => {
            if (a.dataset.convBound) return;
            a.dataset.convBound = '1';
            a.addEventListener('click', () => {
                if (typeof gtag === 'function') {
                    gtag('event', 'conversion', { send_to: TEL_SEND_TO });
                }
            });
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bind);
    } else {
        bind();
    }
})();

// =============================================
// Performance: Throttle scroll events
// =============================================
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

document.addEventListener('DOMContentLoaded', () => {
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Elements
    const header = document.getElementById('header');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');

    // Cache scrollHeight to avoid repeated layout queries
    let cachedDocHeight = document.documentElement.scrollHeight - window.innerHeight;
    const updateCachedDocHeight = throttle(() => {
        cachedDocHeight = document.documentElement.scrollHeight - window.innerHeight;
    }, 500);
    window.addEventListener('resize', updateCachedDocHeight, { passive: true });

    // =============================================
    // Create Scroll Progress Bar
    // =============================================
    const createScrollProgress = () => {
        if (prefersReducedMotion) return;

        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        document.body.prepend(progressBar);

        const updateProgress = () => {
            const scrollTop = window.scrollY;
            const progress = (scrollTop / cachedDocHeight) * 100;
            progressBar.style.width = `${progress}%`;
        };

        window.addEventListener('scroll', throttle(updateProgress, 100), { passive: true });
        updateProgress();
    };

    createScrollProgress();

    // =============================================
    // Create Parallax Orbs
    // =============================================
    const createParallaxOrbs = () => {
        if (prefersReducedMotion || window.innerWidth < 768) return;

        const orbsContainer = document.createElement('div');
        orbsContainer.className = 'parallax-orbs-container';
        orbsContainer.innerHTML = `
            <div class="parallax-orb orb-1"></div>
            <div class="parallax-orb orb-2"></div>
            <div class="parallax-orb orb-3"></div>
        `;
        document.body.prepend(orbsContainer);

        const orbs = document.querySelectorAll('.parallax-orb');
        let mouseX = 0, mouseY = 0;
        let currentX = 0, currentY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
            mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        const animateOrbs = () => {
            currentX += (mouseX - currentX) * 0.05;
            currentY += (mouseY - currentY) * 0.05;

            orbs.forEach((orb, index) => {
                const speed = (index + 1) * 15;
                const x = currentX * speed;
                const y = currentY * speed;
                orb.style.transform = `translate(${x}px, ${y}px)`;
            });

            requestAnimationFrame(animateOrbs);
        };

        animateOrbs();
    };

    createParallaxOrbs();

    // =============================================
    // Header Scroll Effect - Glass Morphism
    // =============================================
    const handleHeaderScroll = () => {
        if (window.scrollY > 20) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', throttle(handleHeaderScroll, 100), { passive: true });
    handleHeaderScroll();

    // =============================================
    // Smooth Scroll with Offset
    // =============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();

                // Close mobile menu if open
                if (navMenu) {
                    navMenu.classList.remove('open');
                    navToggle?.classList.remove('active');
                }

                const headerHeight = header.offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: prefersReducedMotion ? 'auto' : 'smooth'
                });
            }
        });
    });

    // =============================================
    // Mobile Navigation - Enhanced
    // =============================================
    if (navToggle && navMenu) {
        const closeMenu = () => {
            navMenu.classList.remove('open');
            navToggle.classList.remove('active');
            navToggle.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        };

        navToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('open');
            navToggle.classList.toggle('active');
            navToggle.setAttribute('aria-expanded', String(isOpen));
            document.body.style.overflow = isOpen ? 'hidden' : '';
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                closeMenu();
            }
        });

        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('open')) {
                closeMenu();
            }
        });
    }

    // =============================================
    // States Toggle - Show/Hide locations
    // =============================================
    const statesToggle = document.getElementById('statesToggle');
    const stateBoxes = document.querySelector('.state-boxes');
    if (statesToggle && stateBoxes) {
        statesToggle.addEventListener('click', () => {
            const isExpanded = stateBoxes.classList.toggle('expanded');
            statesToggle.textContent = isExpanded ? 'Tutup Lokasi' : 'Lihat Semua Lokasi';
        });
    }

    // =============================================
    // FAQ Accordion (Single Open)
    // =============================================
    document.querySelectorAll('.faq-item').forEach(item => {
        item.addEventListener('toggle', () => {
            if (item.open) {
                document.querySelectorAll('.faq-item').forEach(other => {
                    if (other !== item) other.removeAttribute('open');
                });
            }
        });
    });

    // =============================================
    // Card Tilt Effect
    // =============================================
    const initCardTilt = () => {
        if (prefersReducedMotion || window.innerWidth < 1024) return;

        const cards = document.querySelectorAll('.benefit-card, .why-card, .comparison-card');

        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const tiltX = (y - centerY) / 20;
                const tiltY = (centerX - x) / 20;

                card.style.setProperty('--tilt-x', `${tiltX}deg`);
                card.style.setProperty('--tilt-y', `${tiltY}deg`);
            });

            card.addEventListener('mouseleave', () => {
                card.style.setProperty('--tilt-x', '0deg');
                card.style.setProperty('--tilt-y', '0deg');
            });
        });
    };

    initCardTilt();

    // =============================================
    // Staggered Reveal Animations (Safe - content always visible as fallback)
    // =============================================
    const initRevealAnimations = () => {
        const revealElements = document.querySelectorAll(
            '.benefit-card, .comparison-card, .step-card, .why-card, .coverage-item, .faq-item, .section-header'
        );

        // Skip animations if reduced motion or no IntersectionObserver
        if (!('IntersectionObserver' in window) || prefersReducedMotion) {
            return; // Content already visible by default
        }

        // Group elements by parent section for staggered animation
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Find siblings for stagger effect
                    const parent = entry.target.parentElement;
                    const siblings = Array.from(parent.children).filter(
                        child => child.matches('.benefit-card, .comparison-card, .step-card, .why-card, .coverage-item, .faq-item')
                    );
                    const index = siblings.indexOf(entry.target);
                    const delay = index >= 0 ? index * 80 : 0;

                    setTimeout(() => {
                        entry.target.classList.add('revealed');
                    }, delay);

                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -30px 0px'
        });

        // Add classes and observe - use will-animate so content is visible if JS fails
        revealElements.forEach(el => {
            el.classList.add('reveal', 'will-animate');
            observer.observe(el);
        });

        // Fallback: Show all content after 3 seconds if observer didn't trigger
        setTimeout(() => {
            revealElements.forEach(el => {
                if (!el.classList.contains('revealed')) {
                    el.classList.add('revealed');
                }
            });
        }, 3000);
    };

    initRevealAnimations();

    // =============================================
    // Number Counter Animation
    // =============================================
    const initNumberCounters = () => {
        if (prefersReducedMotion) return;

        const counters = document.querySelectorAll('.coverage-stat strong');

        const animateCounter = (element, target, suffix = '') => {
            const duration = 2000;
            let start = null;

            const step = (timestamp) => {
                if (!start) start = timestamp;
                const progress = Math.min((timestamp - start) / duration, 1);
                element.textContent = Math.floor(progress * target) + suffix;
                if (progress < 1) {
                    requestAnimationFrame(step);
                }
            };

            requestAnimationFrame(step);
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const text = entry.target.textContent;
                    // Parse numbers like "4-24", "100%", "24/7"
                    if (text.includes('%')) {
                        animateCounter(entry.target, 100, '%');
                    } else if (text.includes('/')) {
                        // Keep as is for 24/7
                        entry.target.textContent = '24/7';
                    } else if (text.includes('-')) {
                        // Keep as is for ranges like 4-24
                    }
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(counter => observer.observe(counter));
    };

    initNumberCounters();

    // =============================================
    // Track WhatsApp Clicks (for analytics)
    // =============================================
    document.querySelectorAll('a[href^="https://wa.me/60"]').forEach(link => {
        link.addEventListener('click', () => {
            if (typeof gtag === 'function') {
                gtag('event', 'whatsapp_click', {
                    event_category: 'engagement',
                    event_label: 'WhatsApp Contact'
                });
            }
        });
    });

    // =============================================
    // Track Phone Clicks (for analytics)
    // =============================================
    document.querySelectorAll('a[href^="tel:"]').forEach(link => {
        link.addEventListener('click', () => {
            if (typeof gtag === 'function') {
                gtag('event', 'phone_click', {
                    event_category: 'engagement',
                    event_label: 'Phone Contact'
                });
            }
        });
    });

    // =============================================
    // Button Ripple Effect
    // =============================================
    const initRippleEffect = () => {
        if (prefersReducedMotion || 'ontouchstart' in window) return;

        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', function(e) {
                const rect = this.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                const ripple = document.createElement('span');
                ripple.style.cssText = `
                    position: absolute;
                    width: 0;
                    height: 0;
                    background: rgba(255,255,255,0.3);
                    border-radius: 50%;
                    transform: translate(-50%, -50%);
                    pointer-events: none;
                    left: ${x}px;
                    top: ${y}px;
                    animation: ripple 0.6s ease-out forwards;
                `;

                this.appendChild(ripple);
                setTimeout(() => ripple.remove(), 600);
            });
        });

        // @keyframes ripple is defined in styles.css
    };

    initRippleEffect();

    // =============================================
    // Rangkaian Scroll Arrows
    // =============================================
    const rangkaianScroll = document.querySelector('.rangkaian-scroll');
    const rangkaianLeft = document.querySelector('.rangkaian-arrow-left');
    const rangkaianRight = document.querySelector('.rangkaian-arrow-right');
    if (rangkaianScroll && rangkaianLeft && rangkaianRight) {
        rangkaianLeft.addEventListener('click', () => rangkaianScroll.scrollBy({ left: -220, behavior: 'smooth' }));
        rangkaianRight.addEventListener('click', () => rangkaianScroll.scrollBy({ left: 220, behavior: 'smooth' }));
    }

    // =============================================
    // Smooth hover effects for hero cards
    // =============================================
    const heroCards = document.querySelectorAll('.hero-card');
    heroCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.animationPlayState = 'paused';
        });
        card.addEventListener('mouseleave', function() {
            this.style.animationPlayState = 'running';
        });
    });
});

// =============================================
// Accessibility: Reduced Motion Support
// =============================================
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.style.setProperty('--transition', '0.01ms');
    document.documentElement.style.setProperty('--transition-slow', '0.01ms');
}

// =============================================
// Blog: Category Filter
// =============================================
document.addEventListener('DOMContentLoaded', () => {
    const catPills = document.querySelectorAll('.blog-cat-pill');
    const blogCards = document.querySelectorAll('.blog-card[data-category]');

    if (catPills.length && blogCards.length) {
        catPills.forEach(pill => {
            pill.addEventListener('click', () => {
                catPills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                const cat = pill.dataset.cat;
                blogCards.forEach(card => {
                    if (cat === 'semua' || card.dataset.category === cat) {
                        card.style.display = '';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }

    // =============================================
    // Article: TOC Scroll Highlight
    // =============================================
    const tocLinks = document.querySelectorAll('.article-toc a');
    if (tocLinks.length && 'IntersectionObserver' in window) {
        const headings = [];
        tocLinks.forEach(link => {
            const id = link.getAttribute('href')?.replace('#', '');
            if (id) {
                const el = document.getElementById(id);
                if (el) headings.push({ el, link });
            }
        });

        if (headings.length) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        tocLinks.forEach(l => l.classList.remove('active'));
                        const match = headings.find(h => h.el === entry.target);
                        if (match) match.link.classList.add('active');
                    }
                });
            }, { rootMargin: '-80px 0px -60% 0px', threshold: 0 });

            headings.forEach(h => observer.observe(h.el));
        }
    }

    // =============================================
    // Back to Top Button
    // =============================================
    const backToTop = document.querySelector('.back-to-top');
    if (backToTop) {
        window.addEventListener('scroll', throttle(() => {
            if (window.scrollY > 400) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }, 100), { passive: true });

        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // =============================================
    // Copy Link Button
    // =============================================
    const copyBtn = document.querySelector('.btn-copy-link');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(window.location.href).then(() => {
                const original = copyBtn.textContent;
                copyBtn.textContent = 'Disalin!';
                setTimeout(() => { copyBtn.textContent = original; }, 2000);
            });
        });
    }
});
