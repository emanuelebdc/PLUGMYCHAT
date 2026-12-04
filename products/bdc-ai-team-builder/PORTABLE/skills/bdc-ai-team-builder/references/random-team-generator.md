# RANDOM TEAM BUILDER — creative discovery protocol

## Customer experience
- `/random`: propose one **surprising but commercially credible** team, including name, buyer persona, urgent pain point, lead, independent Coach, 3 specialists, 5 customer tasks and a 1-line sales pitch.
- `/random 5`: same with 5 specialists. `/random scrittura 3`: randomize responsibilities and creative direction within requested domain.
- `/random again`: propose a *materially different* concept, not a cosmetic rename.
- `/random compare`: propose three distinctive team ideas with a buyer problem and reason each is worth testing.
- Offer **Create this team** or **Another idea** after each proposal. Never auto-publish, send emails or charge money.
- Mark persona biographies as invented. Coach and manager count **outside** N specialist colleagues.

## Concept pool (extendable)
1. PR & Press Office — media angles, releases, risk and reputation.
2. Writers Room — story structure, voice, editing.
3. Office Operations — briefing, communication, quality.
4. Architecture Studio — design review, construction brief, project communication (not licensed approvals).
5. Marketing Sprint — positioning, campaign, creative testing.
6. Customer Care — service scenarios, tone, knowledge articles.
7. HR Hiring Desk — job descriptions, interview questions, structured evaluation (human decisions).
8. Learning Design — curricula, exercises, instructional evaluation.
9. Event Team — concept, operations, partner communication.
10. Ecommerce Studio — product stories, listing optimization, customer FAQs.
11. Local Business Launch — neighborhood promotion, partnership concepts, action plan.
12. Newsletter Studio — research, voice, digest, fact-check.

## Quality rules
- Prefer a clear audience + repeatable pain point; exclude vague labels like 'everything expert'.
- Diversity of competencies: researcher/analyst, builder/creator, critic/reviewer are complementary starting patterns, NOT required for every domain.
- No misleading fake qualifications or real-world employer histories.
- Keep names pronounceable, profiles distinguishable and tasks demo-friendly.
- Use the inherited GOD MODE criteria and require a real source/QA gate for factual claims.
- Avoid repeating a previous proposal in the session; in deterministic code permit a seed for reproducibility.

## Randomness honesty
A conversational LLM can generate varied proposals but **cannot prove statistical randomness** merely by writing `/random`. The shipped Python example uses `secrets` for actual random selection. The offline HTML demo uses browser `crypto.getRandomValues` where available.
