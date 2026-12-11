# Plug My Chat · Italiano / English
Development branch, not for deployment until all release gates pass.

- Product names, catalog numbers, image paths and existing English URLs stay stable.
- This change stages the Italian homepage and Italian teaser copy for all 46 Portable entries in one auxiliary locale file keyed by the existing IDs.
- The query parameter `lang=it` is reserved for locale-preserving catalog and product URLs until their renderer and preference handling are implemented.
- Next: translate accessible labels and feedback in catalog/navigation, category labels, About, project FAQ and standalone product pages; add a persistent IT/EN switch preserving selection, route, query and favorite state.
- Next: produce faithful full Italian activation and localized zip documentation. Keep originals and licenses; validate localized packages and output language independently. Do not copy private drafts or silently translate code/schema keys.
- Release gate: check content parity, permanent IDs, both languages end-to-end including legacy paths and ZIP/copy, mobile and desktop, sitemap/SEO and cache invalidation before exposing Italian navigation on production.
