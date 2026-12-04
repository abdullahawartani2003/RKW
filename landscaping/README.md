# Outdoor living website — Dubai

Static site in plain HTML, CSS and JS. No build step.

```
/index.html  /projects.html  /pricing.html  /process.html  /contact.html
/ar/…                      Arabic versions of the same pages (RTL)
/assets/css/style.css      all styling (colours are CSS variables at the top)
/assets/js/config.js       ← EDIT THIS: brand, phone, stats, project photos, prices
/assets/js/main.js         header, footer, WhatsApp button, animations
/assets/js/gallery.js      project tiles, before/after slider, day/night switch, full-screen gallery
/assets/js/enhance.js      hero headline, parallax, counters, style quiz, sticky mobile bar
/landscaping-<area>.html   one page per community (also in /ar/)
/llms.txt                  plain-text summary for AI search engines
/_originals/               your original service photos (not deployed; safe to delete)
/assets/js/pricing.js      package cards + "Customize yours" builder
/assets/img, /assets/video
```

## Run it locally

The site uses root paths (`/assets/...`), so open it through a small server rather than double-clicking the file:

```bash
cd "landscaping "
python3 -m http.server 8080
# open http://localhost:8080
```

## First things to replace

1. **Brand name**: RKW Luxury (Arabic: آر كي دبليو لاكشري), tagline "Roots of Quality" / "جذور الجودة". Set in `config.js` (`brand`, `brandAr`, `tagline`) and written in each page `<head>`. Logo files in `assets/img/`: `logo.png` / `logo.webp` (full logo, transparent), `logo-icon.png` (mascot, 512×512), `favicon-32.png`, `apple-touch-icon.png`, `og-image.jpg` (1200×630). The original is `logo-original.png`.
2. **Domain**: find and replace `https://www.example.ae` with your real domain (meta tags, sitemap.xml, robots.txt).
3. **Contact details**: `phone`, `whatsapp` (digits only, e.g. `971501234567`), `email`, `area` and `hours` in `config.js`. Also update `telephone` / `email` in the JSON-LD block at the top of `index.html` and `ar/index.html`.
4. **Stats**: `stats.projects` and `stats.rating` in `config.js`.
5. **Other `[placeholders]`**: warranty periods on the process page. Search for `[` to find all of them.

## Replace the hero video

The current `assets/video/hero.mp4` is a still placeholder made from the poster image. Overwrite it: save your video as `assets/video/hero.mp4` (H.264 MP4, ideally under 8 MB, 1920×1080, 10–20 s, no audio). Then replace `assets/img/hero-poster.webp` with a frame from the video. The poster shows while the video loads and on phones with low-power mode on.

To compress:
```bash
ffmpeg -i original.mov -vcodec libx264 -crf 28 -preset slow -an -vf scale=1920:-2 assets/video/hero.mp4
```

## Add project photos

1. Put the photo in the right folder: `assets/img/projects/damac-hills-2/`, `arabian-ranches/` or `villas/`.
2. Add one line to that project's `photos` list in `config.js`:
   ```js
   { file: "09.webp", en: "Pergola & lounge — DAMAC Hills 2", ar: "برغولا وجلسة — داماك هيلز ٢" },
   ```
   The first photo in each list is used as the tile cover. To remove a photo, delete its line.

Convert phone photos to WebP (smaller and faster):
```bash
cwebp -q 78 -resize 1600 0 IMG_1234.jpg -o assets/img/projects/villas/09.webp
```

All current images are generated **placeholders** — they say "PLACEHOLDER" in the corner. Replace each one with a real photo using the same file name (or update the name in the HTML/config).

## Change prices

Everything is in `config.js`:

- `packages` — the Basic / Luxury / Extra Luxury cards: `from` / `to` price range, bullet points, timeline. A package without `from` (Extra Luxury) shows its `priceNote` ("Price based on pool size") and its `cta` button instead. Used on the pricing page, the home page strip and the style quiz.
- `builder.finishes` — the Standard / Premium / Signature options in "Customize yours".
- `builder.features` — the "Customize yours" chips. The builder shows no prices: it sends the visitor's name, phone, garden size, features, finish and page to WhatsApp, ending "Please contact me with a quote."

Prices written as `<span data-aed="packages.0.from">` in the HTML update from `config.js` automatically; the comparison table rows and sample budget bullet points on `pricing.html` / `ar/pricing.html` are plain HTML, so update them there if the package contents change.

## Map

`contact.html` and `ar/contact.html` embed a Google map that searches for the address (Tamani Arts Building, Al Asayel Street, Business Bay). The "Open in Google Maps" link uses `map` in `config.js`. For an exact pin, replace the iframe with your own embed (Google Maps → Share → Embed a map) and update `geo` in `config.js`.

## Contact form

The form has no server. On submit it opens WhatsApp with the enquiry pre-filled. If you'd rather receive it by email, point the form at a service like Formspree (`<form action="https://formspree.io/f/xxxx" method="POST">`) and remove the `id="contact-form"` so the WhatsApp handler doesn't run.

## Deploy to Vercel

**Option A — drag and drop:** go to vercel.com → Add New → Project → upload this folder. No framework, no build command, output directory = root.

**Option B — CLI:**
```bash
npm i -g vercel
cd "landscaping "
vercel        # preview
vercel --prod # live
```

Then add your domain in Vercel → Project → Settings → Domains, and submit `https://yourdomain/sitemap.xml` in Google Search Console.

## Before/after and day/night

All three are driven by the photo lines in `config.js`:

```js
{ file: "07.webp", before: "07-before.webp", night: "07-night.webp" },
```

- Photos have no captions: only the project name (`title`) is shown.
- `before` (optional) adds the drag slider in the gallery and on the home page. Shoot both photos from the same spot.
- `night` (optional) adds the Day / Night switch. No `night` file, no switch.

The current `*-before.webp` and `*-night.webp` files are generated placeholders.

## Community pages

`landscaping-damac-hills-2.html` and `landscaping-arabian-ranches.html` (and the same in `/ar/`). The third entry, "Villas across the UAE", links to `projects.html` (set by `href` in `communities`). The gallery on each page reads from `config.js`: `data-gallery="villas"` picks the project, `data-files="06.webp,03.webp"` picks the photos. To add a community, copy one of these pages, then add it to `communities` in `config.js`, to `sitemap.xml` and to `llms.txt`.

## Style quiz

Questions, styles and wording are at the bottom of `assets/js/enhance.js` (English and Arabic). The suggested package and its price come from `packages` in `config.js`.

## If you change the name, phone, address, prices or domain

`config.js` updates everything visitors see. A few copies are written into the files for search engines and AI crawlers that don't run JavaScript, so update these too:

1. The `<head>` of every page: `<title>`, descriptions, the `ld-business` block (name, phone, address, coordinates, opening hours) and the `geo.position` / `ICBM` tags.
2. The plain footer inside `<footer id="site-footer">` on every page.
3. Prices written in page text (FAQ answers, the "How much does a garden design cost" block, community pages) and in the structured data.
4. `llms.txt`, `sitemap.xml` (also bump `lastmod`) and `robots.txt`.

Find and replace across the folder (VS Code: Cmd+Shift+H) is the quickest way, for example `+971 52 616 8481`, `+971526168481`, `Tamani Arts Building`, `25.186`.
