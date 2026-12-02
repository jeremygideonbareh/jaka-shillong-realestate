import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { BRAND } from '../data/listings.js';

gsap.registerPlugin(ScrollTrigger);

export const BREAKPOINT = 992;

export function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function initLenis() {
  if (prefersReducedMotion()) return null;
  const lenis = new Lenis({
    duration: 1.2,
    smoothWheel: true,
    touchMultiplier: 1.8,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function initPreloader(onComplete) {
  const preloader = document.querySelector('[data-preloader]');
  if (!preloader) {
    onComplete?.();
    return;
  }

  const finishImmediate = () => {
    preloader.classList.add('is-done');
    preloader.style.display = 'none';
    document.documentElement.style.overflow = '';
    onComplete?.();
  };

  if (prefersReducedMotion() || sessionStorage.getItem('jaka_seen_loader')) {
    finishImmediate();
    return;
  }

  const counterEl = preloader.querySelector('[data-preloader-counter]');
  const trackEl = preloader.querySelector('.preloader_progress_track');
  const ctnEl = preloader.querySelector('.preloader_ctn');

  document.documentElement.style.overflow = 'hidden';
  const counter = { val: 0 };

  const tl = gsap.timeline({
    onComplete: () => {
      sessionStorage.setItem('jaka_seen_loader', '1');
      finishImmediate();
    }
  });

  if (trackEl) gsap.set(trackEl, { scaleY: 0, transformOrigin: 'top center' });

  tl.to(counter, {
    val: 100,
    duration: 1.65,
    ease: 'power2.inOut',
    onUpdate: () => {
      if (counterEl) {
        counterEl.textContent = String(Math.round(counter.val)).padStart(2, '0');
      }
      if (trackEl) {
        gsap.set(trackEl, { scaleY: counter.val / 100 });
      }
    }
  })
    .to(ctnEl, { opacity: 0, duration: 0.35, ease: 'power2.in' }, '+=0.15')
    .to(preloader, {
      '--arch-w': '44vw',
      '--arch-y': '12vh',
      duration: 0.65,
      ease: 'power3.inOut'
    }, '<')
    .to(preloader, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.75,
      ease: 'power3.inOut'
    });
}

export function initScrollTelemetry(lenis) {
  const bar = document.querySelector('[data-s-bar]');
  if (!bar) return;
  const label = bar.querySelector('[data-s-bar-label]');
  const track = bar.querySelector('.s-bar_track');
  const scrollDown = bar.querySelector('.s-down');
  const footer = document.querySelector('.site-footer');

  const update = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    bar.style.setProperty('--progress', `${(pct * 100).toFixed(1)}%`);
    if (label) {
      label.textContent = String(Math.round(pct * 100)).padStart(2, '0');
    }
    if (scrollDown && footer) {
      const fr = footer.getBoundingClientRect();
      scrollDown.classList.toggle('is-hidden', fr.top < window.innerHeight * 0.92);
    }
  };

  window.addEventListener('scroll', update, { passive: true });
  update();

  if (track) {
    let dragging = false;
    const seek = (clientY) => {
      const rect = track.getBoundingClientRect();
      const frac = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      const target = frac * (document.documentElement.scrollHeight - window.innerHeight);
      if (lenis) lenis.scrollTo(target, { duration: 0.9 });
      else window.scrollTo({ top: target, behavior: 'smooth' });
    };
    track.addEventListener('pointerdown', (e) => {
      dragging = true;
      track.setPointerCapture(e.pointerId);
      seek(e.clientY);
    });
    track.addEventListener('pointermove', (e) => {
      if (dragging) seek(e.clientY);
    });
    track.addEventListener('pointerup', () => { dragging = false; });
  }
}

export function initThemeSensor() {
  const themedEls = document.querySelectorAll('[data-theme-target]');
  const sections = Array.from(document.querySelectorAll('[data-surface]'));
  if (!themedEls.length || !sections.length) return;

  const updateTheme = () => {
    const probeY = 64;
    let activeSurface = sections[0].dataset.surface || 'dark';
    for (const sec of sections) {
      const r = sec.getBoundingClientRect();
      if (r.top <= probeY && r.bottom >= probeY) {
        activeSurface = sec.dataset.surface;
        break;
      }
    }
    const isLight = activeSurface === 'cream' || activeSurface === 'powder';
    themedEls.forEach((el) => {
      el.classList.toggle('theme_on-light', isLight);
      el.classList.toggle('theme_on-dark', !isLight);
    });
  };

  window.addEventListener('scroll', updateTheme, { passive: true });
  updateTheme();
}

export function initModalsAndMenu() {
  // Book a Call modal
  const modal = document.querySelector('[data-modal-cta]');
  const openBtns = document.querySelectorAll('[data-modal-cta-open]');
  const closeBtns = document.querySelectorAll('[data-modal-cta-close]');
  const form = modal?.querySelector('form');
  const statusEl = modal?.querySelector('[data-modal-status]');

  const openModal = (prefillProp = '') => {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (prefillProp) {
      const msgField = modal.querySelector('textarea[name="message"]');
      if (msgField) msgField.value = `Interested in: ${prefillProp}`;
    }
    const firstInput = modal.querySelector('input');
    firstInput?.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  };

  openBtns.forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault();
    closeMobileMenu();
    openModal(b.dataset.prefill || '');
  }));
  closeBtns.forEach((b) => b.addEventListener('click', closeModal));

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      const message = String(fd.get('message') || '').trim();
      if (!name || !phone) {
        if (statusEl) statusEl.textContent = 'Please enter your name and phone number.';
        return;
      }
      if (statusEl) {
        statusEl.textContent = `Request recorded for ${name}. Direct WhatsApp / call line: ${BRAND.phoneDisplay}.`;
      }
      const waText = encodeURIComponent(`Hello JAKA Shillong Real Estate, I am ${name} (${phone}). ${message || 'I would like to schedule a site visit / call.'}`);
      const waLink = modal.querySelector('[data-modal-wa]');
      if (waLink) waLink.href = `${BRAND.whatsappUrl}?text=${waText}`;
    });
  }

  // Mobile Menu drawer
  const menuModal = document.querySelector('[data-modal-menu]');
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const menuCloseBtns = document.querySelectorAll('[data-menu-close]');

  function openMobileMenu() {
    if (!menuModal) return;
    menuModal.classList.add('is-open');
    menuBtn?.setAttribute('aria-expanded', 'true');
  }
  function closeMobileMenu() {
    if (!menuModal) return;
    menuModal.classList.remove('is-open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  }

  menuBtn?.addEventListener('click', () => {
    const isOpen = menuModal?.classList.contains('is-open');
    isOpen ? closeMobileMenu() : openMobileMenu();
  });
  menuCloseBtns.forEach((b) => b.addEventListener('click', closeMobileMenu));

  // Legal modal
  const legalModal = document.querySelector('[data-modal-legal]');
  const legalTitle = legalModal?.querySelector('[data-legal-title]');
  const legalBody = legalModal?.querySelector('[data-legal-body]');
  document.querySelectorAll('[data-legal-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!legalModal) return;
      const kind = btn.dataset.legalOpen;
      if (legalTitle) legalTitle.textContent = kind === 'privacy' ? 'Privacy Policy' : 'Terms of Use';
      if (legalBody) {
        legalBody.textContent = kind === 'privacy'
          ? `JAKA Shillong Real Estate (${BRAND.phoneDisplay}) uses inquiry details solely to coordinate property viewings and land documentation across Shillong, Meghalaya. No personal details are sold or shared with external brokers.`
          : `All plot areas, asking rates (₹/sq.ft.), and residence descriptions published by JAKA Shillong Real Estate are indicative field records subject to on-site survey verification and Meghalaya land transfer regulations.`;
      }
      legalModal.classList.add('is-open');
    });
  });
  document.querySelectorAll('[data-legal-close]').forEach((b) => b.addEventListener('click', () => {
    legalModal?.classList.remove('is-open');
  }));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeMobileMenu();
      legalModal?.classList.remove('is-open');
    }
  });

  window.__jakaOpenCallModal = openModal;
}

