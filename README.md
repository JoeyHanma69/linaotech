# Linao Tech

Melbourne web developer. Static site, no build step, one serverless endpoint
for the contact form.

```
linaotech/
├── index.html        the whole page
├── css/
│   └── style.css     palette, type, layout
├── js/
│   ├── hero.js       the hero: points that become a website
│   ├── dots.js       the small dotted pictures and section names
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
| `CONTACT_TO` | optional, defaults to Joey's Gmail |
| `CONTACT_FROM` | optional, a sender on a domain verified in Resend. Without it, Resend's test sender is used, which only delivers to the address the Resend account was opened with |

Redeploy after adding them — env vars are read at build time.

## Before it goes live

- [ ] ABN and email in the footer of `index.html`
- [ ] Second project in the Work section, with one real number from the client
- [ ] Swap `linaotech.com.au` for your domain in the canonical tag, `og:url`,
      the JSON-LD block, `robots.txt` and `sitemap.xml`
- [x] `assets/og-card.jpg` (1200×630) — the preview card when the link is shared
- [ ] Verify the Resend sending domain, or email lands in spam
- [ ] Submit the sitemap in Google Search Console

## Notes

**The ground.** `js/field.js` draws the dotted dunes behind the page. They only move
when the visitor scrolls, points or clicks. `js/feel.js` holds the button fill, the
menu that returns on scroll up, the tilt on work pictures, and `data-plan` links that
start the enquiry message. From another page, link to `/?plan=starter#contact`.

**The hero.** `js/hero.js` draws points on a canvas that gather into a
website, a phone, a shopping bag and a globe. It stops when it is off screen
or paused, and shows one still frame under reduced motion. The earlier hero
with the peonies and umbrellas is in commit `f361894`.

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
Bump that number in every link whenever you change `css/style.css`,
or any file in `js/`. A new URL is a new cache entry, so every
browser fetches the new file instead of serving whatever it already has.
Without it, a returning visitor can run your new HTML against your old
stylesheet, which breaks the layout in ways that look random.

## Policies and privacy

`privacy.html`, `terms.html`, `refunds.html`, `cookies.html` and
`accessibility.html` describe what the site really does. They say there are
no cookies, no analytics and nothing loaded from other companies, and the
Content-Security-Policy in `vercel.json` enforces the last one. If you add
analytics, a map, a video or an outside font, update the privacy and cookie
pages first, ask visitors for their choice, and then add it to the policy.
Fonts are in `assets/fonts` under the SIL Open Font License.
