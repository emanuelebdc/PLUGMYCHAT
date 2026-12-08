# Plug My Chat · update and release workflow

GitHub is the source. Cloudflare serves the generated PWA. Start from the current `main` revision, identify the requested change, and avoid moving the branch over unrelated work.

| Change | Edit here |
| --- | --- |
| Catalog or product layout | `index.html`, `css/`, `js/`, or the product/category page generator |
| Product metadata, cover or ZIP | `products/<slug>/`; follow the [publishing checklist](../PUBLISHING.md) |
| App install and offline behavior | `manifest.webmanifest`, `sw.js`, `icons/` |
| Taxonomy and IDs | `config/catalog-taxonomy.json`, `config/catalog-identities.json` |
| Public presentation and tools | `README.md`, `covers/`, `social-kit/`, `tools/` |

## App behavior to preserve

- The catalog opens with search and Mini cards. Its utility controls cycle **Name → Category → Audience** and **Mini → Expanded → Full Sheet**. The bottom dock is **Catalog · Favorites · About**, including in About and full product pages. Favorites stay in the browser; its own filters use accessible native controls.
- Mini opens the quick sheet and attempts to copy on a deliberate tap. A completed swipe or navigation action in that quick sheet copies the newly selected item; a canceled gesture or boundary does not. Expanded shows actions inline and does not open a second quick sheet.
- Preserve the essential action row: Copy, ZIP, Favorite, Share and Full Sheet where applicable. Keep accessible names and clipboard fallbacks. Full Sheet uses the stable `/portable/<slug>/` URL online; offline fallback and catalog return state should still work.
- Preserve desktop and mobile layouts, reduced motion, browser keyboard support, install icons and offline cache. Bump the service-worker cache for shell changes, and test fresh and updated sessions. Keep category URLs and the existing search and favorites behavior intact.

## Catalog maintenance

Keep `purpose` distinct from package type: `research`, `business`, `design`, `workflow`, `learning`, or `uncategorized`. Add a short English summary, focused English/Italian search terms and supported audience tags where relevant. Category pages and counts derive from the catalog.

Run the catalog generator and then the README index generator; do not hand-edit the marked table. The GitHub workflow refreshes it when product metadata changes.

```sh
node scripts/build-catalog.mjs
node scripts/update-readme-catalog.mjs
python3 -m http.server 8000 --directory dist
```

## Curated Collections

The Catalog is the complete, searchable product archive. Curated toolkits have independent canonical landing pages under `/collections/` and reuse the same released Portable records, product pages and downloads. They are not additional catalog categories.

- Edit `config/curated-collections.json` for the promise, scope, limitations, ordered steps, example and FAQ. Provide a distinct illustrated 1200×1800 WebP; the build validates artwork and references, generates directory and landing pages, and updates the sitemap.
- Landings open with the selection, not catalog search or sort controls. Bands use the product introduction, and Copy and ZIP work independently. Clicking a band opens the canonical complete sheet inside the collection, with navigation in the visible order. For Writers uses a right-side drawer; other collections use centered overlays.
- Dangerous AI has its own editorial navigation (Home, Toolkit, Resources, Free Bundle), no app dock, and a distinct introduction and worksheet. Its footer links back to Plug My Chat. Its drawer keeps product details visible if the original embedded sheet cannot load and offers a direct link to that product. For Writers includes all released Writing products, grouped by stage, shown in a cover gallery. The free bundle is rebuilt from released writing products with approved distribution and matching personal/non-commercial license. Set writingPath on product metadata to plan, write, edit, publish or promote; default derives from writingStage. Set publishedOn on each newly published product. Bundle version is a fingerprint of verified archive bytes. No storefront or paid edition. The old category URL redirects to `/collections/for-writers/`. Writing stays in the internal product schema and displays under Content & Learning in the main catalog.
- Check keyboard focus and return, mobile layout, live artworks, direct canonical routes, and shared Portable links after publication.

## Quality gate and deployment

1. Check build output, release approval, cover dimensions and actual ZIP contents. Test Copy, share links and the affected UX on both narrow mobile and desktop. Test clean-chat activation if available; otherwise mark it **not run**. See [final QA](FINAL-QUALITY-GATE.md).
2. Commit reviewed source changes only. A push to `main` triggers Cloudflare Workers Builds: catalog build, then Wrangler deploy, serving `dist/`. Never edit generated output as a substitute for source.
3. Match the successful build to the exact commit and verify the live routes and assets touched. For a docs-only change, verify the GitHub pages and downloads. If a rollback is needed, use a targeted revert.

[Earlier app decisions in Git history](https://github.com/emanuelebdc/PLUGMYCHAT/blob/5d0668c1adb00a62d4cad746cc7dd374084f9f52/docs/UPDATE-WORKFLOW.md).

The standalone writers site also publishes a practical guide and complete FAQ at `/collections/for-writers/guide/` and `/collections/for-writers/faq/`. Writer product links render in the landing HTML before JavaScript, and each public page has its own canonical URL, title and description. Keep the routes stable if the brand name changes.
