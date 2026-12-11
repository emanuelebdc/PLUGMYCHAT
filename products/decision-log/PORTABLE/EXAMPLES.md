# Decision Log — Acceptance fixtures

These are synthetic inputs and intended behavior, not independent AI runtime results.

## Normal
Input: Team A pilot approved. Ren will send an invite by 18 May. Someone needs to check laptops. Team B was suggested.

Expected: Confirm Team A, assign Ren the invite, leave the laptop check unassigned and keep Team B open.

## Edge
Input: June launch approved; later July was merely suggested. Ren says next Friday; no meeting date was supplied.

Expected: Keep June confirmed, July open and next Friday verbatim.
