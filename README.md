# PLUGMYCHAT

**Plug in. Power up.**

Independent AI product library by EmaF205.

## Publish from ChatGPT

Attach an original product file (ZIP, PDF, prompt, skill or other supported package) and ask: "Publish this on PLUGMYCHAT." The publisher must inspect the file, check redistribution rights, create an English listing and a cover, verify the downloadable file, and commit all public resources together. Do not publish private files or unapproved assets to this public repository. Use a user-approved preview when rights or content are uncertain.

### One folder per product

```
products/my-product/
  product.json
  cover.webp
  my-product.zip
  README.md
```

The folder is the source of truth; the build scans all product.json files and generates the website catalog. See [PUBLISHING.md](PUBLISHING.md) for the schema. Public download links appear only when approved and available. External download links must be verified before publication.

## Maintain the app

[App update and release workflow](docs/UPDATE-WORKFLOW.md) covers app changes, portable releases, cover art, private backups, QA and deployment verification.

## Run locally

Requires Node.js 18+ to generate the site. Run `node scripts/build-catalog.mjs`, then `python3 -m http.server 8000 --directory dist`. Open http://localhost:8000.

## Deploy

Cloudflare Workers Builds: build command `node scripts/build-catalog.mjs`; deployment command `npx wrangler deploy`. The output is `dist/`. The GitHub main branch triggers deployments. No runtime database or API key is required. Book Creator Pro remains a preview, with no package available.

## Provenance

Visual CSS reused from FIXYOUREYES at 6879f5ac30218b394ce97d5503dc8e0e2abeecb3, MIT license. Catalog behavior is newly implemented. License applies to app code only, not listed products.

## Marketplace V4
List-first catalog with optional cover-card grid and persistent view preference. Responsive product layout: cover, natural-case title, claim, one description (70 words maximum), price/status and specifications. Persistent Download, Copy & Run, GitHub and Share actions. Copy & Run is generated only for a released product with an activation root. See [publishing contract](PUBLISHING.md).

All product covers are static WebP, exactly 1200 × 1800 px (portrait 2:3), text-free and approved. The catalog build rejects nonconforming cover files. List view remains the default; grid and product pages preserve the full artwork.

## Marketplace V5
Optional `contents` in product.json provides a compact What’s inside table below the description, with component and function columns. Existing products without an inventory remain unchanged.

Copy & Run opens ChatGPT with the activation command where supported; a copy-only fallback remains available. Native iOS/Android handoff depends on the device and app.

## Marketplace V5.3
What's inside is always expandable and closed by default when opening or navigating to any product. This applies to every current and future listing with inventory data.

## Marketplace V6
Every product has a complete visible description and exactly three closed-by-default expandable sections: What it is, What's inside, FAQ. Contents are verified inventory rows with local monochrome SVG icons; overview and FAQ use concise lists. The build validates all three fields for every current and future product. Preview limitations remain explicit. The four fixed actions are unchanged.

## Marketplace V6.1
New original products default to free personal, non-commercial use with original attribution retained. Commercial use or redistribution requires permission unless otherwise licensed. Each product page displays Emanuele BDC / EmaF205 credits. Existing MIT grants and other applicable license terms remain in effect; the site's MIT code license is unchanged.

## Marketplace V6.2
What it is contains one short definition and up to three concrete function bullets. Preview functions are explicitly marked as planned. All three disclosures remain closed by default.

## Marketplace V6.3
Price, specifications, license and creator credit appear before the visible description (70 words maximum). Immediately below it are the three initially closed boxes. The fixed action bar remains unchanged.

## Marketplace V6.4
On touch devices, swipe left or right within a product sheet to open the next or previous product in the active filtered list. Vertical scrolling, pinch zoom, links, expandable boxes, fixed actions and existing navigation controls remain available. No wrapping at the ends.

## Marketplace V6.5
The visible product page no longer displays small-print specifications or license paragraphs. These remain accessible inside FAQ. Price and creator attribution remain above the description, followed immediately by the three closed boxes.

## Marketplace V6.6
The product facts row shows price/status and an SVG icon with the product type. The repeated creator-credit line is removed from product sheets; site-footer attribution and package notices remain intact.

## Marketplace V6.7
Unified local monochrome SVG icons for product types, catalog list/grid, navigation, expandable boxes, fixed actions and menu. Readable labels and accessible navigation names are preserved.

## Marketplace V6.8
The three product disclosures are Overview, What's inside and FAQ, initially closed. Overview retains the concise definition and function bullets.

## V6.9
Minimal homepage: wordmark, search, list/grid toggle, menu, icon-led product rows. Filters are in the menu. Overview now adds up to three practical use cases, including advertising where relevant and permitted. Preview limitations remain explicit.

## Marketplace V7
Two closed-by-default disclosures: Overview and What's inside. Overview includes definition, functions, use cases, usage instructions, compatibility, license, product details and publisher credits. No separate FAQ. Existing release restrictions remain unchanged.

## Marketplace V7.1
Overview now uses a short introductory definition and four icon-led groups: Functions, Use cases, How to use, License & credits. Product metadata is compact and labeled. Both disclosures remain initially closed.

## Marketplace V7.2
Full-screen cover viewer, reduced-motion-aware product transitions, compact homepage rows, concise Overview and clipboard feedback for Copy & Run. Existing license and release restrictions are unchanged.


## Marketplace V7.6 — concise conversational activation
Launch ChatGPT opens the GitHub activation command with a clipboard fallback. On successful retrieval and required checks, the AI confirms activation briefly and immediately begins the supplied task, or asks only the necessary opening question. Routine technical logs are omitted; material limitations and failures remain explicit. GitHub remains the source of truth. Native installation and automatic prompt submission are not guaranteed.


## Marketplace V7.7 — synchronized activation fallback
GitHub remains the primary source. The build validates required resources and hashes where supplied, verifies ACTIVATE.md matches the source files, and publishes that exact file as a public Cloudflare asset for each approved released portable. Launch ChatGPT tries GitHub first, then the synchronized Cloudflare file, then manual ZIP upload. Never claim activation on incomplete retrieval. Preview restrictions and concise startup remain unchanged.
