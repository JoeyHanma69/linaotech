/* Linao Solutions — contact form
   Submits over fetch so the visitor stays on the page. If JavaScript is off,
   the form still posts normally to /api/contact. */

(function () {
  'use strict';

  var form = document.getElementById('contact-form');
  var msg = document.getElementById('form-msg');
  var started = document.getElementById('started');

  // Timestamp the moment the page loaded. The API rejects anything submitted
  // faster than a person could realistically type — bots fill forms instantly.
  if (started) started.value = String(Date.now());

  if (!form || !msg) return;

  function say(text, kind) {
    msg.textContent = text;
    msg.className = 'form-msg ' + kind;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!form.checkValidity()) {
      say('Please fill in your name, email and message.', 'err');
      form.reportValidity();
      return;
    }

    var button = form.querySelector('button[type="submit"]');
    var original = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending…';
    say('', '');

    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function (r) {
        if (!r.ok) throw new Error(r.data && r.data.error ? r.data.error : 'Send failed');
        form.reset();
        if (started) started.value = String(Date.now());
        say('Thanks. I’ll come back to you within 24 hours.', 'ok');
      })
      .catch(function () {
        say('That didn’t send. Email me directly and I’ll pick it up.', 'err');
      })
      .finally(function () {
        button.disabled = false;
        button.textContent = original;
      });
  });
})();

/* Services dropdown. Click to open, not hover - hover menus are
   unusable on touch and hostile to anyone using a keyboard. */
(function () {
  var btn = document.getElementById('svc-btn');
  var menu = document.getElementById('svc-menu');
  if (!btn || !menu) return;

  function setOpen(open) {
    btn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    setOpen(btn.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('click', function (e) {
    if (menu.hidden) return;
    if (!menu.contains(e.target) && e.target !== btn) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setOpen(false); btn.focus(); }
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });
})();

/* Pause the hero artwork. The button is hidden in the markup and shown
   here, because without JavaScript it would do nothing. */
(function () {
  var btn = document.getElementById('art-pause');
  var hero = document.querySelector('.hero');
  if (!btn || !hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  btn.hidden = false;
  btn.addEventListener('click', function () {
    var paused = hero.classList.toggle('paused');
    btn.setAttribute('aria-pressed', String(paused));
    btn.textContent = paused ? 'Play the artwork' : 'Pause the artwork';
  });
})();

/* Content rises as you reach it. The hidden state lives behind .rv-on, which
   is added here and nowhere else, so with JavaScript off or an old browser the
   page renders fully. Reduced motion skips the whole thing. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var sel = [
    '.body > h2', '.body > .lede',
    '.tiers > .tier', '.menu > .menu-col', '.steps > li',
    '.case', '.about-text', '.about-pics',
    '.contact > div', '.foot > *'
  ].join(',');

  var els = document.querySelectorAll(sel);
  if (!els.length) return;

  document.documentElement.classList.add('rv-on');

  var counts = new WeakMap();
  Array.prototype.forEach.call(els, function (el) {
    el.classList.add('rv');
    var parent = el.parentNode;
    var n = counts.get(parent) || 0;
    counts.set(parent, n + 1);
    if (n) el.style.setProperty('--rv-d', Math.min(n, 5) * 70 + 'ms');
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('rv-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });

  Array.prototype.forEach.call(els, function (el) { io.observe(el); });
})();
