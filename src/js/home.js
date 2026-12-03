import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  HERO_HOTSPOTS,
  AERIAL_CALLOUTS,
  VALUE_CAROUSEL,
  TYPOLOGIES,
  AMENITIES,
  GALLERY_SLIDES
} from '../data/listings.js';
import {
  BREAKPOINT,
  prefersReducedMotion,
  initLenis,
  initPreloader,
  initShared
} from './shared.js';

gsap.registerPlugin(ScrollTrigger);

// Cards open centred over their pin. Near a screen edge, slide the card back into view.
function keepCardOnScreen(wrap) {
  const card = wrap.querySelector('.floating-tip-card');
  if (!card) return;
  card.style.marginLeft = '';
  const r = card.getBoundingClientRect();
  const edge = 12;
  const shift = Math.max(edge - r.left, 0) || Math.min(document.documentElement.clientWidth - edge - r.right, 0);
  if (shift) card.style.marginLeft = `${shift}px`;
}

function initHeroModeAndPins() {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;

  // Day / Night Toggle
  const modeBtns = hero.querySelectorAll('[data-hero-mode]');
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.heroMode;
      modeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      hero.classList.toggle('is-night', mode === 'night');
    });
  });

  // Hero Architectural Target Pins
  const pins = hero.querySelectorAll('[data-pin-wrap]');
  const closeAll = (except = null) => {
    pins.forEach((p) => {
      if (p !== except) p.classList.remove('is-open');
    });
  };
  pins.forEach((wrap) => {
    const trigger = wrap.querySelector('[data-pin-btn]');
    const closeBtn = wrap.querySelector('[data-pin-close]');
    trigger?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains('is-open');
      closeAll(wrap);
      if (willOpen) keepCardOnScreen(wrap);
      wrap.classList.toggle('is-open', willOpen);
    });
    closeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      wrap.classList.remove('is-open');
    });
  });
  document.addEventListener('click', () => closeAll());
}

function initValueCarousel() {
  const root = document.querySelector('[data-value-carousel]');
  if (!root) return;
  let idx = 0;
  const imgEl = root.querySelector('[data-vc-img]');
  const titleEl = root.querySelector('[data-vc-title]');
  const descEl = root.querySelector('[data-vc-desc]');
  const curEl = root.querySelector('[data-vc-cur]');
  const nextEl = root.querySelector('[data-vc-next]');
  const fillEl = root.querySelector('[data-vc-fill]');

  const render = () => {
    const item = VALUE_CAROUSEL[idx];
    if (imgEl) {
      imgEl.src = item.img;
      imgEl.alt = item.alt;
    }
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.desc;
    if (curEl) curEl.textContent = String(idx + 1);
    if (nextEl) nextEl.textContent = String(((idx + 1) % VALUE_CAROUSEL.length) + 1);
    if (fillEl) fillEl.style.width = `${((idx + 1) / VALUE_CAROUSEL.length) * 100}%`;
  };

  root.querySelector('[data-vc-prev]')?.addEventListener('click', () => {
    idx = (idx - 1 + VALUE_CAROUSEL.length) % VALUE_CAROUSEL.length;
    render();
  });
  root.querySelector('[data-vc-next-btn]')?.addEventListener('click', () => {
    idx = (idx + 1) % VALUE_CAROUSEL.length;
    render();
  });
  render();
}

function initHorizontalConcept() {
  const area = document.querySelector('[data-concept-area]');
  const track = document.querySelector('[data-concept-track]');
  if (!area || !track || prefersReducedMotion()) return;

  const mm = gsap.matchMedia();
  mm.add(`(min-width: ${BREAKPOINT}px)`, () => {
    const distance = () => Math.max(0, track.scrollWidth - area.clientWidth);
    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: area,
        start: 'top top',
        end: () => `+=${Math.max(900, distance())}`,
        pin: true,
        scrub: 0.35,
        invalidateOnRefresh: true
      }
    });
    return () => {
      tween.kill();
    };
  });
}

function initAerialDragAndPins() {
  const viewport = document.querySelector('[data-aerial-viewport]');
  const canvas = document.querySelector('[data-aerial-canvas]');
  if (!viewport || !canvas) return;

  let isDown = false;
  let startX = 0;
  let currentX = 0;
  let targetX = 0;
  let moved = false;

  const getBounds = () => {
    const overflow = Math.max(0, canvas.offsetWidth - viewport.offsetWidth);
    return { min: -overflow * 0.45, max: overflow * 0.45 };
  };

  const applyX = (x) => {
    const { min, max } = getBounds();
    currentX = Math.max(min, Math.min(max, x));
    canvas.style.transform = `translate3d(${currentX}px, 0, 0)`;
  };

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-aerial-pin]')) return;
    isDown = true;
    moved = false;
    startX = e.clientX - currentX;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!isDown) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx - currentX) > 3) moved = true;
    targetX = dx;
    applyX(targetX);
  });

  const endDrag = () => {
    isDown = false;
    viewport.classList.remove('is-dragging');
    setTimeout(() => { moved = false; }, 0);
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  // Aerial site inspection callouts
  const pins = viewport.querySelectorAll('[data-aerial-pin]');
  const closePins = (except = null) => {
    pins.forEach((p) => {
      if (p !== except) p.classList.remove('is-open');
    });
  };
  pins.forEach((pinWrap) => {
    const btn = pinWrap.querySelector('[data-pin-btn]');
    const closeBtn = pinWrap.querySelector('[data-pin-close]');
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !pinWrap.classList.contains('is-open');
      closePins(pinWrap);
      if (open) keepCardOnScreen(pinWrap);
      pinWrap.classList.toggle('is-open', open);
    });
    closeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      pinWrap.classList.remove('is-open');
    });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-aerial-pin]')) closePins();
  });
}

