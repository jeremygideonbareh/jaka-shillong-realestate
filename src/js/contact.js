import { initLenis, initPreloader, initShared } from './shared.js';

document.addEventListener('DOMContentLoaded', () => {
  const lenis = initLenis();
  initShared(lenis);
  initPreloader();

  const detailCard = document.querySelector('[data-map-detail]');
  document.querySelectorAll('[data-map-zone]').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (detailCard) {
        detailCard.textContent = `${chip.dataset.mapZone} — ${chip.dataset.mapDesc}`;
      }
    });
  });
});
