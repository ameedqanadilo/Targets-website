# TARGETS Agency — Website

The static landing page for **targetsagency.com**. There is no build step, no dependencies and no server code.

## Files

| File | What it is |
|---|---|
| `index.html`, `en/index.html` | Arabic/RTL and English/LTR homepages. |
| `ads/`, `web/`, `en/ads/`, `en/web/` | Localized service pages. |
| `automation/`, `en/automation/` | Automated replies page (benefits only; details by WhatsApp). |
| `blog/` | Arabic blog: index and three articles (`meta-ads-cost`, `views-no-messages`, `store-or-instagram`), styled by `assets/blog.css`. Arabic only, so no hreflang alternates. |
| `about/`, `en/about/` | About and contact page (WhatsApp, email, how we work). |
| `privacy/index.html` | Bilingual privacy policy. |
| `assets/*.css` | `site.css` holds the design tokens (the Figma brand styles: Red Primary `#FF4343`, Deep `#802222`, Soft Pink `#FFB4B4`, Vibrant Coral `#FF8C75`; Neutral Ink `#161616`, Charcoal `#2E2E2E`, Graphite `#5F6268`, Medium `#96999F`, Light `#E6E7E9`, Soft `#F4F5F6`, White) and every shared component: header, mobile links, buttons, inner-page hero, cards, checklist, process, FAQ, WhatsApp strip (`.band`), closing call to action, footer. `home.css` holds the homepage sections (Ink hero with the WhatsApp message preview, the four-target "how we work" path, services, the auto-reply section with its illustrative chat, free-review offer, why us, sectors, blog list, and a ready but unused `.results` block). `services.css`, `blog.css`, `privacy.css` and `accessibility.css` hold the rest. |
| Site-wide extras | Mobile section links under the header (`.mnav`) and a floating WhatsApp button (`.wa-fab`) on every page except privacy; with JavaScript on it hides while the page hero or the closing red band is on screen, so it never covers their buttons. The homepage also has trust points, a free-review offer and an FAQ with FAQPage JSON-LD. |
| `assets/motion.css`, `assets/motion.js` | Calm motion: hero title words fading in from a soft blur, the hero chat messages arriving one after another (CSS only), the click-to-sale path drawing itself once when scrolled into view, the 10+ number counting up, and smooth wheel scrolling on desktop (Lenis, loaded from jsDelivr only when motion is allowed; without it the page scrolls natively). No build step; the page is complete without JavaScript and all motion is off under `prefers-reduced-motion`. |
| `assets/icon.svg` | Logo mark in brand red `#FF4343`, also used as the favicon. |
| `assets/icon-white.svg` | The same mark in white, used inside the red "sale" target on the homepage path. |
| `assets/og.png` | 1200×630 social share preview image. |
| `sitemap.xml`, `robots.txt` | Seven canonical page URLs and crawler discovery. |
| `scripts/audit.py` | Optional Python standard-library checks; not needed for deployment. |
| `CNAME` | The custom domain for GitHub Pages. |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are. |

Fonts load from Google Fonts with `display=swap`: Alexandria 400/500/700/800/900 (all text, Arabic and Latin; do not use weight 600, it is not loaded) and Nunito Sans italic 900 (the TARGETS wordmark and step numerals only). The font stylesheet loads without blocking rendering and has a `<noscript>` fallback.

Page artwork is CSS and lightweight SVG (the target rings are drawn in CSS). The social preview stays in PNG for sharing compatibility and is losslessly compressed. Only footer logos are lazy-loaded.

The homepage has a commented-out results/testimonials section. Fill it only with real numbers or quotes the client has approved; never with placeholder or invented content. The hero chat card shows the exact prefilled WhatsApp message, so if the homepage WhatsApp text changes, change the bubble text with it.

Colour rules: red is for primary buttons, key headline words, the target rings and the closing band. White text on `#FF4343` only for bold labels of 16px or more; small red text on light backgrounds uses Deep `#802222`; small text on the red band uses Ink.

