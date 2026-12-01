/* Photo viewer for Hyderabad / Chennai archive pages — same viewer as Bangalore
   (reuses .cp-lightbox styles): click a photo, prev/next, arrow keys, Esc. */
(() => {
  'use strict';
  const root = document.getElementById('hyd-events');
  if (!root) return;
  const box = document.createElement('div');
  box.className = 'cp-lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML =
    '<button type="button" class="cp-lightbox__close" aria-label="Close">&times;</button>' +
    '<button type="button" class="cp-lightbox__prev" aria-label="Previous photo">&#8249;</button>' +
    '<img alt="" />' +
    '<button type="button" class="cp-lightbox__next" aria-label="Next photo">&#8250;</button>' +
    '<span class="cp-lightbox__count" aria-live="polite"></span>';
  document.body.appendChild(box);
  const big = box.querySelector('img');
  const count = box.querySelector('.cp-lightbox__count');
  const prev = box.querySelector('.cp-lightbox__prev');
  const next = box.querySelector('.cp-lightbox__next');
  let group = [], idx = 0;

  const show = (i) => {
    idx = (i + group.length) % group.length;
    big.src = group[idx].currentSrc || group[idx].src;
    big.alt = group[idx].alt || '';
    count.textContent = group.length > 1 ? (idx + 1) + ' / ' + group.length : '';
    prev.style.display = next.style.display = group.length > 1 ? '' : 'none';
  };
  const open = (img) => {
    const sec = img.closest('.hyd-event') || root;
    const inPhotos = !!img.closest('.hyd-photos');
    group = Array.from(sec.querySelectorAll(inPhotos ? '.hyd-photos img' : '.hyd-cover img'));
    show(group.indexOf(img));
    box.classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
    box.querySelector('.cp-lightbox__close').focus();
  };
  const close = () => { box.classList.remove('is-open'); document.documentElement.style.overflow = ''; };

  root.addEventListener('click', (e) => {
    const img = e.target.closest && e.target.closest('.hyd-photos img, .hyd-cover img');
    if (img) open(img);
    else {
      const fig = e.target.closest && e.target.closest('.hyd-photos figure');
      if (fig) open(fig.querySelector('img'));
    }
  });
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  box.querySelector('.cp-lightbox__close').addEventListener('click', close);
  prev.addEventListener('click', () => show(idx - 1));
  next.addEventListener('click', () => show(idx + 1));
  addEventListener('keydown', (e) => {
    if (!box.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
})();
