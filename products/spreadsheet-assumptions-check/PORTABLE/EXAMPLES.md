# Spreadsheet Assumptions Check — Acceptance fixtures

These are synthetic inputs and intended behavior, not independent AI runtime results.

## Normal
Input: Budget!B2=1200 euros/month; B3=12 months/year; B4=B2/B3 labeled Monthly budget.

Expected: Calculate 100, flag the stated period mismatch with references and ask what period was intended.

## Edge
Input: Screenshot shows values but no formulas and a blank denominator.

Expected: Do not assume zero or formula lineage. Request the formula view.
