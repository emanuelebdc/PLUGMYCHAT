# Publishing contract

Attach a product to ChatGPT and request publication to emanuelebdc/PLUGMYCHAT. Inspect the actual source and verify rights before any public commit. Do not publish confidential or personal material. Prepare the English product sheet, create or obtain the authorized text-free portrait 2:3 WebP cover (1200 × 1800 px) and preserve the original downloadable artifact. Approval of title, description, cover and public distribution authorizes building and publishing without a second approval, subject to a passing quality gate. A preview must contain no unapproved package.

Use a unique lowercase kebab-case product ID matching its folder. Example schema (preview):

```json
{
  "id": "my-product",
  "name": "My Product",
  "type": "Plugins",
  "version": "1.0.0",
  "status": "Preview only",
  "claim": "One short benefit-led sentence.",
  "description": "A concise product description, maximum 70 words.",
  "format": "ZIP",
  "language": "EN",
  "features": [
    "What it does"
  ],
  "overview": [
    {"title": "How it works", "items": ["Verified workflow step"]}
  ],
  "contents": [
    {"name": "1 skill", "description": "Actual component name", "icon": "skill"}
  ],
  "faq": [
    {"name": "Installation", "description": "Verified activation instructions or preview limitation"}
  ],
  "guide": [
    "How it works"
  ],
  "cover": "products/my-product/cover.webp",
  "rights": "Release approval pending.",
  "distributionApproved": false,
  "links": {},
  "prompt": null
}
```

Types: Plugins, Skills, Prompts, Portable Systems, Agents, Bundles.

For an approved release set status to Released, distributionApproved to true, document the license in rights, and set only verified actions in links. Example download path: products/my-product/my-product.zip. Optional install and source actions must be public HTTPS URLs. A release must have a verified download. For Copy & Run, set activationRoot to the public repository folder containing START.md, MASTER.md, MANIFEST.json and every required resource (e.g. products/my-product/PORTABLE). The build generates the activation command, resolving one immutable commit before retrieving files. Do not enable Copy & Run for previews or incomplete systems. Covers must be original, inspired by the approved reference, text-free, authorized, and exactly 1200 × 1800 px (portrait 2:3, static WebP). The build validates the format and pixel dimensions; review the artwork visually before approval. Never stretch or crop the artwork in the marketplace. Title in natural case. The product page displays cover, name, claim, one description, price/status and specifications; the action bar remains visible. Local assets must not exceed 25 MiB per file; use a verified public external URL for larger files. This is a public GitHub repository: never commit private packages even if the build would omit them.

After commit, check the Cloudflare build for that exact revision. Verify the public listing, cover, share URL and download. Do not report a release as verified unless its checks succeed.

## Product contents (V5)
Use optional `contents`, an array of objects with non-empty English `name` and `description` strings, based on the actual product components. The product page displays these rows in a compact, responsive What’s inside table immediately below the description. Omit the field or use an empty array when no component inventory is available. Do not invent components; keep each row concise.

Copy & Run opens a public HTTPS ChatGPT link with the encoded activation command, and attempts clipboard copy when permitted. A separate copy-only fallback is provided. Native app handoff and prompt prefill are host-dependent and not guaranteed.

## Inventory standard (V5.2)
The contents table is an inventory of actual included materials, grouped by type and quantity (skills, master prompts, activation guides, references, templates, scripts, examples and documentation). Use `name` for the item type and verified count, `description` for names or concise details. For previews without an inspected package, explicitly mark inventory as unverified and distinguish planned workflow from included files. Do not count hypothetical generated deliverables as included components.

## Mandatory inventory disclosure (V5.3)
For every product with inventory rows, What's inside must be a native expandable disclosure, initially closed on every product opening or navigation. Users may expand it manually. Never default it to open. Hide it entirely when no inventory is supplied. This is the permanent catalog-wide standard for current and future products.

