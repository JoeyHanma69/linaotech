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
