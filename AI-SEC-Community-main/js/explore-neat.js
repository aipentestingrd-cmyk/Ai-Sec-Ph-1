/* Explore page polish (Bangalore). Vanilla, runs after chapter-pages.js.
   1) hero button opens the year and jumps to its first meetup
   2) a month's cover photo is also its first gallery photo -> hide the duplicate tile */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  $$('[data-open-year]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = $('#year-' + btn.getAttribute('data-open-year') + '-btn');
      if (!tab) return;
      if (tab.getAttribute('aria-expanded') !== 'true') { tab.click(); return; }
      const first = $('#' + tab.getAttribute('aria-controls') + ' .month-block');
      if (first) first.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });

  $$('.month-block').forEach((block) => {
    const cover = $('.container > article.card > .card__image', block);
    if (!cover) return;
    const src = cover.getAttribute('src');
    $$('a.highlight-card', block).forEach((a) => {
      if (a.getAttribute('href') === src) a.classList.add('is-duplicate');
    });
  });

  // Tile shape per month = median shape of that month's photos (clamped 1:1 .. 16:9),
  // so every tile in a row is the same size and photos fill it with the least possible crop.
  $$('.highlights-grid').forEach((grid) => {
    const cards = $$('a.highlight-card:not(.is-duplicate)', grid);
    const ratios = [];
    let pending = cards.length;
    const done = () => {
      if (--pending > 0 || !ratios.length) return;
      ratios.sort((x, y) => x - y);
      const m = ratios[Math.floor(ratios.length / 2)];
      grid.style.setProperty('--tile-ratio', String(Math.min(1.78, Math.max(1, m)).toFixed(3)));
    };
    cards.forEach((a) => {
      const im = new Image();
      im.onload = () => { const r = im.naturalWidth / im.naturalHeight; a.style.setProperty('--r', r.toFixed(4)); ratios.push(r); done(); };
      im.onerror = done;
      im.src = a.getAttribute('href');
    });
  });
})();
