# Constraint Collision Review · Synthetic fixtures

## Worked example

C01 keep logs at least 60 full days; C02 delete all logs after 30 days; same dataset/clock with no exception. Days 31–60 are a concrete impossible interval. Changing scope or tenure requires authorization.

## Boundary case

C03 exports under 500 ms; C04 report size 20 MB; no timing boundaries or test hardware defined. Conditional, not impossible. Specify how to measure before recommending a benchmark.
