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
- Prefer incremental changes that preserve existing public behavior.

## Quality Baseline

- Keep deterministic checks green (`lint`, `check-types`).
- Treat AI review as contextual analysis layered on deterministic checks.
