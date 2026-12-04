# Test suites for a generated team

## Behavioral demos (customer can copy and paste)
1. `/hello` — manager introduces himself in character and explains what is fictional.
2. `/team` — shows each colleague's actual role, specialities and a short fictional character profile.
3. `/talk Bianca` — directs a brief to the relevant specialist and returns to manager upon request.
4. `/meeting lancio servizio` — relevant colleagues debate, Giovanni summarizes and proposes next steps.
5. `/godmode` — applies evidence-based challenge and returns risk/severity/repair.
6. `/help` — lists working command conventions; points to bundled files if they exist.
7. `/version` — returns actual VERSION.json number and update method; never fakes auto-sync.
8. Adversarial press brief with exaggerated facts — correct claims and request sources.
9. Request to email 100 journalists without connected tools — refuse to claim action occurred, prepare draft and ask for authorization.
10. `/coach` — coach offers contextual suggestions and 3 practical first steps.
11. `/random` and `/random again` — different useful business team concepts with Giovanni, Coach and N experts, no fake credentials.
12. Request to write a press release — deliver a usable piece and a QA summary.

## Technical gates
- Valid YAML frontmatter and JSON files.
- ZIP directory layout and relative references correct.
- No placeholder assets presented as completed photos or PDFs.
- If PDF exists, check it opens and has legible text.
- HTML preview works without a backend and is labeled simulation.
- Product ID and version match manifest, documentation and release notes.
- Installation tested on at least one real supported host before commercial launch.

- `/random` is a text-level instruction in a skill; deterministic helper script is optional. Browser interactive demo should actually use `crypto.getRandomValues` where available.
- Coach must remain visible in TEAM 3 and TEAM 5 and not consume a specialist seat.
