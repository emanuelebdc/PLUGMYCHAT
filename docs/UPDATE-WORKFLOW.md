# THE DAMN ARCHIVEZ · update and release workflow

GitHub is the source. Cloudflare serves the generated PWA. Start from the current `main` revision, identify the requested change, and avoid moving the branch over unrelated work.

| Change | Edit here |
| --- | --- |
| Catalog or product layout | `site/`, or the product/category page generator |
| Product metadata, cover or ZIP | `products/<slug>/`; follow the [publishing checklist](../PUBLISHING.md) |
| App install and offline behavior | `manifest.webmanifest`, `sw.js`, `icons/` |
| Taxonomy and IDs | `config/catalog-taxonomy.json`, `config/catalog-identities.json` |
| Public presentation and tools | `README.md`, `tools/` |

## App behavior to preserve

- The shared menu links to Archive, Collections, Latest, Saved and About. Keep /portablez/ as a compatible alias.
- Test Auto, Light and Dark on mobile and desktop. Preserve Copy, ZIP, Save and Share on every product page.
- Preserve desktop and mobile layouts, reduced motion, browser keyboard support, install icons and offline cache. Bump the service-worker cache for shell changes, and test fresh and updated sessions. Keep category URLs and the existing search and favorites behavior intact.

## Catalog maintenance

Keep `purpose` distinct from package type: `research`, `business`, `design`, `workflow`, `learning`, or `uncategorized`. Add a short English summary, focused English/Italian search terms and supported audience tags where relevant. Category pages and counts derive from the catalog.

Run the catalog generator and then the README index generator; do not hand-edit the marked table. The GitHub workflow refreshes it when product metadata changes.

```sh
node scripts/build-catalog.mjs
node scripts/update-readme-catalog.mjs
python3 -m http.server 8000 --directory dist
```

## Quality gate and deployment

1. Check build output, release approval, cover dimensions and actual ZIP contents. Test Copy, share links and the affected UX on both narrow mobile and desktop. Test clean-chat activation if available; otherwise mark it **not run**. See [final QA](FINAL-QUALITY-GATE.md).
2. Commit reviewed source changes only. A push to `main` triggers Cloudflare Workers Builds: catalog build, then Wrangler deploy, serving `dist/`. Never edit generated output as a substitute for source.
3. Match the successful build to the exact commit and verify the live routes and assets touched. For a docs-only change, verify the GitHub pages and downloads. If a rollback is needed, use a targeted revert.

[Earlier app decisions in Git history](https://github.com/emanuelebdc/PLUGMYCHAT/blob/5d0668c1adb00a62d4cad746cc7dd374084f9f52/docs/UPDATE-WORKFLOW.md).

## Archivez releases
Run node scripts/build-catalog.mjs with Node 24 and Python 3. This also packages the five editorial selections in scripts/kits.mjs. A missing selection fails the build. When a ZIP changes, the README workflow records the Git date and commit in config/releases.json. Run node scripts/update-history.mjs manually with full Git history if needed.

Use Wrangler dev for end-to-end testing. ArchiveStats stores aggregate counts per Portable only. GET /api/counts returns pairs of successful clipboard reports and HTTP 200 ZIP requests. These are event counts, including repeats, not unique visitors or completed downloads. Collection downloads and cache hits served offline are excluded. Popularity uses the sum of both counters. No platform-specific compatibility testing is implied by prompt size.
