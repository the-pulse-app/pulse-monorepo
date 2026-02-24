# Pulse Monorepo

A full-stack application monorepo built with Turborepo, featuring API, web dashboard, mobile app, and MCP server.

## Installation

Install all dependencies for the entire monorepo:

```bash
npm install
```

## Development Commands

### Start All Apps
```bash
# Start all apps in development mode (excluding landing)
npx turbo dev --filter='!landing'
```

## Git Flow

We branch from `main` for all work. Two flows:

Hotfix
1) Branch from `main`.
2) Open PR to `main`.
3) Merge when checks pass (including DB checks).

Feature/EPIC
1) Branch from `main`.
2) Optional PR to `develop` for review/testing (this is how we deploy to dev).
3) Keep pushing as needed.
4) Open PR to `main` for production.

Rules:
- Do not merge `dev` into feature/epic branches.
- Always merge to `main` to reach production.

```mermaid
flowchart TD
  main[main]
  develop[develop]
  hotfix[hotfix/*]
  feature[feature/* or epic/*]

  main -->|1. branch| hotfix
  hotfix -->|2. PR to main<br/>3. checks + DB pass| main

  main -->|1. branch| feature
  feature -->|2. optional PR to develop<br/>3. deploy dev + DB preview| develop
  feature -->|4. PR to main<br/>production release| main
```


### Start Individual Apps
```bash
# API (NestJS)
npm run dev --workspace=api

# Dashboard (React + Vite)
npm run dev --workspace=dashboard

# Mobile App (React Native + Expo)
npm run dev --workspace=app

# MCP Server
npm run dev --workspace=mcp
```

# api + dashboard + mobile 
npx turbo dev --filter='!landing'


### Build Commands
```bash
# Build all apps
npm run build

# Build specific app
npm run build --workspace=api
npm run build --workspace=dashboard
```

### Other Commands
```bash
# Lint all apps
npm run lint

# Type checking
npm run check-types

# Format code
npm run format
```

## What's inside?

This Turborepo includes the following packages/apps:

### Apps

- `api`: NestJS API server with Prisma ORM
- `dashboard`: React dashboard with Vite, TanStack Query, and Tailwind CSS
- `app`: React Native mobile app with Expo and custom design system
- `mcp`: Model Context Protocol server

### Packages

- `@pulse/shared`: Shared utilities and types across apps
- Design system components and tokens (in mobile app)

Each package/app is 100% [TypeScript](https://www.typescriptlang.org/).

## AI Rules

AI implementation and review behavior is centralized in:

- `AGENTS.md`
- `docs/ai-rules/`

These files are the source of truth for architecture boundaries, app/domain context routing, and pipeline review policy.

### Utilities

This Turborepo has some additional tools already setup for you:

- [TypeScript](https://www.typescriptlang.org/) for static type checking
- [ESLint](https://eslint.org/) for code linting
- [Prettier](https://prettier.io) for code formatting
