#!/usr/bin/env bash
set -euo pipefail

API_ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
SCHEMA_PATH="$API_ROOT/prisma/schema.prisma"
MIGRATIONS_DIR="$API_ROOT/supabase/migrations"

UPSTREAM=$(git rev-parse --abbrev-ref --symbolic-full-name "@{u}" 2>/dev/null || true)
if [[ -z "$UPSTREAM" ]]; then
  echo "No upstream configured; skipping migration check."
  exit 0
fi

CHANGED_FILES=$(git diff --name-only "$UPSTREAM"...HEAD)
SCHEMA_CHANGED=$(echo "$CHANGED_FILES" | grep -E "^apps/api/prisma/schema\.prisma$" || true)
NEW_MIGRATIONS=$(git diff --name-only --diff-filter=A "$UPSTREAM"...HEAD -- "apps/api/supabase/migrations" || true)

if [[ -n "$SCHEMA_CHANGED" && -z "$NEW_MIGRATIONS" ]]; then
  echo "Schema changed but no new Supabase migration file was added in apps/api/supabase/migrations."
  exit 1
fi

if [[ -n "$NEW_MIGRATIONS" ]]; then
  echo "New Supabase migrations detected:"
  echo "$NEW_MIGRATIONS"

  DESTRUCTIVE=$(rg -n "\\bDROP\\b|ALTER TABLE .* DROP|DROP TABLE|DROP COLUMN" "$MIGRATIONS_DIR" || true)
  if [[ -n "$DESTRUCTIVE" ]]; then
    echo "Potentially destructive statements detected (review carefully):"
    echo "$DESTRUCTIVE"
  fi
fi

if [[ -n "${SUPABASE_DB_URL:-}" ]]; then
  echo "Running prisma migrate diff against SUPABASE_DB_URL..."
  DIFF_OUTPUT=$(npx prisma migrate diff \
    --from-url "$SUPABASE_DB_URL" \
    --to-schema-datamodel "$SCHEMA_PATH" \
    --script || true)

  if [[ -n "$DIFF_OUTPUT" ]]; then
    echo "Database and schema differ. Review the diff before pushing:"
    echo "$DIFF_OUTPUT"

    if echo "$DIFF_OUTPUT" | rg -n "\\bDROP\\b|ALTER TABLE .* DROP|DROP TABLE|DROP COLUMN"; then
      echo "Warning: diff contains potentially destructive statements."
    fi
  else
    echo "Database schema matches Prisma schema."
  fi
else
  echo "SUPABASE_DB_URL not set; skipping live diff check."
fi
