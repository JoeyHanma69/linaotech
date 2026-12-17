/* Linao Tech — contact form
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
        say('Thanks — I’ll come back to you within 24 hours.', 'ok');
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

/* Reveal on scroll. The hidden state is switched on from here, never
   from the stylesheet, so a failure leaves the content visible
   rather than blank. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var targets = document.querySelectorAll(
    'section .eyebrow, section .h2, section .lede, .tier, .step, ' +
    '.menu-col, .cases .shot, .case-text, .about-text, .about-pics figure, .form'
  );
  if (!targets.length) return;

  document.documentElement.classList.add('reveal-on');
  for (var i = 0; i < targets.length; i++) targets[i].classList.add('rv');

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  targets.forEach(function (t) { io.observe(t); });

  /* Anything already on screen at load should not wait for a scroll. */
  requestAnimationFrame(function () {
    targets.forEach(function (t) {
      var b = t.getBoundingClientRect();
      if (b.top < window.innerHeight && b.bottom > 0) { t.classList.add('in'); io.unobserve(t); }
    });
  });
})();

/* Run the decorative layer only in the section on screen. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var secs = document.querySelectorAll('section');
  if (!secs.length) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      e.target.classList.toggle('fx-on', e.isIntersecting);
    });
  }, { rootMargin: '10% 0px 10% 0px' });
  for (var i = 0; i < secs.length; i++) io.observe(secs[i]);
})();
