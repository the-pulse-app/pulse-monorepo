# 04 - Code Review Rubric

## Review Scope

Apply review across all apps (`api`, `dashboard`, `app`, `landing`, `mcp`).

## Finding Categories

- `bug`
- `security`
- `data_integrity`
- `architecture`
- `performance`
- `code_smell`

## Severity Policy

- `CRITICAL`: blocking in CI when confidence threshold is met.
- `HIGH`: non-blocking advisory.
- `LOW`: non-blocking advisory.

## Evidence Requirements Per Finding

Each finding must include:

1. `path`
2. `line`
3. `category`
4. `severity`
5. `confidence` (0..1)
6. concise impact statement
7. concrete, actionable fix direction

## App-Specific Focus

- `apps/api`: architecture boundaries, business invariants, auth, data integrity.
- `apps/dashboard`: routing/data-fetch correctness, state consistency, UX regressions.
- `apps/app`: native/web parity risks, async state, platform edge cases.
- `apps/landing`: rendering/perf and conversion-flow regressions.
- `apps/mcp`: protocol contract safety and tool schema correctness.
