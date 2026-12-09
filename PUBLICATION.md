# Publication architecture

PLUGMYCHAT remains the source repository and internal catalog. The public sites are independently hosted static snapshots built from the same validated catalog. Each has a local catalog, assets, prompts, ZIPs, SEO, and favorites; no browser-side request to the internal hub is needed.

## Release gate

- Existing `Released` + `distributionApproved: true` + membership in a curated collection are mandatory for public export.
- `config/public-sites.json` controls which brands may be deployed. Writers is the pilot; other destinations are disabled until pilot acceptance.
- Draft, Testing, Ready and Archived remain editorial workflow states; do not mark resources Released until approved. The current schema is deliberately unchanged.
- Unpublished or unapproved assets are never copied. Export the exact cover, ZIP and ACTIVATE.md and a minimal scoped catalog.
- Embedded activation files and ZIPs remain byte-preserved. The external launch credit points to the author.

## Build and deploy

`node scripts/build-catalog.mjs && node scripts/build-public-collection.mjs for-writers`

`npx wrangler deploy --config wrangler.public-for-writers.json`

Configure a Worker Builds trigger on main with these commands for the pilot. Other destinations have their own configuration and are enabled explicitly after verification. The source project and public exports are not the same asset directory.

## Privacy cutover

Only after all published destinations are validated independently, enable Cloudflare Access on the central Worker with a verified owner-only policy, disable preview bypass URLs, and change the GitHub repository visibility to private. Do not confuse separate exports with a protected source: until those settings are applied and independently tested, the central hub remains public. Existing public URLs may need redirects/migration; previously published copies cannot be recalled.

## SEO and UX

Collection-specific host, navigation, author attribution, sitemap, local favorites and product routes. Canonical ownership follows the first enabled collection containing the product. Public suggestions only use selected products. Cloudflare Web Analytics may be configured per site after deployment; do not reuse an unrelated site's token.

