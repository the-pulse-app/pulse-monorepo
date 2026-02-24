#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

usage() {
  cat <<'EOF'
Usage: ./scripts/setenv.sh <environment>

Environments:
  local
  demo          (uses .env.development)
  dev           (alias of demo)
  development   (alias of demo)
  prod          (alias of production)
  production
EOF
}

if [[ $# -ne 1 ]]; then
  usage
  exit 1
fi

input_env="$(echo "$1" | tr '[:upper:]' '[:lower:]')"

case "$input_env" in
  local)
    source_env="local"
    ;;
  demo|dev|development)
    source_env="development"
    ;;
  prod|production)
    source_env="production"
    ;;
  *)
    echo "Unknown environment: $1"
    usage
    exit 1
    ;;
esac

resolve_env_file() {
  local app_dir="$1"
  local target_env="$2"
  local primary="$ROOT_DIR/$app_dir/secrets/.env.$target_env"

  if [[ -f "$primary" ]]; then
    echo "$primary"
    return 0
  fi

  return 1
}

upsert_env_key() {
  local file="$1"
  local key="$2"
  local value="$3"
  local tmp_file
  tmp_file="$(mktemp)"

  awk -v key="$key" -v value="$value" '
    BEGIN { replaced = 0 }
    $0 ~ ("^" key "=") {
      if (!replaced) {
        print key "=" value
        replaced = 1
      }
      next
    }
    { print }
    END {
      if (!replaced) {
        print ""
        print key "=" value
      }
    }
  ' "$file" >"$tmp_file"

  mv "$tmp_file" "$file"
}

sync_app_env() {
  local app_dir="$1"
  local env_file
  env_file="$(resolve_env_file "$app_dir" "$source_env")" || {
    echo "Missing secrets file for $app_dir and env '$source_env'"
    exit 1
  }

  local destination="$ROOT_DIR/$app_dir/.env"
  cp "$env_file" "$destination"
  echo "Applied: $app_dir/.env <- ${env_file#$ROOT_DIR/}"
}

sync_app_env "apps/api"
sync_app_env "apps/dashboard"
sync_app_env "apps/app"

# Force local app URLs while keeping external secrets (DB/Supabase/etc.) from selected environment.
upsert_env_key "$ROOT_DIR/apps/api/.env" "DASHBOARD_URL" "http://localhost:5173"
upsert_env_key "$ROOT_DIR/apps/api/.env" "APP_URL" "http://localhost:8081"
upsert_env_key "$ROOT_DIR/apps/api/.env" "API_URL" "http://localhost:3000"

upsert_env_key "$ROOT_DIR/apps/dashboard/.env" "VITE_API_URL" "http://localhost:3000"
upsert_env_key "$ROOT_DIR/apps/dashboard/.env" "VITE_API_URL_AUTH" "http://localhost:3000"
upsert_env_key "$ROOT_DIR/apps/dashboard/.env" "VITE_APP_URL" "http://localhost:8081"

upsert_env_key "$ROOT_DIR/apps/app/.env" "EXPO_PUBLIC_WEB_URL" "http://localhost:8081"
upsert_env_key "$ROOT_DIR/apps/app/.env" "EXPO_PUBLIC_DEV_URL" "http://localhost:8081"
upsert_env_key "$ROOT_DIR/apps/app/.env" "EXPO_PUBLIC_API_URL" "http://localhost:3000"

echo "Done. Environment '$input_env' applied with localhost URLs preserved."
