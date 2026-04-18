<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Prisma Setup

This project uses Prisma as the ORM for database operations.

### Environment Variables

Create a `.env` file in the root of the backend directory with the following variables:

```bash
# Database connection string
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"

# For local development with Prisma's built-in PostgreSQL
# DATABASE_URL="prisma+postgres://localhost:51213/?api_key=your_api_key"
```

### Database Commands

```bash
# Generate Prisma client
$ npm run db:generate

# Push schema changes to database (for development)
$ npm run db:push

# Create and run migrations
$ npm run db:migrate

# Create Supabase migration from Prisma schema
$ npm run db:migrate:supabase

# Check schema vs migrations (pre-push helper)
$ npm run db:check:migrations

# Open Prisma Studio (database GUI)
$ npm run db:studio

# Seed the database with sample data
$ npm run db:seed
```

### Initial Setup

1. Install dependencies: `npm install`
2. Set up your `.env` file with the correct `DATABASE_URL`
3. Generate Prisma client: `npm run db:generate`
4. Push schema to database: `npm run db:push`
5. (Optional) Seed the database: `npm run db:seed`

## Supabase Migrations Workflow

We use the Prisma schema as the source of truth and generate SQL migrations for Supabase.

### Workflow

1. Edit `prisma/schema.prisma`.
2. Generate a Supabase migration:

```bash
npm run db:migrate:supabase
```

This creates a timestamped SQL file in `supabase/migrations/` based on the diff between `origin/main` and your current schema.

3. Commit the new SQL file under `supabase/migrations/`.
4. Before pushing, run the migration check:

```bash
npm run db:check:migrations
```

This check:

- Fails if the schema changed without a new migration file.
- Warns if new migrations contain potentially destructive SQL (DROP, etc.).
- Optionally diffs the live DB to the schema when `SUPABASE_DB_URL` is set.

We use a Husky pre-push hook to run this check automatically.
To bypass locally, run `HUSKY=0 git push`.

### Notes

- The migration name is generated automatically (timestamp + label).
- We only use UP migrations (no down/rollback scripts).
- To set a custom label for the migration file name:

```bash
npm run db:migrate:supabase -- --label add-users
```

### Drift / Recovery Strategy

If schema changes land without corresponding Supabase migrations, reset the migration history to a single baseline:

1. Ensure the current Prisma schema matches the live DB.
2. Archive old migration files (or delete them in a dedicated cleanup PR).
3. Generate a new baseline migration:

```bash
timestamp=$(date +%Y%m%d%H%M%S)
npx prisma migrate diff \
  --from-empty \
  --to-schema-datamodel prisma/schema.prisma \
  --script > supabase/migrations/${timestamp}_init.sql
```

4. Commit the new baseline as the starting point going forward.

This avoids applying partial or out-of-order scripts. If you prefer, we can formalize a “refresh” workflow later (e.g., recreate a clean environment and re-apply the baseline only).

## Project setup

> **Note:** Please refer to the main `README.md` in the root folder for instructions on how to run this project (including backend and frontend together, environment setup, and any non-API-specific commands).

## Email previews

Verified locally:

```bash
npm --workspace apps/api run sync:email-templates
npm --workspace apps/api run preview:emails onboarding-customer
```

## Email sending

Pulse now has a minimal SMTP email module for Brevo relay under `src/email`.

Required env vars:

```bash
EMAIL_USER=your-brevo-smtp-user
EMAIL_PASSWORD=your-brevo-smtp-password
EMAIL_FROM=no-reply@your-domain.com
```

Optional env vars:

```bash
EMAIL_FROM_NAME=Pulse
EMAIL_HOST=smtp-relay.brevo.com
EMAIL_PORT=587
```

Current first consumer:

- `DistributeCompanyCreditsUseCase` sends the `onboarding-customer` template with the `credits` scenario after a successful credit distribution to claimed employees with a real user email.
