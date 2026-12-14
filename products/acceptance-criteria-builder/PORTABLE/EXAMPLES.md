# Acceptance Criteria Builder · Synthetic fixtures

## Worked example

Fictional requirement: export receipts for selected month as CSV with date, currency and gross; refunds negative. Test February selection with one February and one March fixture; only February row appears with date, EUR, 42.00. Test EUR 12 refund; numeric gross is −12.00. Month boundaries may need a timezone decision. Header-only versus disabled download for empty months is unresolved. Tests not run.

## Boundary case

For 'load quickly' with no threshold, keep timing in Proposed Coverage rather than as an acceptance failure.
