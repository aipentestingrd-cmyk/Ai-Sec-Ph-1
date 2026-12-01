/* Click the hero photo -> light zoom in place (about 12%); click again to zoom back out. */
(function () {
  var hero = document.querySelector('main .hero');
  var photo = hero && hero.querySelector('.hero__photo');
  if (!hero || !photo) return;
  hero.addEventListener('click', function (e) {
    if (e.target.closest('a, button, h1, h2, p, .stats-bar, .stat-item')) return;
    hero.classList.toggle('is-zoomed');
  });
})();
