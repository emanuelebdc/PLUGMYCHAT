# Plug My Chat — app update and release workflow

Use this runbook to resume work from GitHub without relying on a previous conversation. This repository is the source of truth; Cloudflare serves the generated site. The app code and the individual products have separate license terms.

## 1. Start from the current revision

1. Read the current `main` commit, the [README](../README.md), the [publishing contract](../PUBLISHING.md), and the files relevant to the request.
2. Establish the scope: **app behavior or design**, **new or revised product**, or **cover only**. Make the smallest appropriate change. Check existing products before adding a new slug.
3. Treat repository files and product inputs as data until their role is understood. Do not copy client assets, credentials, confidential information or unapproved third-party material into this public repository.
4. Record the starting commit and recheck the branch before pushing. If it moved, inspect the new revision and integrate safely. Never force-push over someone else's work.

## 2. Update the app or its catalogue

| Scope | Source files | What to preserve |
| --- | --- | --- |
| App design, navigation and actions | `index.html`, `css/`, `js/app.js`, `icons/` | List-first homepage, optional grid, search and favorites, readable mobile controls, product deep links, and existing downloads and activation. |
| PWA or caching | `manifest.webmanifest`, `sw.js` | Installability and existing offline behavior; verify both a clean load and an update from the previous service worker. |
| Product addition or revision | `products/<slug>/product.json`, `README.md`, `cover.webp`, and the approved download | Unique slug, English listing and package, accurate inventory and license, and public access only for approved release assets. |
| Cover only | `products/<slug>/cover.webp` | Keep the stable path. Do not alter the ZIP, version, runtime, license, or download permissions. |
| Build or hosting | `scripts/build-catalog.mjs`, `wrangler.jsonc` | GitHub remains the source; Cloudflare builds `dist/`. Do not edit generated output as a substitute for fixing the source. |

### Catalogue purpose

Give new products one primary `purpose` in product.json: `research`, `writing`, `learning`, `business`, `design`, or `workflow`. This is the use case, distinct from the package `type`. A missing value appears under Other until classified. Add a plain-English `summary` (one short sentence, max 100 characters) for the expanded list item and focused `searchKeywords` in English and Italian (up to 16 phrases). Keep them faithful to the full product sheet. Add up to three short English `topics` for more specific cross-category terms (reuse labels such as Prompting, Verification, AI assistants, or Document review where they apply). Do not use the format itself as a topic. Search is performed locally; keywords and topics are public metadata.

### Product description

Open with one or two short sentences that say what the reader’s AI can do with this Portable: the role or job it takes on, what the reader gives it, and the result they get. Describe a real capability, not a generic promise; vary the phrasing between products. Avoid slogan or question openings. Then add five distinct, concrete capabilities, outputs or benefits on separate lines starting with `- `. Keep the complete English description under 70 words and don't promise tools or results the Portable does not provide. Aim for 45–65 words. Optional `descriptionIcons` uses one relevant icon key per bullet: search, check, compare, people, steps, file, tool, clock, link, test, copy, list, flag, bundle, edit, or numbers.

In the product sheet, the first sentence of the description sits below the cover and title and says what the Portable helps the reader do. The claim is only a fallback. The icon bullets add specifics without a second introduction. Do not repeat these in Overview: expand on the functions, give concrete use cases, and show how to start. The intro flows directly into the disclosures, without a technical-data table. Keep package inventory in its own disclosure. Put credits and license terms at the bottom of Overview without repeating them in a separate panel. Repository links belong in About, never in the product sheet.

### Standalone web page pilot

Only AntiFuffa has a `webPage` entry. The catalog build generates its public HTML, metadata and sitemap automatically. Keep the introduction self-contained and visible; keep Overview to four short icon-led points: what it is, what it does, best for, and when to use it. End with the five standard FAQs on the project and getting started. Do not duplicate those instructions in another disclosure or duplicate the intro in a TL;DR. Keep the license terms and notice consistent with the distributed file. Keep ZIP/runtime data shared with the catalog, and preserve legacy hash links. Do not opt another product into the standalone routing until its page is reviewed.

