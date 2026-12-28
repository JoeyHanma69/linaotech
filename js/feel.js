/* How the page answers you: buttons fill from where you touch them, the menu
   comes back when you scroll up, pictures of work lean towards the pointer,
   and picking a package starts your message for you. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var each = function (q, f) { Array.prototype.forEach.call(document.querySelectorAll(q), f); };

  each('.btn', function (b) {
    function from(e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--x', e.clientX - r.left + 'px');
      b.style.setProperty('--y', e.clientY - r.top + 'px');
    }
    b.addEventListener('pointerenter', from);
    b.addEventListener('pointerleave', from);
  });

  each('.shot', function (s) {
    s.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || reduce.matches) return;
      var r = s.getBoundingClientRect();
      s.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 7 + 'deg');
      s.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 7 + 'deg');
    });
    s.addEventListener('pointerleave', function () { s.style.removeProperty('--rx'); s.style.removeProperty('--ry'); });
  });

  /* The menu: out of the way going down, back going up. */
  var bar = document.querySelector('.bar'), menu = document.getElementById('svc-menu');
  if (bar) {
    var last = window.scrollY, root = document.documentElement;
    root.classList.add('bar-on');
    var place = function () {
      var y = window.scrollY, open = menu && !menu.hidden;
      bar.classList.toggle('stuck', y > 40);
      if (y < 160 || open) bar.classList.remove('away');
      else if (Math.abs(y - last) > 6) bar.classList.toggle('away', y > last);
      if (Math.abs(y - last) > 6) last = y;
    };
    window.addEventListener('scroll', place, { passive: true });
    bar.addEventListener('focusin', function () { bar.classList.remove('away'); });
    place();

    /* Mark the section you are reading. */
    var links = {};
    each('.nav-links a[href^="#"]', function (a) { links[a.getAttribute('href').slice(1)] = a; });
    if (Object.keys(links).length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var a = links[e.target.id];
          if (!a) return;
          if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      }, { rootMargin: '-45% 0px -54% 0px' });
      Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    }
  }

  /* Pick a package and the form knows which one. */
  var box = document.getElementById('message'), note = document.getElementById('picked');
  var PLANS = { 'one-pager': 'a one-page website', starter: 'a starter site, up to five pages', business: 'a business site, up to twelve pages', custom: 'a custom build' };
  var written = '';
  function pick(plan) {
    if (!box || !PLANS[plan]) return;
    var mine = box.value.trim() && box.value !== written;
    if (!mine) { written = 'I’m interested in ' + PLANS[plan] + '.\n\nMy business is '; box.value = written; }
    if (note) { note.hidden = false; note.textContent = mine ? 'Got it. I left your message as you wrote it.' : 'Got it, ' + PLANS[plan] + '. I’ve started your message below. Change anything you like.'; }
  }
  each('a[data-plan]', function (a) { a.addEventListener('click', function () { pick(a.getAttribute('data-plan')); }); });
  var asked = /[?&]plan=([a-z-]+)/.exec(location.search);
  if (asked) pick(asked[1]);
})();
