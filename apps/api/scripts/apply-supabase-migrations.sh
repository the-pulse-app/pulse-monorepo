#!/usr/bin/env bash
set -euo pipefail

API_ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
MIGRATIONS_DIR="$API_ROOT/supabase/migration"
DB_URL="${SUPABASE_DB_URL:-}"

if [[ -z "$DB_URL" ]]; then
  echo "SUPABASE_DB_URL is not set."
  exit 1
fi

if [[ ! -d "$MIGRATIONS_DIR" ]]; then
  echo "Migrations directory not found: $MIGRATIONS_DIR"
  exit 1
fi

psql "$DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
CREATE TABLE IF NOT EXISTS public.supabase_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);
SQL

shopt -s nullglob
mapfile -t files < <(ls -1 "$MIGRATIONS_DIR"/*.sql | sort)

for file in "${files[@]}"; do
  name=$(basename "$file")
  name_escaped=${name//"'"/"''"}

  applied=$(psql "$DB_URL" -tAc "SELECT 1 FROM public.supabase_migrations WHERE name='${name_escaped}' LIMIT 1;")
  if [[ "$applied" == "1" ]]; then
    echo "Skipping already applied migration: $name"
    continue
  fi

  echo "Applying migration: $name"
  psql "$DB_URL" -v ON_ERROR_STOP=1 -f "$file"
  psql "$DB_URL" -v ON_ERROR_STOP=1 -c "INSERT INTO public.supabase_migrations (name) VALUES ('${name_escaped}');"
  echo "Applied migration: $name"
 done
