/* About hero — Threat Radar canvas (rings, sweep, orbiting agents, hex-token stream) */
(function () {
  var hero = document.querySelector('.hero-radar, .hero');
  if (!hero) return;
  var fx = document.createElement('div');
  fx.className = 'hero__fx'; fx.setAttribute('aria-hidden', 'true');
  var cv = document.createElement('canvas'); fx.appendChild(cv);
  var bg = hero.querySelector(':scope > .hero-bg');
  if (bg) bg.insertAdjacentElement('afterend', fx); else hero.insertBefore(fx, hero.firstChild);
  var ctx = cv.getContext('2d');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W, H, cx, cy, R, agents = [], cols = [], t0 = performance.now(), raf;
  var HEX = '0123456789ABCDEF';

  function light() { return document.documentElement.getAttribute('data-theme') === 'light'; }
  function col(a, bright) {
    var c = light() ? '120,28,210' : (bright ? '206,160,255' : '153,48,246');
    return 'rgba(' + c + ',' + a + ')';
  }
  function size() {
    var r = hero.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    var narrow = W < 760;
    cx = narrow ? W * .74 : W * .83; cy = H * .50; R = Math.max(Math.min(narrow ? W * .5 : W * .19, H * .42), Math.min(W * (narrow ? .3 : .14), 190));
    agents = [];
    var n = narrow ? 7 : 12;
    for (var i = 0; i < n; i++) agents.push({
      ring: .28 + Math.random() * .72, a: Math.random() * 6.283,
      sp: (.04 + Math.random() * .1) * (Math.random() < .5 ? -1 : 1), ping: 0, s: 1.6 + Math.random() * 1.8
    });
    var cn = Math.floor(W / 26); cols = [];
    for (var j = 0; j < cn; j++) cols.push({ x: j * 26 + 8, y: Math.random() * H, v: 14 + Math.random() * 30, len: 5 + Math.floor(Math.random() * 9) });
  }
  function angDiff(a, b) { var d = (a - b) % 6.283; if (d < 0) d += 6.283; return d; }

  function frame(now) {
    var t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);

    // 1) hex-token stream, visible mainly at the far left / right edges, kept off the headline
    ctx.font = '11px "JetBrains Mono", monospace';
    for (var k = 0; k < cols.length; k++) {
      var c = cols[k], edge = Math.max(0, 1 - Math.min(c.x, W - c.x) / (W * .22));
      if (edge < .02) continue;
      var head = (c.y + t * c.v) % (H + c.len * 14);
      for (var q = 0; q < c.len; q++) {
        var y = head - q * 14; if (y < 0 || y > H) continue;
        ctx.fillStyle = col((1 - q / c.len) * .22 * edge, q === 0);
        ctx.fillText(HEX[(k * 7 + q * 3 + Math.floor(t * 2 + k)) % 16], c.x, y);
      }
    }

    // 2) radar rings + ticks
    ctx.lineWidth = 1;
    for (var i = 1; i <= 5; i++) {
      ctx.beginPath(); ctx.arc(cx, cy, R * i / 5, 0, 6.283);
      ctx.strokeStyle = col(i === 5 ? .35 : .16); ctx.setLineDash(i % 2 ? [] : [3, 7]); ctx.stroke();
    }
    ctx.setLineDash([]);
    for (var a = 0; a < 72; a++) {
      var ang = a / 72 * 6.283, len = a % 6 === 0 ? 10 : 5;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R);
      ctx.lineTo(cx + Math.cos(ang) * (R + len), cy + Math.sin(ang) * (R + len));
      ctx.strokeStyle = col(a % 6 === 0 ? .4 : .18); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(cx - R * 1.08, cy); ctx.lineTo(cx + R * 1.08, cy);
    ctx.moveTo(cx, cy - R * 1.08); ctx.lineTo(cx, cy + R * 1.08); ctx.strokeStyle = col(.10); ctx.stroke();

    // 3) sweep wedge
    var sw = (t * .9) % 6.283;
    for (var s = 0; s < 46; s++) {
      var a0 = sw - s * .016;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0 - .017, a0); ctx.closePath();
      ctx.fillStyle = col(.20 * Math.pow(1 - s / 46, 2.2)); ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sw) * R, cy + Math.sin(sw) * R);
    ctx.strokeStyle = col(.75, true); ctx.lineWidth = 1.4; ctx.stroke(); ctx.lineWidth = 1;

    // 4) orbiting AI agents; they ping when the sweep reveals them, linked to neighbours
    var pos = [];
    for (var m = 0; m < agents.length; m++) {
      var g = agents[m]; if (!reduce) g.a += g.sp * .016;
      var x = cx + Math.cos(g.a) * R * g.ring, y = cy + Math.sin(g.a) * R * g.ring * .98;
      pos.push([x, y]);
      var since = angDiff(sw, g.a);
      if (since < .06 && g.ping <= 0) g.ping = 1;
      var glow = Math.max(0, 1 - since / 2.4);
      if (g.ping > 0) {
        ctx.beginPath(); ctx.arc(x, y, 4 + (1 - g.ping) * 26, 0, 6.283);
        ctx.strokeStyle = col(g.ping * .7, true); ctx.stroke(); g.ping -= .012;
      }
      ctx.beginPath(); ctx.arc(x, y, g.s + glow * 1.6, 0, 6.283);
      ctx.fillStyle = col(.25 + glow * .75, glow > .5); ctx.fill();
    }
    for (var u = 0; u < pos.length; u++) for (var v = u + 1; v < pos.length; v++) {
      var dx = pos[u][0] - pos[v][0], dy = pos[u][1] - pos[v][1], dd = Math.sqrt(dx * dx + dy * dy);
      if (dd < R * .55) { ctx.beginPath(); ctx.moveTo(pos[u][0], pos[u][1]); ctx.lineTo(pos[v][0], pos[v][1]);
        ctx.strokeStyle = col(.16 * (1 - dd / (R * .55))); ctx.stroke(); }
    }

    // 5) core
    var pulse = .5 + .5 * Math.sin(t * 2);
    ctx.beginPath(); ctx.arc(cx, cy, 14 + pulse * 6, 0, 6.283); ctx.fillStyle = col(.10 + pulse * .08); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 6.283); ctx.fillStyle = col(.95, true); ctx.fill();

    if (!reduce) raf = requestAnimationFrame(frame);
  }

  size();
  if (reduce) { frame(t0 + 2200); } else { raf = requestAnimationFrame(frame); }
  var to; addEventListener('resize', function () { clearTimeout(to); to = setTimeout(function () { size(); if (reduce) frame(t0 + 2200); }, 120); });
  document.addEventListener('visibilitychange', function () {
    if (reduce) return; if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(frame);
  });
})();
