/* Small pictures drawn in points, in the same hand as the hero. Each one
   gathers once when you reach it, then holds still. Hovering its row turns
   it. Without JavaScript they take up no room and the page reads the same. */
(function () {
  if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.documentElement.classList.add('dots-on');

  var s = 23;
  function rnd() { return (s = (s * 16807) % 2147483647) / 2147483647; }

  /* Parts of a picture: how many points each earns, and where one can sit.
     Pictures live between -1 and 1. The last argument marks the gold parts. */
  function line(x1, y1, x2, y2, c) {
    return { n: Math.hypot(x2 - x1, y2 - y1) * 1.3, at: function () { var k = rnd(); return [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, c || 0]; } };
  }
  function fill(x, y, w, h, c, d) {
    return { n: w * h * (d || 9), at: function () { return [x + rnd() * w, y + rnd() * h, c || 0]; } };
  }
  function arc(x, y, r, a, b, c) {
    return { n: Math.abs(b - a) * r * 1.3, at: function () { var q = a + (b - a) * rnd(); return [x + Math.cos(q) * r, y + Math.sin(q) * r, c || 0]; } };
  }
  function disc(x, y, r, c, d) {
    return { n: 3.14 * r * r * (d || 14), at: function () { var q = rnd() * 6.283, p = Math.sqrt(rnd()) * r; return [x + Math.cos(q) * p, y + Math.sin(q) * p, c || 0]; } };
  }
  function path(p, c) {
    var out = [];
    for (var i = 1; i < p.length; i++) out.push(line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c));
    return out;
  }
  function box(x, y, w, h, c) { return path([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], c); }
  function all() { return [].concat.apply([], arguments); }

  var PICTURES = {
    /* one page */
    page: all(box(-0.62, -0.92, 1.24, 1.84), [fill(-0.42, -0.7, 0.84, 0.46), line(-0.42, -0.04, 0.42, -0.04), line(-0.42, 0.14, 0.2, 0.14), fill(-0.42, 0.4, 0.5, 0.24, 1, 20)]),
    /* a few pages, fanned */
    pages: all(path([[-0.3, -0.62], [-0.3, -0.92], [0.92, -0.92], [0.92, 0.42], [0.62, 0.42]]), path([[-0.6, -0.32], [-0.6, -0.62], [0.62, -0.62], [0.62, 0.68], [0.32, 0.68]]),
      box(-0.92, -0.32, 1.24, 1.24), [fill(-0.74, -0.14, 0.88, 0.32), line(-0.74, 0.38, 0.1, 0.38), fill(-0.74, 0.54, 0.42, 0.2, 1, 22)]),
    /* a site with its visitor numbers */
    chart: all(box(-1, -0.76, 2, 1.52), [line(-1, -0.5, 1, -0.5), disc(-0.86, -0.63, 0.045, 1, 60), disc(-0.72, -0.63, 0.045, 0, 60),
      fill(-0.76, 0.2, 0.22, 0.38), fill(-0.4, 0.02, 0.22, 0.56), fill(-0.04, 0.1, 0.22, 0.48), fill(0.32, -0.18, 0.22, 0.76, 1, 12), line(0.68, 0.58, 0.8, 0.58)]),
    /* a booking calendar */
    calendar: (function () {
      var p = all(box(-0.88, -0.76, 1.76, 1.64), [line(-0.88, -0.36, 0.88, -0.36), line(-0.46, -0.94, -0.46, -0.6), line(0.46, -0.94, 0.46, -0.6)]);
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
        var gold = (r === 0 && c === 2) || (r === 1 && c === 0) || (r === 2 && c === 1);
        p.push(fill(-0.7 + c * 0.38, -0.2 + r * 0.35, 0.26, 0.22, gold ? 1 : 0, gold ? 20 : 8));
      }
      return p;
    })(),
    /* talking */
    talk: all(path([[-0.95, -0.85], [0.45, -0.85], [0.45, 0.05], [-0.4, 0.05], [-0.66, 0.34], [-0.66, 0.05], [-0.95, 0.05], [-0.95, -0.85]]),
      [disc(-0.58, -0.4, 0.09, 1, 40), disc(-0.25, -0.4, 0.09, 1, 40), disc(0.08, -0.4, 0.09, 1, 40)],
      path([[0.62, -0.32], [0.95, -0.32], [0.95, 0.5], [0.7, 0.5], [0.7, 0.8], [0.4, 0.5], [-0.3, 0.5], [-0.3, 0.22]])),
    /* a price tag */
    price: all(path([[-0.95, 0], [-0.45, -0.6], [0.95, -0.6], [0.95, 0.6], [-0.45, 0.6], [-0.95, 0]]), [arc(-0.5, 0, 0.12, 0, 6.283)],
      [arc(0.28, -0.15, 0.17, 0.2, -4.71, 1), arc(0.28, 0.17, 0.17, -1.57, 2.9, 1), line(0.28, -0.44, 0.28, 0.46, 1)]),
    /* code */
    code: all(path([[-0.5, -0.62], [-1, 0], [-0.5, 0.62]]), path([[-0.46, -0.58], [-0.92, 0], [-0.46, 0.58]]), path([[0.5, -0.62], [1, 0], [0.5, 0.62]]), path([[0.46, -0.58], [0.92, 0], [0.46, 0.58]]),
      path([[0.2, -0.8], [-0.2, 0.8]], 1), path([[0.25, -0.8], [-0.15, 0.8]], 1)),
    /* out in the world */
    world: (function () {
      var p = [arc(0, 0, 0.88, 0, 6.283), line(-0.88, 0, 0.88, 0), line(0, -0.88, 0, 0.88), line(-0.76, -0.44, 0.76, -0.44), line(-0.76, 0.44, 0.76, 0.44)];
      p.push({ n: 6, at: function () { var q = rnd() * 6.283; return [Math.cos(q) * 0.42, Math.sin(q) * 0.88, 0]; } });
      p.push(disc(0.52, 0.5, 0.15, 1, 60), { n: 2.4, at: function () { var q = rnd() * 6.283; return [0.52 + Math.cos(q) * 0.26, 0.5 + Math.sin(q) * 0.26, 1]; } });
      return p;
    })(),
    letter: all(box(-1, -0.62, 2, 1.24), path([[-1, -0.62], [0, 0.16], [1, -0.62]]), path([[-1, 0.62], [-0.3, -0.06]]), path([[1, 0.62], [0.3, -0.06]]), [disc(0, 0.14, 0.17, 1, 40)]),
    tick: all([arc(0, 0, 0.72, 0, 6.283), arc(0, 0, 0.68, 0, 6.283)], path([[-0.34, 0.02], [-0.08, 0.28], [0.36, -0.24]], 1), path([[-0.34, 0.08], [-0.08, 0.34], [0.36, -0.18]], 1), path([[-0.34, -0.03], [-0.08, 0.23], [0.36, -0.29]], 1))
  };

  function sample(parts, n) {
    var total = parts.reduce(function (a, p) { return a + p.n; }, 0), out = [];
    for (var i = 0; i < n; i++) {
      var r = rnd() * total, k = 0;
      while (k < parts.length - 1 && r > parts[k].n) { r -= parts[k].n; k++; }
      out.push(parts[k].at());
    }
    return out;
  }

  function ease(v) { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); }

  /* One drawing on one canvas. points(w, h) returns pixel positions. */
  function Drawing(host, points, trigger, radius) {
    var cv = document.createElement('canvas'), g = cv.getContext('2d');
    host.appendChild(cv);
    var css = getComputedStyle(host), cool = css.getPropertyValue('--dot').trim(), hot = css.getPropertyValue('--dot-hot').trim();
    var W = 0, H = 0, now = [], from = null, lag = [], begun = 0, turn = 0, raf = 0, shown = reduce.matches;
    var LEN = 1500, TURN = 1300;

    function paint(t) {
      g.clearRect(0, 0, W, H);
      if (!shown) return;
      var m = begun ? (t - begun) / LEN : 1, a = 0;
      if (turn) { var u = (t - turn) / TURN; a = u < 1 ? Math.sin(u * 6.283) * 0.75 * (1 - u * 0.4) : 0; }
      var ca = Math.cos(a), sa = Math.sin(a), r = radius || Drawing.size(W, H);
      for (var i = 0; i < now.length; i++) {
        var p = now[i], l = lag[i], k = ease(m * 1.5 - l * 0.5), x = p[0], y = p[1];
        if (k < 1) {
          var sx = from ? from[i][0] : W / 2 + Math.cos(l * 40) * W * (0.25 + l * 0.3);
          var sy = from ? from[i][1] : H / 2 + Math.sin(l * 40) * H * (0.25 + l * 0.3);
          x = sx + (x - sx) * k; y = sy + (y - sy) * k;
        }
        if (a) { var dx = x - W / 2, f = 1 / (1 + dx * sa / (W * 1.6)); x = W / 2 + dx * ca * f; y = H / 2 + (y - H / 2) * f; }
        g.globalAlpha = ((radius ? 0.75 : 0.55) + l * (radius ? 0.25 : 0.45)) * (from ? 1 : 0.15 + 0.85 * k);
        g.fillStyle = p[2] ? hot : cool;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      g.globalAlpha = 1;
    }
    function tick(t) {
      raf = 0;
      if (begun && t - begun >= LEN) { begun = 0; from = null; }
      if (turn && t - turn >= TURN) turn = 0;
      paint(t);
      if (begun || turn) raf = requestAnimationFrame(tick);
    }
    function run() { if (!raf) raf = requestAnimationFrame(tick); }

    function fit() {
      var b = host.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      if (!host.offsetWidth || !host.offsetHeight) return;
      W = host.offsetWidth; H = host.offsetHeight;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      g.setTransform(d, 0, 0, d, 0, 0);
      now = points(W, H); from = null;
      while (lag.length < now.length) lag.push(rnd());
      paint(performance.now());
    }
    new ResizeObserver(fit).observe(host);

    var io = new IntersectionObserver(function (e) {
      if (!e[e.length - 1].isIntersecting) return;
      io.disconnect();
      if (shown) return;
      shown = true; begun = performance.now(); run();
    }, { threshold: 0.35 });
    io.observe(host);

    if (trigger) trigger.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || reduce.matches || turn || begun || !shown) return;
      turn = performance.now(); run();
    });

    this.change = function (next) {
      from = now.map(function (p) { return [p[0], p[1]]; });
      points = next; now = next(W, H); shown = true;
      if (reduce.matches) { from = null; paint(0); return; }
      begun = performance.now(); run();
    };
  }
  Drawing.size = function (w, h) { return Math.max(0.8, Math.min(1.3, Math.min(w, h) / 150)); };

  function picture(name, n) {
    var pts = sample(PICTURES[name], n);
    return function (w, h) {
      var k = Math.min(w, h * 1.12) / 2 - 3, kk = Math.min(k, h / 2 - 3);
      return pts.map(function (p) { return [w / 2 + p[0] * kk, h / 2 + p[1] * kk, p[2]]; });
    };
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-dots]'), function (el) {
    var name = el.getAttribute('data-dots'), big = name === 'letter';
    var d = new Drawing(el, picture(name, big ? 1300 : 620), el.closest('.tier, .steps li') || el);
    if (big) document.addEventListener('enquiry-sent', function () { d.change(picture('tick', 1300)); });
  });

  /* The section names down the margin, set in points. The real characters stay
     underneath for measuring, and show as they are if the font never loads. */
  function spine(el) {
    var chars = el.textContent.trim().split('');
    var css = getComputedStyle(el), font = '900 ' + css.fontSize + ' ' + css.fontFamily, px = parseFloat(css.fontSize);
    new Drawing(el, function (w, h) {
      var c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
      c.width = Math.ceil(w); c.height = Math.ceil(h);
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
      var step = h / chars.length;
      chars.forEach(function (ch, i) { g.fillText(ch, w / 2, step * (i + 0.5) + px * 0.04); });
      var d = g.getImageData(0, 0, c.width, c.height).data, out = [], gap = Math.max(2.6, px / 27);
      for (var y = gap / 2; y < h; y += gap) for (var x = gap / 2; x < w; x += gap) {
        var i = (Math.floor(y) * c.width + Math.floor(x)) * 4 + 3;
        if (d[i] > 120) out.push([x, y, 0]);
      }
      return out;
    }, el, Math.max(0.95, px / 72));
    el.classList.add('dotted');
  }
  var spines = document.querySelectorAll('.spine');
  if (document.fonts && document.fonts.load && window.matchMedia('(min-width: 1081px)').matches) {
    /* The font's stylesheet is let in late, so ask once the page has loaded. */
    var begin = function () {
      setTimeout(function () {
        Array.prototype.forEach.call(spines, function (el) {
          var css = getComputedStyle(el);
          document.fonts.load('900 ' + css.fontSize + ' ' + css.fontFamily, el.textContent).then(function (f) { if (f.length) spine(el); }, function () {});
        });
      }, 50);
    };
    if (document.readyState === 'complete') begin();
    else window.addEventListener('load', begin);
  }
})();
