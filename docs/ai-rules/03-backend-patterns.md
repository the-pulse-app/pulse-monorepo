# 03 - Backend Patterns (apps/api)

This section enforces module and feature patterns for NestJS backend work.

## Required Layering

Each domain module follows this shape:

- `presentation`: controllers, DTOs, serializers
- `application`: use-cases and application types
- `domain`: domain services, interfaces, entities/value types
- `infrastructure`: repository implementations and external processors/services

## Dependency Direction

Allowed direction:

- `presentation -> application -> domain`
- `infrastructure -> domain` contracts

Not allowed:

- `domain` importing `infrastructure` or `presentation`
- controllers containing core business rules
- direct Prisma usage from controllers
- DTO types leaking into domain invariants

## Module Composition Checklist

For new/updated modules:

1. Module declares use-cases in `providers`.
2. Domain interfaces are provided with concrete infrastructure classes.
3. Exports are explicit and minimal.
4. Cross-module imports are intentional (use `forwardRef` only when required).

## Feature Workflow (migrated guidance)

Follow iterative delivery:

1. Analyze: goal, constraints, affected modules, data model and contract impact.
2. Plan: smallest safe increment with acceptance criteria.
3. Implement: use-case first, then infra/presentation wiring.
4. Verify: unit/e2e scope for changed behavior, plus lint/type checks.

## Risk and Acceptance Checklist

Before merging backend changes, verify:

- Data integrity risks are considered (nullability, status transitions, side effects).
- Error handling is explicit and user-visible behavior is deterministic.
- Auth/role checks are preserved for admin/api controller endpoints.
- Migrations are handled when Prisma schema changes.
