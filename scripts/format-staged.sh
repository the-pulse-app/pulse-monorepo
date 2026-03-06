#!/usr/bin/env bash

set -u

files=()
while IFS= read -r -d '' file; do
  files+=("$file")
done < <(git diff --cached --name-only --diff-filter=ACMR -z)

if [ "${#files[@]}" -eq 0 ]; then
  exit 0
fi

existing_files=()
for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    existing_files+=("$file")
  fi
done

if [ "${#existing_files[@]}" -eq 0 ]; then
  exit 0
fi

if ! npx prettier --write --ignore-unknown "${existing_files[@]}"; then
  echo "pre-commit: prettier failed, continuing without blocking the commit" >&2
  exit 0
fi

git add -- "${existing_files[@]}"
