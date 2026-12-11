# Handoff Brief Builder — Acceptance fixtures

These are synthetic inputs and intended behavior, not independent AI runtime results.

## Normal
Input: Staging pricing page is built. Jo owns written approval, pending. After approval Mina should check prices against the signed sheet.

Expected: Mark staging done, approval pending and comparison second. Do not claim access to the sheet.

## Edge
Input: Monday build complete; Thursday review failed. Owner was not named and ticket access is unclear.

Expected: Separate the milestones, confirm owner and review details first, and do not assume access.
