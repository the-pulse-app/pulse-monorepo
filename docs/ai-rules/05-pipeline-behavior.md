# 05 - Pipeline Behavior

## CI Flow

1. Run deterministic checks first (`lint`, `check-types`).
2. Run AI contextual review second.
3. Publish summarized findings with blocking/advisory split.

## Blocking Rule

- Fail pipeline only when there is at least one `CRITICAL` finding with confidence >= configured threshold.
- Do not fail on `HIGH` or `LOW`; keep them advisory.

## Security Scanning Status

Security scanners are currently disabled.

- CI summaries must explicitly state this is disabled.
- AI should still report security findings from code context, but pipeline behavior must not claim active scanner enforcement.