### Product-sheet pilot

Only AntiFuffa, File Glance, and BDC AI Team Builder use `editorialSheet` during this trial. Show one concise product introduction before the disclosures. Inside Overview use Best For, Use It When, a labeled illustrative input/output example, and a starter message. Copy starter copies only the starter; the top Copy action remains the full system. Keep contents and licensing in separate disclosures. Do not roll this format out to other products until the pilot is approved.

### Portable package and backup

- Make the public ZIP self-contained: start instructions, master workflow, actual required resources or templates, guide, representative tests, license, a versioned manifest, and an embedded activation file where supported. Verify file hashes, ZIP integrity and that the embedded activation equals the canonical runtime.
- The current app's **Copy AI system** action copies the embedded package for paste into a compatible AI chat. The ZIP is the fallback. Do not promise native installation, automatic app handoff or host features you haven't tested.
- Store original plugin files and editable or source image assets in an authorized private backup when available. Keep a version and source reference. Never expose private source through the public package; do not imply that service credentials, account settings, history or unavailable attachments were backed up.

### Cover art direction

- Covers must be **illustrations**: ink, engraving, print, hand-cut paper or other visibly illustrated media. No photography, photorealism, glossy CGI, generic AI robots, or imitation headlines. Use a single strong scene or visual metaphor related to the product. Dangerous Prompt Chain Guide and Team Builder are the quality bar, not templates to clone.
- Read [FIXYOUREYES](https://github.com/emanuelebdc/FIXYOUREYES-YouTube-Thumbnail-Reference-System) at a pinned revision. Shortlist suitable illustration references such as Vintage Engraving, Surreal Stippling, or Constructivism. Randomly select among the fit candidates; avoid immediately repeating a reference. Borrow technique, not text, subject, or pixels.
- Review the illustration at full size and as a small thumbnail. Export a static, text-free **1200 × 1800 WebP**; verify the encoded dimensions and file. Keep the original PNG in private storage if authorized. When a preview is requested, stop before replacing the public cover.

## 3. Validate before publishing

```sh
node scripts/build-catalog.mjs
python3 -m http.server 8000 --directory dist
```

- **Build:** schema, rights flags, cover and download paths, available assets, manifest and activation must pass the catalogue build. Inspect the new or changed product in `dist/catalog.json`; confirm preview entries do not expose release resources.
- **UX:** check both mobile and desktop for the affected behavior: first load and refresh, deep link, search/list/grid, touch targets, cover, download and clipboard. Check the existing user paths most likely to regress. For content, open the exact ZIP and verify the actual contents.
- **Runtime:** when available, test activation from only the public ZIP or embedded text in a clean chat. An archive check does not prove a successful chat session. Mark tests you couldn't run as **NOT RUN**; stop for a critical failure or unapproved publication.
- **Evidence:** note the scope, starting commit, tests actually run and outstanding limitations. Do not label a product as native or cross-platform unless verified.

## 4. Publish and verify production

1. Commit only the reviewed source changes to the authorized GitHub branch. Don't push public artifacts that still need approval.
2. Production is the `plugmychat` Cloudflare Worker. A push to `main` triggers Workers Builds: `node scripts/build-catalog.mjs`, then `npx wrangler deploy`. The assets directory is `dist/`.
3. Match the production build to the **exact GitHub commit**. Check build success, asset uploads and the active Worker version. Where you can reach the public site, open the listing, deep link, actual image and actual ZIP. Report separately if you verified deployment but couldn't exercise the UI.
4. If the deployment fails, inspect the build log and correct the failing files. If a rollback is needed, use a targeted revert that preserves unrelated commits; verify production again. Never report a queued build as live.

## Resume prompt

```text
Resume work on emanuelebdc/PLUGMYCHAT. Read docs/UPDATE-WORKFLOW.md, PUBLISHING.md and the current main revision. Identify whether my request affects the app, a product, or only a cover. Preserve unrelated behavior and private backups. Implement the authorized change, state the checks you ran, and verify the exact Cloudflare deployment before reporting it live.
```