export function initCookies() {
  const card = document.querySelector('[data-cookies]');
  if (!card) return;
  try {
    if (localStorage.getItem('jaka_cookies_choice')) {
      card.classList.add('is-hidden');
      return;
    }
  } catch {}
  card.querySelectorAll('[data-cookies-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      try {
        localStorage.setItem('jaka_cookies_choice', btn.dataset.cookiesBtn);
      } catch {}
      card.classList.add('is-hidden');
    });
  });
}

export function initFooterScrollTop(lenis) {
  document.querySelectorAll('[data-scroll-top]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (lenis) lenis.scrollTo(0, { duration: 1.2 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

export function initRouteTransitions() {
  const curtain = document.querySelector('[data-route-curtain]');
  if (!curtain || prefersReducedMotion()) return;
  document.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('tel:') || href.startsWith('mailto:')) return;
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      curtain.classList.add('is-active');
      setTimeout(() => {
        window.location.href = href;
      }, 420);
    });
  });
}

export function initMagneticButtons() {
  if (prefersReducedMotion() || window.innerWidth < BREAKPOINT) return;
  document.querySelectorAll('[data-magnetic]').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 22;
      const dy = ((e.clientY - r.top) / r.height - 0.5) * 22;
      gsap.to(btn, { x: dx, y: dy, duration: 0.6, ease: 'power3.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)' });
    });
  });
}

export function initShared(lenis) {
  initScrollTelemetry(lenis);
  initThemeSensor();
  initModalsAndMenu();
  initCookies();
  initFooterScrollTop(lenis);
  initRouteTransitions();
  initMagneticButtons();
}
