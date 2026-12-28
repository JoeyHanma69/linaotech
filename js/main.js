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

    /* Name every field that needs fixing, mark it, and go to the first. */
    var missing = Array.prototype.filter.call(form.elements, function (el) {
      var bad = el.willValidate && !el.checkValidity();
      if (bad) el.setAttribute('aria-invalid', 'true');
      else if (el.removeAttribute) el.removeAttribute('aria-invalid');
      return bad;
    });
    if (missing.length) {
      var words = { name: 'your name', email: 'a valid email address', message: 'what you need', consent: 'the consent box ticked' };
      say('Still needed: ' + missing.map(function (el) { return words[el.name] || el.name; }).join(', ') + '.', 'err');
      missing[0].focus();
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
        say('Thanks. I usually reply within a day.', 'ok');
        document.dispatchEvent(new CustomEvent('enquiry-sent'));
      })
      .catch(function () {
        /* Nothing typed is lost: hand it to their own email app, ready to send. */
        var d = Object.fromEntries(new FormData(form));
        var link = document.createElement('a');
        link.href = 'mailto:linaojoseph3111@gmail.com?subject=' +
          encodeURIComponent('Website enquiry from ' + d.name) + '&body=' +
          encodeURIComponent(String(d.message).slice(0, 1500) + '\n\n' + d.name + '\n' + d.email + (d.phone ? '\n' + d.phone : ''));
        link.textContent = 'Send it from your email instead';
        say('That didn’t go through. ', 'err');
        msg.appendChild(link);
        msg.appendChild(document.createTextNode(', or call 0423 239 004. Your message is still in the form.'));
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
