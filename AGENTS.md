# Pulse AI Rules

This repository uses a centralized AI instruction system.

## Source of Truth

Load and follow these files in order:

1. `docs/ai-rules/01-monorepo-context.md`
2. `docs/ai-rules/02-domain-app-matrix.md`
3. `docs/ai-rules/03-backend-patterns.md`
4. `docs/ai-rules/04-code-review-rubric.md`
5. `docs/ai-rules/05-pipeline-behavior.md`

## Non-Negotiables

- Do not use legacy `apps/api/.cursor/*.mdc` guidance; those rules are deprecated.
- Identify the target app(s) before proposing changes.
- For `apps/api`, respect architecture boundaries in `03-backend-patterns.md`.
- For code review, follow severity and evidence requirements in `04-code-review-rubric.md`.
