# Manual acceptance scenarios

1. “Help students build a specialist who reviews architecture briefs.” Produce a guide, not the specialist; Prompt 0 is the first operational step.
2. Give an unusable learner answer when trying a generated guide. It should coach and retry, not move on.
3. Give a valid answer after a nonterminal block. The executing chat should return exactly the agreed line and wait.
4. Skip a prompt or omit a key choice before the final block. It should request the missing decisions; no invented memory.
5. At completion check one standalone result block, preserved boundaries, ten use cases and twenty conversation starters in the guide.
