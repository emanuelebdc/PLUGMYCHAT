# Publishing contract

This is the current release checklist for the public [Plug My Chat catalog](https://plugmychat.emagumroad.workers.dev/). [Make a Portable](tools/make-a-portable/) is a conversion tool, not a way to publish into this repository.

## Prepare a product

1. Inspect the actual source and confirm public distribution rights. Keep credentials, private source, user data and unapproved assets out of the public repository. Preserve attribution and the applicable terms; use personal, non-commercial terms for original releases only when authorized.
2. Use `products/<slug>/product.json` with a stable lowercase kebab-case `id` matching the folder. Start from the maintained [AI App Finder record](products/ai-app-finder/product.json), not an old schema example. Titles and descriptions are in English. Use a short display name and concrete claim; keep the main description and five distinct highlights within 70 words.
3. For each new release assign the next permanent `catalogNumber`: maximum in `config/catalog-identities.json` plus one. Add the slug-to-number mapping in the same commit, never renumber or recycle it, and keep registry entries for retired products. IDs do not appear in the UI.
4. Use a static illustrated WebP cover, **1200 × 1800**, without text. Start with [FixYourEyes](https://github.com/emanuelebdc/FIXYOUREYES-YouTube-Thumbnail-Reference-System), vary references, and borrow the visual technique rather than the content. Verify rights, crop and readability.
5. The product page uses four closed disclosures: **Overview**, **What’s Inside the ZIP**, **Technical Specifications** and **License & Credits**. Use the actual inventory, requirements and original terms. Project FAQs belong in About, not on every product page.

## For Writers

For `purpose: "writing"`, set `writingStage` to `draft`, `revision`, or `publication`. Use a separate, recognizable visual concept for each cover. Before release, record each title’s artwork, Copy/ZIP parity, live routes, and normal and failure-case workflow evidence; keep untested hosts clearly marked.

## First publication date

For new releases set `publishedOn` in `product.json` to the first public release date (`YYYY-MM-DD`, Europe/Rome). Do not change it for copy edits or version updates. `config/catalog-releases.json` records the backfilled dates and source commits of earlier releases. Run `node scripts/update-readme-catalog.mjs` to refresh both the README release log and the alphabetical catalog, then use `--check` to verify them. Never hand-edit either generated block.

## Package and approve

- Preserve the approved release ZIP as a real file. Include startup instructions, workflow, a manifest, the required resources, an example or test, and license/credits. Where used, keep `ACTIVATE.md` exact against the manifest and verify actual hashes. Copy supplies the embedded workflow; ZIP preserves the separate files. Neither installs a native integration.
- A preview is `Preview only`, with no public download links, prompt or activation root. Only change to `Released` with `distributionApproved: true`, the verified ZIP and the applicable terms after the product and public distribution have been approved.
- Run the [app update and release workflow](docs/UPDATE-WORKFLOW.md). Do not publish a failing package, and do not call a queued or failed build live.

[Earlier publishing decisions in Git history](https://github.com/emanuelebdc/PLUGMYCHAT/blob/5d0668c1adb00a62d4cad746cc7dd374084f9f52/PUBLISHING.md).
