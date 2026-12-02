import { BRAND, PROPERTIES } from '../data/listings.js';
import { initLenis, initPreloader, initShared } from './shared.js';

function renderCatalog() {
  const grid = document.querySelector('[data-props-grid]');
  const countEl = document.querySelector('[data-props-count]');
  const emptyEl = document.querySelector('[data-props-empty]');
  const typeSel = document.querySelector('[data-filter-type]');
  const zoneSel = document.querySelector('[data-filter-zone]');
  const sortSel = document.querySelector('[data-filter-sort]');
  const resetBtns = document.querySelectorAll('[data-filter-reset]');

  if (!grid) return;

  // Hydrate initial URL params
  const params = new URLSearchParams(window.location.search);
  if (params.get('type') && typeSel) {
    typeSel.value = params.get('type');
  }
  if (params.get('zone') && zoneSel) {
    zoneSel.value = params.get('zone');
  }

  const updateUrl = () => {
    const p = new URLSearchParams();
    if (typeSel && typeSel.value !== 'all') p.set('type', typeSel.value);
    if (zoneSel && zoneSel.value !== 'all') p.set('zone', zoneSel.value);
    if (sortSel && sortSel.value !== 'featured') p.set('sort', sortSel.value);
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  };

  const apply = () => {
    const typeVal = typeSel?.value || 'all';
    const zoneVal = zoneSel?.value || 'all';
    const sortVal = sortSel?.value || 'featured';

    let filtered = PROPERTIES.filter((item) => {
      if (typeVal !== 'all' && item.type !== typeVal) return false;
      if (zoneVal !== 'all' && item.zone !== zoneVal) return false;
      return true;
    });

    if (sortVal === 'area-desc') {
      filtered = [...filtered].sort((a, b) => (b.areaSqFt || 0) - (a.areaSqFt || 0));
    } else if (sortVal === 'rate-asc') {
      filtered = [...filtered].sort((a, b) => (a.rateSqFt ?? 999999) - (b.rateSqFt ?? 999999));
    }

    if (countEl) countEl.textContent = String(filtered.length);
    grid.innerHTML = '';

    if (filtered.length === 0) {
      emptyEl?.classList.add('is-visible');
      updateUrl();
      return;
    }

    emptyEl?.classList.remove('is-visible');

    const pillars = [
      {
        title: 'Heritage Resilience',
        desc: 'Meghalaya plots and Assam-type structures selected for sound drainage, Khasi stone footing, and clear approach roads.'
      },
      {
        title: 'UPVC Architectural Upgrade',
        desc: 'Dedicated weather-sealed UPVC window and door systems supplied through JAKA for year-round highland comfort.'
      }
    ];

    filtered.forEach((item, index) => {
      const card = document.createElement('article');
      card.className = 'prop-card';
      const waMsg = encodeURIComponent(`Hello JAKA Shillong Real Estate, I would like details on ${item.title} (${item.locality}, ${item.areaText}, Ref ${item.ref}).`);
      card.innerHTML = `
        <div>
          <div class="prop-card_meta l1 reg">
            <span>${item.typeLabel} · ${item.zone}</span>
            <span>${item.badge}</span>
          </div>
          <div class="prop-card_media" style="margin-top: var(--u-12);">
            <img src="${item.img}" alt="${item.title}" loading="lazy" />
          </div>
        </div>
        <div>
          <h2 class="h6" style="margin-bottom: var(--u-8);">${item.title}</h2>
          <p class="p1" style="color: var(--ink-navy-muted); margin-bottom: var(--u-12);">${item.landmark}</p>
          <div class="prop-card_meta l1" style="margin-bottom: var(--u-12); color: var(--ink-navy);">
            <span>${item.areaText}</span>
            <span>${item.priceText}</span>
          </div>
          <div class="prop-card_tags">
            ${item.features.map((f) => `<span class="prop-tag p2">${f}</span>`).join('')}
          </div>
        </div>
        <div class="prop-card_actions">
          <a class="l1" href="${BRAND.whatsappUrl}?text=${waMsg}" target="_blank" rel="noopener">WhatsApp</a>
          <button type="button" class="btn-pill" data-inquire-prop="${item.title}">
            <span class="btn-pill_text l1">Book Visit</span>
          </button>
        </div>
      `;
      card.querySelector('[data-inquire-prop]')?.addEventListener('click', () => {
        window.__jakaOpenCallModal?.(item.title);
      });
      grid.appendChild(card);

      // Interleave architectural pillar cards just like ERA Residence
      if (index === 2 && pillars[0]) {
        const pCard = document.createElement('aside');
        pCard.className = 'prop-card pillar-card';
        pCard.innerHTML = `
          <span class="l2">JAKA STANDARD</span>
          <h3 class="h5">${pillars[0].title}</h3>
          <p class="p1">${pillars[0].desc}</p>
        `;
        grid.appendChild(pCard);
      } else if (index === 7 && pillars[1]) {
        const pCard = document.createElement('aside');
        pCard.className = 'prop-card pillar-card';
        pCard.innerHTML = `
          <span class="l2">UPVC WINDOW</span>
          <h3 class="h5">${pillars[1].title}</h3>
          <p class="p1">${pillars[1].desc}</p>
        `;
        grid.appendChild(pCard);
      }
    });

    updateUrl();
  };

  [typeSel, zoneSel, sortSel].forEach((sel) => sel?.addEventListener('change', apply));
  resetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (typeSel) typeSel.value = 'all';
      if (zoneSel) zoneSel.value = 'all';
      if (sortSel) sortSel.value = 'featured';
      apply();
    });
  });

  apply();
}

document.addEventListener('DOMContentLoaded', () => {
  const lenis = initLenis();
  initShared(lenis);
  initPreloader();
  renderCatalog();
});
