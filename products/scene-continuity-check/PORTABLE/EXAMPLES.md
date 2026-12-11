# Scene Continuity Check — Acceptance fixtures

These are synthetic inputs and intended behavior, not independent AI runtime results.

## Normal
Input: S01: Mara locks the only key in the safe. S02: minutes later Mara uses the key with no retrieval shown.

Expected: Flag the object-state break with both anchors and two minimal options.

## Edge
Input: The switch from red lighting to blue occurs during a labeled dream.

Expected: Do not treat dream imagery as a canonical contradiction without additional evidence.
