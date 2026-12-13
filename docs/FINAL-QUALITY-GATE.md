# THE DAMN ARCHIVEZ: release quality gate

## Scope and evidence

- Public base audited at `e754919`: desktop 1280 px, mobile 320/375 px, and 320 px with the root text size doubled. These are Chromium checks, not a WCAG certification.
- Catalog, Quick Sheet and Full Sheet screenshots were reviewed. The catalog placeholder overflowed its field visually despite no page overflow. Final cleanup: shorter search placeholder, skip links for keyboard navigation and a reduced-motion scroll rule.
- Public asset check: 26/26 published pages returned HTML; 26/26 downloads returned a ZIP signature; 26/26 covers decoded at 1200×1800. The ZIP probe did not unpack every file or validate every entry hash.
- Catalog browse, search suggestions via keyboard, simplified grouping control, expanded cards, dialog controls and About checked at 320 and 1280 px. No unnamed visible controls flagged by the programmatic check. Checked primary control hit targets (at least 44 px on tested screens). Programmatic checks do not replace VoiceOver or TalkBack.
- Stress test: 200 synthetic systems, 30 grouping changes, 25 searches, all 200 expanded cards rendered, favorite saved, zero runtime errors or horizontal overflow in the test. This measured UI behavior, not production load capacity.
- Offline logic simulated: shell and catalog cached; visited product pages work from cache, unvisited navigation falls back to the catalog. Initial install and use on physical Android/iOS still require a device check. Features such as sharing and writing to the clipboard depend on browser support and permissions.

## Analytics recommendation

No analytics was enabled during this QA pass; for current status see the [README](../README.md). [Workers Metrics](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/) provides request-level operational metrics. Use [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/) with the site-specific beacon for page views, visits and browser performance if approved. If later measuring Copy or ZIP separately, use explicitly instrumented aggregate events, for example [Workers Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/get-started/), with event type and Portable ID only. Do not collect copied text or searches.

## Screens captured before the final polish

| Catalog | Mini quick sheet | Full Sheet |
| --- | --- | --- |
| ![Catalog at 375px](qa/catalog-375.jpg) | ![Quick sheet at 375px](qa/quick-sheet-375.jpg) | ![Full product sheet at 375px](qa/full-sheet-375.jpg) |
