# Search-first Home, onboarding and missions

Private preview experiment. This directory is not used by the production build. It uses released entries from the live catalog through the read-only `CATALOG` service binding and links to the original product pages.

- Empty catalog on initial Home; autocomplete supports task phrases in English and selected aliases in Italian.
- Audience and category can be combined. Collections contains one three-step mission, **Kill a Bad Idea**.
- Optional three-question onboarding asks about audience, task and preferred starting format. It recommends one tool or a short path; the business path can start the tested mission.
- The mission tracks manual check-offs and unlocks a user-selected next move. There are no rewards for clicks. Onboarding and mission state are stored only in the current browser.

- Optional full-screen **Intro Slides** explain discovery, reuse and missions. Navigable by buttons, arrow keys and horizontal swipe; the final action returns to search.

## Build and preview deployment

`node experiments/search-onboarding/build.mjs`

Deploy `dist/worker.mjs` as the entry point of a separate Workers preview, alongside `dist/bundle.mjs`. Set the service binding `CATALOG` to `plugmychat` and provision a random `PREVIEW_KEY` as a secret. Do not commit the key or bind this Worker to the production hostname. The only accessible routes are under `/preview/<key>/` and are marked noindex. To update an existing preview, preserve that secret and service binding.

## Checks

A Chromium simulation at 320 px exercised first launch, skip, Back, personalized recommendations, mission completion, local decision storage and Italian search regression. The catalog data for these interaction checks used public representative product metadata. The preview uses the live released catalog at runtime.

The optional introduction was tested in Chromium at 320 px for opening, arrow navigation, simulated swipe and focus on return.

Slide motion is user-triggered, directional and interrupted cleanly on rapid navigation. The reduced-motion setting disables entrance motion; changing it also cancels an active transition. Verified in Chromium with the preference simulated.

The intro uses a shared editorial slide template: fixed header and navigation, one bold headline and one vector diagram. Tested at 320 × 600 for visual selection, horizontal fit and focus return.

## Two-section preview
Home shows search with autocomplete and browser-local Favorites; Catalog shows every released Portable in mini cards, with category/audience filters and A–Z, newest or grouped ordering. Guidance moved into a collapsed Catalog panel and never opens automatically. Favorites are local to the preview origin and do not read production storage.

Fixed navigation: Home, Favorites (scrolls to the Home section), Filters (opens the Catalog controls), and About (compact modal with the project repository link). Catalog remains reachable independently from Home.

Visual skin: adapted from the production Helvetica/Swiss typography, white, black and red palette, compact thumbnail cards, square search and the original bottom bar. The preview keeps the separate Home/Catalog experience and existing interactions.
