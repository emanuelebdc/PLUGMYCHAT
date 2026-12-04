# PLUGMYCHAT

**Plug in. Power up.**

Independent AI product library by EmaF205. Development preview.

## Run locally

Serve the repository directory over HTTP (e.g. `python3 -m http.server 8000`), then open http://localhost:8000. No build dependencies.

## Catalog

Add a product folder and its metadata. Update catalog.json with the matching entry. Supported types: Plugins, Skills, Prompts, Portable Systems, Agents, Bundles. Actions appear only when status is Released and the corresponding URL or prompt is present. Verify rights before enabling release actions. Book Creator Pro is a demonstration, not a released package; its cover is a catalog placeholder.

## Deploy

Cloudflare Workers static assets: connect this repository, use the included wrangler.jsonc, and deploy with `npx wrangler deploy`. No deployment is configured by this commit. Do not reuse the original FIXYOUREYES worker.

## Provenance

Visual CSS reused from FIXYOUREYES at 6879f5ac30218b394ce97d5503dc8e0e2abeecb3, MIT license. Catalog behavior is newly implemented. License applies to app code only, not listed products. Browser and native PWA install tests remain pending.