function initTypologyCarousel() {
  const root = document.querySelector('[data-typology-carousel]');
  if (!root) return;
  let idx = 0;

  const titleEl = root.querySelector('[data-ty-title]');
  const kA = root.querySelector('[data-ty-ka]');
  const vA = root.querySelector('[data-ty-va]');
  const kB = root.querySelector('[data-ty-kb]');
  const vB = root.querySelector('[data-ty-vb]');
  const descEl = root.querySelector('[data-ty-desc]');
  const imgEl = root.querySelector('[data-ty-img]');
  const ctaEl = root.querySelector('[data-ty-cta]');
  const ctaTxtEl = root.querySelector('[data-ty-cta-text]');
  const curEl = root.querySelector('[data-ty-cur]');
  const nextEl = root.querySelector('[data-ty-next]');
  const fillEl = root.querySelector('[data-ty-fill]');

  const render = () => {
    const t = TYPOLOGIES[idx];
    if (titleEl) titleEl.textContent = t.title;
    if (kA) kA.textContent = t.kickerA;
    if (vA) vA.textContent = t.valA;
    if (kB) kB.textContent = t.kickerB;
    if (vB) vB.textContent = t.valB;
    if (descEl) descEl.textContent = t.desc;
    if (imgEl) {
      imgEl.src = t.img;
      imgEl.alt = t.title;
    }
    if (ctaEl) ctaEl.href = t.href;
    if (ctaTxtEl) ctaTxtEl.textContent = t.cta;
    if (curEl) curEl.textContent = String(idx + 1);
    if (nextEl) nextEl.textContent = String(((idx + 1) % TYPOLOGIES.length) + 1);
    if (fillEl) fillEl.style.width = `${((idx + 1) / TYPOLOGIES.length) * 100}%`;
  };

  root.querySelector('[data-ty-prev]')?.addEventListener('click', () => {
    idx = (idx - 1 + TYPOLOGIES.length) % TYPOLOGIES.length;
    render();
  });
  root.querySelector('[data-ty-next-btn]')?.addEventListener('click', () => {
    idx = (idx + 1) % TYPOLOGIES.length;
    render();
  });
  render();
}

function initAmenitiesSwitcher() {
  const root = document.querySelector('[data-amenities]');
  if (!root) return;
  const tabs = root.querySelectorAll('[data-amen-idx]');
  const titleEl = root.querySelector('[data-amen-title]');
  const descEl = root.querySelector('[data-amen-desc]');

  const select = (index) => {
    const item = AMENITIES[index];
    if (!item) return;
    tabs.forEach((t, i) => t.classList.toggle('is-active', i === index));
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.desc;
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      select(Number(tab.dataset.amenIdx));
    });
  });
  select(0);
}

function initSpaceGallery() {
  const root = document.querySelector('[data-space-gallery]');
  if (!root) return;
  let idx = 0;
  const imgEl = root.querySelector('[data-sg-img]');
  const capEl = root.querySelector('[data-sg-caption]');
  const curEl = root.querySelector('[data-sg-cur]');
  const totEl = root.querySelector('[data-sg-tot]');
  const fillEl = root.querySelector('[data-sg-fill]');

  const render = () => {
    const slide = GALLERY_SLIDES[idx];
    if (imgEl) {
      imgEl.src = slide.img;
      imgEl.alt = slide.caption;
    }
    if (capEl) capEl.textContent = slide.caption;
    if (curEl) curEl.textContent = String(idx + 1);
    if (totEl) totEl.textContent = String(GALLERY_SLIDES.length);
    if (fillEl) fillEl.style.width = `${((idx + 1) / GALLERY_SLIDES.length) * 100}%`;
  };

  root.querySelector('[data-sg-prev]')?.addEventListener('click', () => {
    idx = (idx - 1 + GALLERY_SLIDES.length) % GALLERY_SLIDES.length;
    render();
  });
  root.querySelector('[data-sg-next]')?.addEventListener('click', () => {
    idx = (idx + 1) % GALLERY_SLIDES.length;
    render();
  });
  render();
}

function initAccordion() {
  const cards = document.querySelectorAll('[data-accordion-item]');
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const willOpen = !card.classList.contains('is-open');
      cards.forEach((c) => c.classList.remove('is-open'));
      if (willOpen) card.classList.add('is-open');
      setTimeout(() => ScrollTrigger.refresh(), 300);
    });
  });
}

function initParallaxMotions() {
  if (prefersReducedMotion()) return;
  const quoteImg = document.querySelector('.quote-bg img');
  if (quoteImg) {
    gsap.fromTo(quoteImg, { yPercent: -10 }, {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: '.quote-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const lenis = initLenis();
  initShared(lenis);
  initPreloader(() => {
    ScrollTrigger.refresh();
  });

  // Expose hotspot counts cleanly if needed
  void HERO_HOTSPOTS;
  void AERIAL_CALLOUTS;

  initHeroModeAndPins();
  initValueCarousel();
  initHorizontalConcept();
  initAerialDragAndPins();
  initTypologyCarousel();
  initAmenitiesSwitcher();
  initSpaceGallery();
  initAccordion();
  initParallaxMotions();
});
