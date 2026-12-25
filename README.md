# Linao Solutions

Melbourne web developer. Static site, no build step, one serverless endpoint
for the contact form.

```
linaotech/
├── index.html        the whole page; hero artwork is inline SVG
├── css/
│   ├── style.css     palette, type, layout
│   └── hero.css      hero motion only — umbrellas, peonies, swallows, dust
├── js/
│   └── main.js       contact form submit, honeypot timestamp
├── api/
│   └── contact.js    Vercel serverless function → Resend
├── vercel.json       clean URLs, cache headers, security headers
├── robots.txt
├── sitemap.xml
└── .env.example      copy to .env.local
```

## Run it

```bash
npx serve .
# http://localhost:3000
```

The contact form won't send locally with `serve` — it needs the Vercel
runtime for `/api`. For the full thing:

```bash
npm i -g vercel
vercel dev
```

## Deploy

```bash
vercel          # first run links the project
vercel --prod
```

Then in **Vercel → Settings → Environment Variables** add:

| Key | Value |
| --- | --- |
| `RESEND_API_KEY` | your key from resend.com |
| `CONTACT_TO` | where enquiries land |
| `CONTACT_FROM` | a verified sender, e.g. `Linao Solutions <hello@linaotech.com.au>` |

Redeploy after adding them — env vars are read at build time.

## Before it goes live

- [ ] ABN and email in the footer of `index.html`
- [ ] Second project in the Work section, with one real number from the client
- [ ] Swap `linaotech.com.au` for your domain in the canonical tag, `og:url`,
      the JSON-LD block, `robots.txt` and `sitemap.xml`
- [ ] Add `assets/og.png` (1200×630) — the preview card when the link is shared
- [ ] Verify the Resend sending domain, or email lands in spam
- [ ] Submit the sitemap in Google Search Console

## Notes

**The hero.** The artwork is inline SVG rather than an image file: it scales
to any screen with no extra request, and the CSS animations need to reach
inside it. Two umbrellas turn on 240s and 300s cycles in opposite directions,
eleven peonies breathe on two timers, three butterflies and two swallows
cross on separate paths, and smoke rises from three points behind the
canopies. Nothing loops in step, so it never reads as a repeating GIF.

**Performance.** The leaf edges use one `feTurbulence` filter per cluster,
not per leaf — 2 instead of 21. If you add more foliage, keep it inside those
two filtered groups.

**Motion.** `css/style.css` ends with a `prefers-reduced-motion` block that
flattens every animation on the page. Anything you add is covered
automatically; don't write a second one.

**Spam.** The form has two traps: a hidden `company` field a person never
sees, and a fill-time check that rejects anything submitted within 3 seconds
of page load. Both fail silently with a `200` so bots don't learn anything.
Raise `MIN_FILL_MS` in `api/contact.js` if junk gets through.

**Chinese version.** The nav links to `/zh/`, which doesn't exist yet. Either
build it or remove the link — a dead nav item is worse than no nav item.

## Changing the CSS or JS

`index.html` links them with a version string: `/css/style.css?v=4`.
Bump that number in all three links whenever you change `css/style.css`,
`css/hero.css` or `js/main.js`. A new URL is a new cache entry, so every
browser fetches the new file instead of serving whatever it already has.
Without it, a returning visitor can run your new HTML against your old
stylesheet, which breaks the layout in ways that look random.
