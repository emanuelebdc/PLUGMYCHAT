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

`config/curated-collections.json` holds ordered steps, examples and the canonical route for each collection. Add or reorder released Portable IDs, not copied cards or downloads. The normal catalog build validates every reference, rejects duplicates within a collection, and regenerates the directory, collection pages, and sitemap. A Portable may appear in multiple collections without changing its catalog category. For Writers reuses its existing category URL and gets an optional starter path. A top-level switch keeps the Catalog and the Curated Collections directory separate without changing the bottom dock. Other collection pages reuse the catalog shell, with search, views and quick sheets scoped to their released selection, a concise introduction and collapsed About-style notes and starter path. All four collection landings default to Expanded independently of the catalog preference. The introduction explains scope and limits; the list reuses each product’s audience and output metadata. Titles open the in-app full sheet in a centered dialog with Copy, ZIP, share, favorites, Overview, ZIP contents, specifications and terms. Navigation stays within the visible collection results; each standalone product URL remains available. For Writers uses a specialist sales landing, not the searchable catalog. It shows a short promise and scope, ordered tools, a suggested example and five FAQs. The generator builds and verifies the single toolkit ZIP from canonical released Writer ZIPs and includes an index and checksums. The list uses the product’s original introduction in its full-width clickable band. The right-side drawer embeds the canonical product page without its duplicate navigation, retaining all original sections and actions. With no connection, the in-app full sheet is the fallback. Inline actions remain independently clickable. Their full product pages return to the collection when opened from its cards. When adding a collection, open it from the catalog, test its ordered links and confirm the filters and bottom dock are unchanged.

## Quality gate and deployment

1. Check build output, release approval, cover dimensions and actual ZIP contents. Test Copy, share links and the affected UX on both narrow mobile and desktop. Test clean-chat activation if available; otherwise mark it **not run**. See [final QA](FINAL-QUALITY-GATE.md).
2. Commit reviewed source changes only. A push to `main` triggers Cloudflare Workers Builds: catalog build, then Wrangler deploy, serving `dist/`. Never edit generated output as a substitute for source.
3. Match the successful build to the exact commit and verify the live routes and assets touched. For a docs-only change, verify the GitHub pages and downloads. If a rollback is needed, use a targeted revert.

[Earlier app decisions in Git history](https://github.com/emanuelebdc/PLUGMYCHAT/blob/5d0668c1adb00a62d4cad746cc7dd374084f9f52/docs/UPDATE-WORKFLOW.md).