## Marketplace V6 — mandatory product sheet (supersedes V5–V5.3 layout)
Visible natural-case title, concrete claim, complete English description (maximum 70 words), price/status and specifications. Exactly three native disclosures in this order: What it is (overview: groups with title and bullet items), What's inside (contents: verified quantity, component details and icon), FAQ (name and description). All three fields must be nonempty; use an explicit unverified inventory or availability statement for previews when needed. All disclosures are closed on opening, reopening and navigation. Use concise lists, no marketing filler, and do not duplicate the visible description. FAQ must explain activation, platform compatibility, requirements, license and material limitations where applicable. Use the built-in monochrome SVG icon keys: info, package, faq, skill, prompt, guide, template, script, demo, agent, asset, document, plugin. Icons are presentation only, not claims about bundled assets. Preserve the fixed action bar and release restrictions. No external icon service.

## Product licensing and attribution (V6.1)
Default for new original releases, where the creator owns the necessary rights: Free for personal, non-commercial use. Preserve original copyright and creator credits. Commercial use or redistribution requires prior permission unless already authorized by the applicable license or law. Include the approved terms in product.json, the FAQ, README and the downloadable package license file, and verify they match before release. Display the shared creator credit on every product page: Created by Emanuele BDC / EmaF205 · Made with ♥ in Milan, linked to https://linktr.ee/emaf205. Do not describe personal-use-only products as open source. Preserve existing license grants, third-party notices and preview restrictions. Visual Studio 2077 v2.0.0 remains MIT; any new licensing terms apply only to future distributions where legally permitted, not retroactively. The site's own MIT code license is unchanged.

## What it is (V6.2)
The overview must contain exactly two groups: `What it is` with one plain definition (maximum 25 words), and `What it does` with one to three concrete function bullets (maximum 18 words each). For unreleased products use `Planned functions` when appropriate. Do not repeat the title, use marketing language, or add use-case sections. The definition appears as a paragraph; function bullets appear below it. The disclosure remains closed by default. This replaces earlier overview guidance and is validated by the catalog build.

## Marketplace V6.3 — product layout
Place price/status, specifications, license notice and linked creator credits before the main description. The visible description is limited to 70 words, enforced by the build. Immediately after the description render exactly three bordered native disclosures: What it is, What's inside, FAQ, all initially closed. No metadata, credit text or additional controls between the description and disclosures or after the disclosures. Copy-only activation fallback stays inside FAQ. Maintain fixed action bar, legible typography, generous touch targets and mobile-first spacing. This supersedes previous layout and word-count guidance.

## Product navigation (V6.4)
All product sheets support intentional single-finger horizontal swipes within the scroll area: left for next, right for previous. Follow the active filtered catalog order and stop at either end. Preserve vertical scroll and zoom, exclude interactive controls and browser edge gestures, and keep arrows and keyboard navigation. New products inherit the same behavior.

## Marketplace V6.5 — remove small print
Keep only the visible price/status and linked creator credit before the description. Product specifications and full license/rights text belong inside the closed-by-default FAQ, in readable type. Immediately after the description (maximum 70 words) show only the three disclosure boxes; no separate small-print block or extra text. Preserve all license notices, attribution and action controls. This supersedes V6.3 metadata placement.

## Marketplace V6.6 — price and product type
Beside price/status display the monochrome SVG icon and readable singular type label: Plugin, Skill, Prompt, Portable AI System, AI Agent or Bundle. Use the existing inventory icon set and product type field. Remove the repeated creator-credit line from individual product sheets; preserve site-footer attribution, original package copyright and license notices. Specifications and license remain inside FAQ. No changes to the three initially closed boxes or fixed actions. This supersedes visible-credit placement in V6.1 and V6.5.

## Marketplace V6.7 — unified icon interface
Use consistent local monochrome SVG icons across catalog items, product types, navigation, disclosure toggles, action bar and menu controls. Each product type has a distinct symbol (plug, puzzle, terminal, package, person, stacked tiles). Preserve readable labels and accessible names for icon-only buttons. No remote icon dependency or emoji navigation. The V6.6 layout and three initially closed boxes remain unchanged.

