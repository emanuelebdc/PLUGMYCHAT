# BDC Collection Standard v1

One audience. One identity. One collection. One toolkit.

Add a collection definition to `config/curated-collections.json` using the Dangerous Writers `standard` block as an example. Set title, editorial intro, cover, claim, author, audience, selection.purpose (and optionally selection.audience), toolkitName, toolkitCover, a unique /downloads/*.zip route, about, manifesto and FAQ. The cover must be the validated 1200×1800 WebP for the collection. Keep existing taxonomy and permanent product IDs. All selected released products must have approved distribution, a canonical local ZIP and matching free personal/non-commercial terms. The build rejects incomplete licensed bundles; never silently change licenses.

The shared generator creates Home, Toolkit, FAQ and About, loads product data from the catalog, creates a ZIP plus checksum and version metadata, and includes canonical routes in the sitemap. No second catalog is maintained. Existing non-opted-in collections stay unchanged. Run node scripts/build-catalog.mjs, check links and bundle, then deploy via the existing GitHub/Cloudflare integration. Test native links, Copy, drawer, keyboard and phone widths.
