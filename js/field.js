/* The ground of the page: dunes of small points that shift as you scroll,
   brighten under the pointer and ripple when you press something. It only
   moves when you do, so there is nothing to pause. Reduced motion gets the
   dunes, still. */
(function () {
  var cv = document.createElement('canvas'), g = cv.getContext && cv.getContext('2d');
  if (!g) return;
  cv.className = 'field'; cv.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(cv, document.body.firstChild);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var GAP = 22, REACH = 170, W = 0, H = 0, raf = 0;
  var mx = 0, my = 0, tx = 0, ty = 0, glow = 0, want = 0, rings = [];

  function hash(x, y) { var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
  function noise(x, y) {
    var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    var a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    g.setTransform(d, 0, 0, d, 0, 0);
  }

  function draw(now) {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#8FF0DF';
    var sy = reduce.matches ? 0 : window.scrollY * 0.3, first = Math.floor(sy / GAP), off = first * GAP - sy;
    for (var r = 0; r * GAP + off < H + GAP; r++) {
      var y = r * GAP + off, row = r + first;
      for (var c = 0; c * GAP < W + GAP; c++) {
        var x = c * GAP + (row % 2 ? GAP / 2 : 0);
        var v = noise(c * 0.085 + row * 0.03, row * 0.13), e = v * v, lift = 0;
        if (glow > 0.01) {
          var dx = x - mx, dy = y - my, q = dx * dx + dy * dy;
          if (q < REACH * REACH) { var k = 1 - Math.sqrt(q) / REACH; lift = k * k * glow; }
        }
        for (var i = 0; i < rings.length; i++) {
          var o = rings[i], age = (now - o.t) / 1100;
          var near = 1 - Math.abs(Math.hypot(x - o.x, y - o.y) - age * 460) / 46;
          if (near > 0) lift = Math.max(lift, near * (1 - age));
        }
        var s = 0.55 + e * 1.2 + lift * 1.6;
        g.globalAlpha = 0.05 + e * 0.32 + lift * 0.55;
        g.fillRect(x - s, y - s, s * 2, s * 2);
      }
    }
    g.globalAlpha = 1;
  }

  function tick(now) {
    raf = 0;
    mx += (tx - mx) * 0.16; my += (ty - my) * 0.16; glow += (want - glow) * 0.09;
    rings = rings.filter(function (o) { return now - o.t < 1100; });
    draw(now);
    if (rings.length || Math.abs(want - glow) > 0.01 || Math.abs(tx - mx) + Math.abs(ty - my) > 0.5) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }

  size(); draw(0);
  window.addEventListener('resize', function () { size(); draw(performance.now()); });
  window.addEventListener('scroll', function () { if (!reduce.matches) wake(); }, { passive: true });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || reduce.matches) return;
    tx = e.clientX; ty = e.clientY;
    if (glow < 0.02) { mx = tx; my = ty; }
    want = 1; wake();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { want = 0; wake(); });
  window.addEventListener('click', function (e) {
    if (reduce.matches || !e.clientX) return;
    if (rings.length < 3) rings.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    wake();
  });
})();
