/* The hero: points that gather into a website, a phone, a shopping bag and a
   globe. It rests while it is off screen or paused, and reduced motion gets
   one still frame of the website. */
(function () {
  var cv = document.getElementById('points');
  var btn = document.getElementById('art-pause');
  if (!cv || !cv.getContext) return;
  var g = cv.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var N = window.innerWidth < 700 ? 1300 : 2300;
  var HOLD = 2.9, MORPH = 1.7, STEP = HOLD + MORPH;
  var START = 0.6;                       /* opens on the finished website */

  var s = 11;                            /* seeded, so it looks the same every visit */
  function rnd() { return (s = (s * 16807) % 2147483647) / 2147483647; }

  /* Each part knows its share of the points and where one of them could sit.
     The last number marks the gold ones. */
  function line(x1, y1, x2, y2, c) {
    return { n: Math.hypot(x2 - x1, y2 - y1), at: function () { var k = rnd(); return [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, 0, c || 0]; } };
  }
  function fill(x, y, w, h, c, d) {
    return { n: w * h * (d || 14), at: function () { return [x + rnd() * w, y + rnd() * h, 0, c || 0]; } };
  }
  function arc(x, y, r, a, b, c) {
    return { n: Math.abs(b - a) * r, at: function () { var q = a + (b - a) * rnd(); return [x + Math.cos(q) * r, y + Math.sin(q) * r, 0, c || 0]; } };
  }
  function box(x, y, w, h) {
    return [line(x, y, x + w, y), line(x + w, y, x + w, y + h), line(x + w, y + h, x, y + h), line(x, y + h, x, y)];
  }
  function sample(parts) {
    var total = parts.reduce(function (q, p) { return q + p.n; }, 0), out = [];
    for (var i = 0; i < N; i++) {
      var r = rnd() * total, k = 0;
      while (k < parts.length - 1 && r > parts[k].n) { r -= parts[k].n; k++; }
      var p = parts[k].at();
      p[2] = (rnd() - 0.5) * 0.05;
      out.push(p);
    }
    return out;
  }

  var globe = [];
  for (var i = 0; i < N; i++) {
    var gy = 1 - 2 * (i + 0.5) / N, gr = Math.sqrt(1 - gy * gy), ga = i * 2.399963;
    globe.push([Math.cos(ga) * gr * 0.92, gy * 0.92, Math.sin(ga) * gr * 0.92, i % 23 === 0 ? 1 : 0]);
  }
  var site = sample([].concat(
    box(-1.45, -0.95, 2.9, 1.9),
    [line(-1.45, -0.72, 1.45, -0.72), arc(-1.32, -0.835, 0.035, 0, 6.3, 1), arc(-1.2, -0.835, 0.035, 0, 6.3), arc(-1.08, -0.835, 0.035, 0, 6.3),
     fill(-1.25, -0.52, 1.05, 0.13), fill(-1.25, -0.31, 0.8, 0.13), fill(-1.25, -0.06, 0.46, 0.17, 1, 26), fill(0.15, -0.54, 1.1, 0.68, 0, 6)],
    box(-1.25, 0.32, 0.74, 0.44), box(-0.37, 0.32, 0.74, 0.44), box(0.51, 0.32, 0.74, 0.44)));
  var phone = sample([].concat(
    box(-0.5, -0.98, 1, 1.96),
    [line(-0.14, -0.87, 0.14, -0.87), fill(-0.38, -0.72, 0.76, 0.5, 0, 9), fill(-0.38, -0.1, 0.6, 0.09), fill(-0.38, 0.06, 0.44, 0.09), fill(-0.38, 0.3, 0.76, 0.17, 1, 24)],
    box(-0.38, 0.58, 0.34, 0.26), box(0.04, 0.58, 0.34, 0.26)));
  var bag = sample([line(-0.72, -0.35, 0.72, -0.35), line(0.72, -0.35, 0.86, 0.92), line(0.86, 0.92, -0.86, 0.92), line(-0.86, 0.92, -0.72, -0.35),
    arc(0, -0.35, 0.4, Math.PI, 2 * Math.PI, 1), line(-0.4, -0.35, -0.4, -0.12, 1), line(0.4, -0.35, 0.4, -0.12, 1), fill(-0.7, -0.05, 1.4, 0.92, 0, 4)]);

  var shapes = [site, phone, bag, globe];
  var lag = [];
  for (i = 0; i < N; i++) lag.push(rnd());

  var W = 0, H = 0, t = START;
  function size() {
    var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    g.setTransform(d, 0, 0, d, 0, 0);
  }

  /* Where the pointer is, eased, so the drawing leans towards you and the
     points nearest to you step aside. */
  var yaw = 0, pitch = 0, wantYaw = 0, wantPitch = 0, hx = -999, hy = -999, push = 0, wantPush = 0;
  var hero = cv.closest('.hero') || cv;
  hero.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var r = cv.getBoundingClientRect();
    hx = e.clientX - r.left; hy = e.clientY - r.top;
    wantYaw = (hx / r.width - 0.5) * 0.9; wantPitch = Math.max(-0.35, Math.min(0.35, (hy / r.height - 0.5) * 0.5));
    wantPush = 1;
  }, { passive: true });
  hero.addEventListener('pointerleave', function () { wantYaw = wantPitch = wantPush = 0; });

  function ease(v) { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); }

  function draw() {
    g.clearRect(0, 0, W, H);
    var a = Math.floor(t / STEP) % 4, b = (a + 1) % 4, m = Math.max(0, (t % STEP - HOLD) / MORPH);
    var A = shapes[a], B = shapes[b], scale = Math.min(W / 3.7, H / 2.5);
    var spin = t * 0.35 + yaw, sway = Math.sin(t * 0.7) * 0.34 + yaw;
    var cp = Math.cos(pitch), sp = Math.sin(pitch), R = Math.max(60, scale * 0.42);
    var cs = Math.cos(spin), ss = Math.sin(spin), cf = Math.cos(sway), sf = Math.sin(sway);
    var ac = a === 3 ? cs : cf, as = a === 3 ? ss : sf, bc = b === 3 ? cs : cf, bs = b === 3 ? ss : sf;
    var dot = Math.max(1, Math.min(1.7, scale / 130));
    for (var n = 0; n < N; n++) {
      var p = A[n], q = B[n], l = lag[n], k = ease(m * 1.5 - l * 0.5), w = Math.sin(k * Math.PI) * 0.26;
      var px = p[0] * ac + p[2] * as, pz = p[2] * ac - p[0] * as;
      var qx = q[0] * bc + q[2] * bs, qz = q[2] * bc - q[0] * bs;
      var z0 = pz + (qz - pz) * k, y0 = p[1] + (q[1] - p[1]) * k;
      var z = z0 * cp + y0 * sp, f = 3.4 / (3.4 + z);
      var x = W / 2 + (px + (qx - px) * k + Math.cos(l * 40) * w) * scale * f;
      var y = H / 2 + (y0 * cp - z0 * sp + Math.sin(l * 40) * w) * scale * f;
      if (push > 0.01) {
        var dx = x - hx, dy = y - hy, d2 = dx * dx + dy * dy;
        if (d2 < R * R && d2 > 0.01) { var dd = Math.sqrt(d2), u = (1 - dd / R) * (1 - dd / R) * push * (18 + l * 34) / dd; x += dx * u; y += dy * u; }
      }
      var gold = (k < 0.5 ? p : q)[3], r = (gold ? 1.2 : 1) * dot * f;
      g.globalAlpha = Math.max(0.18, Math.min(1, 0.76 - z * 0.6));
      g.fillStyle = gold ? '#FFC04D' : '#8FF0DF';
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
  }

  var raf = 0, last = 0, paused = false, seen = true;
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (last) t += Math.min(now - last, 60) / 1000;
    last = now;
    yaw += (wantYaw - yaw) * 0.07; pitch += (wantPitch - pitch) * 0.07; push += (wantPush - push) * 0.1;
    draw();
  }
  function sync() {
    cancelAnimationFrame(raf); raf = 0; last = 0;
    if (btn) btn.hidden = reduce.matches;
    if (reduce.matches) { t = START; draw(); return; }
    if (paused || !seen) return;
    raf = requestAnimationFrame(tick);
  }

  function resize() { size(); draw(); }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(cv.parentNode);
  else window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; sync(); }).observe(cv);
  }
  if (reduce.addEventListener) reduce.addEventListener('change', sync);
  if (btn) btn.addEventListener('click', function () {
    paused = !paused;
    btn.textContent = paused ? 'Play the animation' : 'Pause the animation';
    sync();
  });

  resize();
  sync();
})();
