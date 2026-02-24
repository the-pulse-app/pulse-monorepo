# 02 - Domain and App Matrix

## App Responsibilities

- `apps/api`: Domain logic, persistence, orchestration, auth, and business invariants.
- `apps/dashboard`: Organizer/admin workflows and operations UI.
- `apps/app`: End-user discovery, checkout, orders, profile, onboarding.
- `apps/landing`: Public marketing and conversion journeys.
- `apps/mcp`: MCP tools for structured LLM integration.
- `packages/api-client`: Generated API contract consumed by apps.
- `packages/shared`: Shared utilities/types with no app-specific side effects.

## API Domain Modules

Primary backend bounded contexts include:

- `activity`, `activity-type`, `category`
- `schedule`, `sellable`, `order`
- `profile`, `organization`, `reviews`
- cross-cutting: `auth`, `processors`, `dashboard`, `uploads`, `service-charge`

## Context Routing Heuristics

- Keywords `order`, `checkout`, `payment`, `ticket`, `webhook` usually map to `apps/api` + client app(s).
- Keywords `admin`, `dashboard`, `analytics`, `settings` usually map to `apps/dashboard`.
- Keywords `mobile`, `expo`, `native`, `tabs`, `ios`, `android` map to `apps/app`.
- Keywords `landing`, `marketing`, `hero`, `campaign` map to `apps/landing`.
- Keywords `mcp`, `tool`, `protocol` map to `apps/mcp`.

If multiple apps are involved, call out contract boundaries and required synchronization.
