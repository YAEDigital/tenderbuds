# Tender Buds Nursery School website

The school's website, live at **https://yaedigital.github.io/tenderbuds/** (repo `YAEDigital/tenderbuds`), built with [Eleventy](https://www.11ty.dev/) and hosted free on GitHub Pages. School staff post updates through the CMS at `/admin/`; every saved update is a commit, and `.github/workflows/pages.yml` rebuilds and publishes the site.

## Run it locally

```
npm install
npm run serve      # http://localhost:8080/tenderbuds/  (the site sits under a sub-path)
npm run build      # writes _site/
```

## Where things live

| What | Where |
|---|---|
| Updates (one Markdown file each) | `src/updates/YYYY-MM-DD-title.md` |
| Updates shared settings (URL is `/updates/<file name without .md>/`, date included) | `src/updates/updates.11tydata.js` |
| Site facts: url, phone, Google place id | `src/_data/site.json` |
| Hero banner text and on/off | `src/_data/settings.json` |
| Gallery list (photo + caption) | `src/_data/gallery.json` |
| Photos | `src/photos/` (uploads from the CMS go to `src/photos/uploads/`) |
| Pages and layouts | `src/index.njk`, `src/updates.njk`, `src/_includes/` |
| "Book a school visit" popup | `src/_includes/lead-popup.njk`, `src/lead-popup.js` |
| CMS | `src/admin/` |

`src/class-checker/` and `src/legal/` are plain HTML, copied as they are.

## Two things to keep in step

- `src/main.js` has a `SCHOOL` block (phone, place id, maps query) that **duplicates** `src/_data/site.json`. The HTML gets its links from `site.json` at build time and `main.js` rebuilds them in the browser, so if the phone number or place id changes, change both.
- **Sub-path.** The site is a GitHub *project* site, so every page lives under `/tenderbuds/`. `eleventy.config.js` sets `pathPrefix: "/tenderbuds/"` and uses Eleventy's `HtmlBasePlugin`, which adds the prefix to every root-relative `href`/`src` in the built pages. So write paths WITHOUT the prefix (`/photos/x.webp`, `/updates/`). Absolute URLs (canonical, og:image, sitemap, JSON-LD) come from `site.json` `url`, which already ends in `/tenderbuds`. `src/class-checker/` and `src/legal/` are copied as-is, so they use relative links (`../`). `src/admin/config.yml` is also copied as-is: its `logo.src` and `preview_path` carry `/tenderbuds/` by hand (Sveltia keeps only the origin of `site_url`).
- **Lead sheet URL.** The Google Apps Script `/exec` URL goes in two places, the same value in both: `LEADS_URL` at the top of `src/lead-popup.js` (the popup) and `formEndpoint` in `src/main.js` (the hero form). Both empty = WhatsApp only. Setup steps are in `Documents\TenderBuds_Website_Live\lead-sheet\INSTALL-LEADS.md`.
- **Logo files** (`src/logo.svg`, `favicon.svg`, `apple-touch-icon.png`, `logo-512.png`) and `src/yae-logo.svg` (the "built by YAE Digital" strip) are plain files; replace them in place.