## Marketplace V6.8 — Overview label
The first public disclosure is titled Overview (replacing What it is). Its content remains one concise definition and up to three concrete function bullets. Internal overview schema and validation remain unchanged. The other two boxes remain What's inside and FAQ. All three are initially closed.

## V6.9 — minimal homepage and expanded Overview
Compact wordmark, search, one list/grid toggle and one menu button. List view remains default: type icon, title, short claim and navigation chevron. Preview status remains explicit. Category filtering moves to a native select in the menu with only available types and a clearable active filter. The Overview must contain a short definition, up to three functions and up to three concrete use cases (each maximum 18 words); include advertising examples only when relevant and consistent with product rights. Do not imply commercial permission for personal-use products. Product sheets retain three closed disclosures. This supersedes the earlier two-group Overview rule.

## Marketplace V7 — two product disclosures
Exactly two initially closed boxes follow the visible description: Overview and What's inside. Remove the FAQ disclosure and its metadata field. Overview contains definition, functions, use cases, How to use (`usage`: 1–5 concise instructions including activation, compatibility, requirements and material limitations), License (existing `rights`), Product details (existing metadata), and Credits (linked publisher attribution, preserving original copyright notices). Copy-only activation fallback belongs inside How to use. Keep the 70-word description limit, inventory icons, fixed actions and swipe navigation. Preserve preview restrictions and original licenses; do not imply commercial rights. This supersedes all earlier three-box and FAQ placement instructions.

## Marketplace V7.1 — Overview organization
Within Overview use one short introductory definition, then four consistently spaced sections with monochrome SVG heading icons: Functions (or Planned functions), Use cases, How to use, License & credits. Use concise bullets for functions, applications and usage. Preserve full license text and original rights; show linked publisher credit, then labeled version, format and language rows in the final section. Do not duplicate the type already displayed beside the price. No additional expandable boxes. Preserve preview restrictions and copy-only activation fallback. This supersedes V7 Overview visual grouping.

## Marketplace V7.2 — mobile refinements
Cover opens in a full-screen native dialog with a labeled close button. Product navigation uses a short directional transition unless reduced motion is requested. Swipe remains available on the cover and scroll area; swipes suppress accidental cover clicks. Compact homepage rows retain readable text. Overview keeps the four icon-led groups with concise instructions. Copy & Run uses a standard HTTPS ChatGPT link with the encoded activation command, attempts clipboard copy and reports its outcome; the manual copy fallback remains inside Overview. Native app handoff/prefill is not guaranteed. Preserve two initially closed disclosures and preview restrictions.


## Marketplace V7.6 — concise conversational activation
Launch ChatGPT opens the GitHub activation command with a clipboard fallback. On successful retrieval and required checks, the AI confirms activation briefly and immediately begins the supplied task, or asks only the necessary opening question. Routine technical logs are omitted; material limitations and failures remain explicit. GitHub remains the source of truth. Native installation and automatic prompt submission are not guaranteed.


## Marketplace V7.7 — synchronized activation fallback
GitHub remains the primary source. The build validates required resources and hashes where supplied, verifies ACTIVATE.md matches the source files, and publishes that exact file as a public Cloudflare asset for each approved released portable. Launch ChatGPT tries GitHub first, then the synchronized Cloudflare file, then manual ZIP upload. Never claim activation on incomplete retrieval. Preview restrictions and concise startup remain unchanged.

## Permanent internal IDs

`product.json` uses a stable slug (`id`) and a permanent progressive number (`catalogNumber`). The number is not shown on product cards or in the README catalog. For a new release, allocate `max(config/catalog-identities.json.issued values) + 1` and add `slug → number` to the registry in the same commit. Preserve both fields on updates. If a Portable is removed, retain its registry entry; never renumber or reuse it. Build validation rejects a missing, duplicate or mismatched assignment.
