# 🌱 Is It Vegan?

A mobile-installable **PWA** that uses your phone camera to scan a food
ingredient list — in any of several languages — and instantly flags the
ingredients that **aren't vegan** (or might not be).

Built for travelling: it runs entirely in the browser (no account, no server),
and once a language has been downloaded it works **offline**.

## How it works

Two scan modes:

### 🏷️ Barcode (best for packaged products)

1. Point the camera at the product barcode.
2. The barcode is looked up on [Open Food Facts](https://world.openfoodfacts.org/)
   — a free, crowd-sourced food database with **millions** of products.
3. You get OFF's own vegan verdict instantly, plus the product name, brand and
   any labels (Vegan, Organic, …). The ingredient list is also run through the
   local matcher to highlight *which* ingredients are the problem.

Barcode scanning uses [ZXing](https://github.com/zxing-js/library), so it works
across browsers — including iOS Safari, where the native `BarcodeDetector`
isn't available. The library is lazy-loaded so it doesn't slow the first load.

### 📷 Ingredients (best for restaurants, fresh food, or products not in the database)

1. Pick the language(s) on the label.
2. Point the camera at the ingredients and tap **Scan** (or pick a photo).
3. On-device OCR ([Tesseract.js](https://tesseract.js.org/)) reads the text.
4. The text is checked against a multilingual database of non-vegan
   ingredients (`src/data/ingredients.ts`).

Either way you get a clear verdict:
   - 🚫 **Not vegan** — animal-derived ingredients found (milk, egg, gelatin,
     carmine, honey, …)
   - ⚠️ **Might not be vegan** — ambiguous ingredients to double-check
     (lecithin, natural flavours, mono-/diglycerides, vitamin D3, …)
   - ✅ **Nothing found** — none of our terms matched (still read the label!)

Languages covered for both OCR and ingredient matching: English, Spanish,
French, German, Italian, Portuguese, Dutch.

> **Not a guarantee.** OCR and recipes can be wrong, and trace ingredients
> aren't always listed. This is a helper — always read the label.

## Run it locally

```bash
npm install
npm run dev        # open the printed URL on your phone (same Wi-Fi)
```

The camera needs a **secure context**. `localhost` is fine; to test on your
phone over the LAN use HTTPS (e.g. `npx vite --https`) or a tunnel like
`ngrok`/`cloudflared`.

### Build for production

```bash
npm run build      # outputs to dist/
npm run preview
```

Deploy `dist/` to any static host (Netlify, Vercel, GitHub Pages, Cloudflare
Pages). Because it's a PWA, opening the deployed URL on a phone lets you
**“Add to Home Screen”** and use it like a native app.

## Project layout

```
src/
  data/ingredients.ts       # the multilingual non-vegan database (+ vegan exceptions)
  lib/ocr.ts                # Tesseract.js wrapper
  lib/matcher.ts            # text normalisation + matching logic
  lib/openFoodFacts.ts      # barcode → product lookup + vegan-status parsing
  lib/verdict.ts            # unified verdict (OFF status + matcher) logic
  components/Scanner.tsx    # OCR camera capture (live preview + photo fallback)
  components/BarcodeScanner.tsx  # ZXing barcode capture
  components/Results.tsx    # verdict + product header + flagged ingredients
  App.tsx                   # mode switching + glue
scripts/generate-icons.mjs  # regenerates the app icons (npm run icons)
scripts/test-*.ts           # unit tests (npm test)
```

### Adding ingredients or languages

- **Ingredients:** add an entry to `INGREDIENTS` in `src/data/ingredients.ts`.
  List the term in every language you know. If a vegan phrase contains a
  flagged word (e.g. "coconut milk"), add it to `VEGAN_EXCEPTIONS`.
- **OCR languages:** add a `{ code, label }` to `LANGUAGES` in `src/lib/ocr.ts`
  using a [Tesseract language code](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions.html).

## Roadmap ideas

- Highlight the matched words on the scanned photo
- User-editable "always avoid" list (allergens, palm oil, etc.)
- More languages / non-Latin scripts (Greek, Cyrillic, Japanese, Chinese)
