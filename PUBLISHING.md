# Publishing contract

Attach a product to ChatGPT and request publication to emanuelebdc/PLUGMYCHAT. Inspect the actual source and verify rights before any public commit. Do not publish confidential or personal material. Prepare the English product sheet, create or obtain the authorized 16:9 cover and preserve the original downloadable artifact. An approval of a public release is required before enabling distribution. A preview must contain no unapproved package.

Use a unique lowercase kebab-case product ID matching its folder. Example schema (preview):

```json
{
  "id": "my-product",
  "name": "My Product",
  "type": "Plugins",
  "version": "1.0.0",
  "status": "Preview only",
  "description": "A concise product description.",
  "features": [
    "What it does"
  ],
  "guide": [
    "How it works"
  ],
  "cover": "products/my-product/cover.svg",
  "rights": "Release approval pending.",
  "distributionApproved": false,
  "links": {},
  "prompt": null
}
```

Types: Plugins, Skills, Prompts, Portable Systems, Agents, Bundles.

For an approved release set status to Released, distributionApproved to true, document the license in rights, and set only verified actions in links. Example download path: products/my-product/my-product.zip. Optional install and source actions must be public HTTPS URLs. Optional prompt is a string. Local assets must not exceed 25 MiB per file; use a verified public external URL for larger files. This is a public GitHub repository: never commit private packages even if the build would omit them.

After commit, check the Cloudflare build for that exact revision. Verify the public listing, cover, share URL and download. Do not report a release as verified unless its checks succeed.
