/* ============================================================
   PET FORT RAÇÕES — script.js
   ============================================================ */

'use strict';

/* ============================================================
   1. LOADING SCREEN
   ============================================================ */
(function initLoading() {
  const loading = document.getElementById('loading');
  if (!loading) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loading.classList.add('loaded');
    }, 1600);
  });

  // Fallback: remove after 3s in case of slow network
  setTimeout(() => {
    loading.classList.add('loaded');
  }, 3000);
})();

/* ============================================================
   2. NAVBAR — SCROLL EFFECT + ACTIVE LINK
   ============================================================ */
(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!navbar) return;

  // Scroll effect: add .scrolled class
  function onScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveLink();
  }

  // Highlight active nav link based on scroll position
  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 120;

    sections.forEach(section => {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id     = section.getAttribute('id');
      const link   = document.querySelector(`.nav-link[href="#${id}"]`);

      if (!link) return;

      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on init
})();

/* ============================================================
   3. HAMBURGER MENU
   ============================================================ */
(function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('navMenu');

  if (!hamburger || !navMenu) return;

  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    // Prevent body scroll when menu is open
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close menu when a nav link is clicked
  navMenu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', e => {
    if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
      navMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
})();

/* ============================================================
   4. SMOOTH SCROLL FOR ANCHOR LINKS
   ============================================================ */
(function initSmoothScroll() {
  const NAV_H = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const offsetTop = target.getBoundingClientRect().top + window.scrollY - NAV_H;
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
    });
  });
})();

/* ============================================================
   5. SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
(function initReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  // Skip if user prefers reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealEls.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // animate once
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(el => observer.observe(el));
})();

/* ============================================================
   6. ANIMATED COUNTERS
   ============================================================ */
(function initCounters() {
  const counters = document.querySelectorAll('[data-target]');
  if (!counters.length) return;

  const DURATION = 1800; // ms

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function animateCounter(el) {
    const target    = parseFloat(el.dataset.target);
    const isDecimal = el.dataset.decimal === '1';
    const suffix    = el.dataset.suffix || '';
    const start     = performance.now();

    function update(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / DURATION, 1);
      const eased    = easeOutExpo(progress);
      const current  = target * eased;

      if (isDecimal) {
        el.textContent = current.toFixed(1) + suffix;
      } else {
        el.textContent = Math.floor(current) + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = (isDecimal ? target.toFixed(1) : target) + suffix;
      }
    }

    requestAnimationFrame(update);
  }

  // Trigger counters when their section enters viewport
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('[data-target]').forEach(counter => {
          // Reset then animate
          const isDecimal = counter.dataset.decimal === '1';
          counter.textContent = isDecimal ? '0.0' : '0';
          animateCounter(counter);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.30 });

  // Observe the parent stat card container
  const statsSection = document.querySelector('.about__stats');
  if (statsSection) observer.observe(statsSection);
})();

/* ============================================================
   7. HERO PARALLAX
   ============================================================ */
(function initParallax() {
  const hero    = document.querySelector('.hero');
  const content = document.querySelector('.hero__content[data-parallax]');
  const shapes  = document.querySelectorAll('.hero__shape');

  if (!hero || !content) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(max-width: 768px)').matches) return;

  const rate = parseFloat(content.dataset.parallax) || 0.3;

  function onScroll() {
    const scrollY = window.scrollY;
    const heroH   = hero.offsetHeight;

    if (scrollY > heroH) return;

    // Content moves slightly upward
    content.style.transform = `translateY(${scrollY * rate * 0.5}px)`;

    // Background shapes drift at different rates
    shapes.forEach((shape, i) => {
      const dir = i % 2 === 0 ? 1 : -1;
      shape.style.transform = `translate(${scrollY * 0.04 * dir}px, ${scrollY * rate * (0.8 + i * 0.15) * dir * 0.4}px)`;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ============================================================
   8. PRODUCT CARD HOVER TILT (subtle 3-D effect)
   ============================================================ */
(function initCardTilt() {
  const cards = document.querySelectorAll('.product-card, .benefit-card, .review-card');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window) return; // skip on touch devices

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const cx     = rect.width  / 2;
      const cy     = rect.height / 2;
      const tiltX  = ((y - cy) / cy) * 4;  // max 4deg
      const tiltY  = ((cx - x) / cx) * 4;

      card.style.transform = `translateY(-6px) perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ============================================================
   9. FLOATING WHATSAPP BUTTON — PULSE AFTER DELAY
   ============================================================ */
(function initWAButton() {
  const btn = document.querySelector('.whatsapp-float');
  if (!btn) return;

  // Show a pulse ring after 5 seconds to draw attention
  setTimeout(() => {
    btn.style.animation = 'waBounce 2s ease-in-out infinite';
  }, 5000);
})();

/* ============================================================
   10. NAVBAR LOGO HOVER — SOUND-EFFECT SUBSTITUTE (visual only)
   ============================================================ */
(function initLogoInteraction() {
  const logo = document.querySelector('.navbar__logo');
  if (!logo) return;

  logo.addEventListener('click', e => {
    // Prevent re-triggering if already on top
    if (window.scrollY < 10) return;
  });
})();

/* ============================================================
   11. FOOTER — CURRENT YEAR
   ============================================================ */
(function updateYear() {
  const yearEls = document.querySelectorAll('[data-year]');
  const year    = new Date().getFullYear();
  yearEls.forEach(el => { el.textContent = year; });
})();