The homepage auto-reply section states benefits only: no technical explanation, no tool or vendor names, no numbers. Its chat is labelled as an illustrative example. The price answer ("prices start from $200") must stay identical in the visible FAQ and the FAQPage JSON-LD on both homepages, and in the FAQ of the ads, web and apps pages.

## Deploy option A: GitHub Pages

1. Open the repo's **Settings → Pages**. Set **Source** to `Deploy from a branch`, then choose `main` and `/ (root)`.
2. In **Custom domain**, enter `targetsagency.com`. The `CNAME` file already contains it.
3. Add these records at the domain registrar:
   - Four `A` records for `@`, pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`.
   - One `CNAME` record for `www`, pointing to `<github-username>.github.io`.
4. Once the DNS change is live, tick **Enforce HTTPS**.

## Deploy option B: Netlify or Cloudflare Pages

Connect the repo and leave the build command empty. Set the publish directory to `/`, then add `targetsagency.com` as the custom domain and follow the DNS steps the platform shows.

## Before and after launch

- The footer LinkedIn link is missing on purpose. Add it once the company page URL is ready.
- Every contact button opens WhatsApp Business at `https://wa.me/962787562587` with a prefilled message per page (home / ads / web, Arabic or English) so incoming chats show which page they came from. The footer keeps the Instagram, TikTok and Facebook profile links.
- After the site is live, paste the URL into the Facebook Sharing Debugger to check that the share preview image shows up.

## Audit checks

Run `python3 scripts/audit.py` from the repository root. No package installation or build is required. It validates page-specific metadata, canonical URLs, JSON-LD, sitemap coverage, local files and anchor targets, heading order, image attributes, and language/direction attributes.

For a browser check, serve the repository with `python3 -m http.server 8000` and visit all seven pages. Check 320, 375, 768, 860, 900, 1024, and 1440 CSS-pixel widths, keyboard skip links and FAQ controls, reduced motion, and JavaScript disabled. Font stylesheets should eventually have `media="all"` when JavaScript is enabled. Verify external contact redirects separately; Instagram DM requires an authenticated Instagram account. Email links open the visitor's mail app; a link audit does not verify mail delivery.

When adding a page, give it a unique title/description and canonical URL, update `sitemap.xml`, and update the expected page count in `scripts/audit.py`. Keep Arabic/English alternate links reciprocal. Use the shared Organization identity, including its WhatsApp `contactPoint` (+962787562587); do not add a physical address or LocalBusiness claims until verified.

Cloudflare Pages deployment remains unchanged: no build command, repository root as the publish directory, no Functions/Worker, and no dependencies. Every page loads the Google Ads tag (`AW-18506972459`) and `assets/track.js`, which reports clicks on WhatsApp links as the "WhatsApp click (website)" conversion. The same file loads the Meta Pixel (`1337845467924763`, "Targets Agency Event Data") with `PageView` on every page and `Contact` on WhatsApp clicks, for retargeting. The privacy policy describes this.

## Round 2 (24 Dec 2026)

- Monthly terms: monthly services renew month by month with no long contract; to stop, two weeks' notice before the month ends. The wording lives in the FAQ (visible + FAQPage JSON-LD) of both homepages, `ads/`, `automation/`, `about/` and their English versions, and in the homepage pricing block. Keep them identical.
- Share images: every page except the two homepages has its own 1200×630 image in `assets/og/<path-with-dashes>.png` (generated from the page title). A new page needs its own image, or point it at `assets/og.png`.
- The closing red band on every page has an email alternative (`.cta-alt`, styled in `assets/gulf.css`). `assets/track.js` reports `mailto:` clicks to Meta and TikTok as `Contact`; the Google Ads conversion stays WhatsApp-only.
- GA4: property "targetsagency.com", Measurement ID `G-GW3NG02Q4Z`, configured in `assets/track.js` through the same Google tag as Google Ads. WhatsApp and email clicks send `generate_lead` (method whatsapp / email); mark it as a key event in Analytics.
