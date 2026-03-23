# 01 - Monorepo Context

## Stack

- Monorepo: Turborepo + npm workspaces
- Backend API: NestJS + Prisma (`apps/api`)
- Admin web: React + Vite + TanStack Router (`apps/dashboard`)
- Mobile: Expo + React Native (`apps/app`)
- Marketing web: React + Vite (`apps/landing`)
- MCP server: TypeScript Node (`apps/mcp`)
- Shared packages: `packages/api-client`, `packages/shared`

## Working Rules

- Always infer target app(s) from changed files and request context.
- Keep changes app-scoped unless a cross-app contract is intentionally updated.
- If API contract changes, verify `packages/api-client` impact.
- In any app or surface that consumes the Pulse API, call backend endpoints through `packages/api-client`; do not add ad hoc `fetch`/`axios` calls to Pulse API routes unless there is no generated client surface yet.
- Prefer incremental changes that preserve existing public behavior.

## User-Facing Copy

- User-facing copy must be written in Spanish with Rioplatense Argentine voseo.
- This applies to UI labels, toasts, alerts, empty states, validation text, and any error or success message exposed to users.
- Avoid English fallbacks for user-visible text unless the source content must remain untranslated.
- Prefer natural local phrasing (`vos`, `tenés`, `podés`, `elegí`, `ingresá`) over neutral or peninsular Spanish.

## Quality Baseline

- Keep deterministic checks green (`lint`, `check-types`).
- Treat AI review as contextual analysis layered on deterministic checks.
