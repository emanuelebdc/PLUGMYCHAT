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
  "description": "A concise product description, maximum 100 words.",
  "format": "ZIP",
  "language": "EN",
  "features": [
    "What it does"
  ],
  "contents": [
    {"name": "Component name", "description": "Short function"}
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
