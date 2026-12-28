/* POST /api/contact — Vercel serverless function
 *
 * Sends the enquiry to your inbox via Resend.
 * Set this in Vercel → Settings → Environment Variables:
 *   RESEND_API_KEY   your key from resend.com
 * Optional:
 *   CONTACT_TO       where enquiries land. Default: Joey's Gmail.
 *   CONTACT_FROM     a sender on a domain verified in Resend. The default is
 *                    Resend's test sender, which only delivers to the address
 *                    the Resend account was opened with.
 */

const MIN_FILL_MS = 3000; // a human takes longer than this to fill the form

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch (e) {
    return res.status(400).json({ error: 'That did not come through properly.' });
  }
  const { company, started, consent } = body;
  const text = (v) => (typeof v === 'string' ? v.trim() : '');
  const name = text(body.name).replace(/[\r\n]+/g, ' ');
  const email = text(body.email);
  const phone = text(body.phone);
  const message = text(body.message);

  // Trap 1: hidden field. A person never sees it, so it must be empty.
  if (company) return res.status(200).json({ ok: true });

  // Trap 2: fill time. Instant submissions are scripted.
  const elapsed = Date.now() - Number(started || 0);
  if (!started || elapsed < MIN_FILL_MS) return res.status(200).json({ ok: true });

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'That email address does not look right.' });
  }
  if (consent !== 'yes') {
    return res.status(400).json({ error: 'Please tick the consent box.' });
  }
  if (message.length > 5000 || name.length > 100 || email.length > 200 || phone.length > 40) {
    return res.status(400).json({ error: 'Message is too long.' });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO || 'linaojoseph3111@gmail.com';
  const from = process.env.CONTACT_FROM || 'Linao Tech <onboarding@resend.dev>';

  if (!key) {
    console.error('contact: missing RESEND_API_KEY');
    return res.status(500).json({ error: 'Mail is not configured yet.' });
  }

  const html = `
    <h2>New enquiry — linaotech.com.au</h2>
    <p><strong>Name:</strong> ${esc(name)}</p>
    <p><strong>Email:</strong> ${esc(email)}</p>
    <p><strong>Phone:</strong> ${esc(phone || '—')}</p>
    <p><strong>Consent:</strong> ticked, ${new Date().toISOString()}</p>
    <p><strong>Message:</strong></p>
    <p style="white-space:pre-wrap">${esc(message)}</p>
  `;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Enquiry from ${name}`,
        html
      })
    });

    if (!r.ok) {
      console.error('resend error', r.status, await r.text());
      return res.status(502).json({ error: 'Could not send right now.' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('contact handler', err);
    return res.status(500).json({ error: 'Could not send right now.' });
  }
}
