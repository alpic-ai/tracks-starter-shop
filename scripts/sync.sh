#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

stacks=(nextjs django rails laravel fastapi-react)
files=(SPEC.md seed.json)

if [[ "${1:-}" == "--check" ]]; then
  drifted=0
  for stack in "${stacks[@]}"; do
    for file in "${files[@]}"; do
      if ! cmp -s "shared/$file" "$stack/$file"; then
        echo "$stack/$file differs from shared/$file: run scripts/sync.sh" >&2
        drifted=1
      fi
    done
  done
  exit "$drifted"
fi

for stack in "${stacks[@]}"; do
  mkdir -p "$stack"
  for file in "${files[@]}"; do
    cp "shared/$file" "$stack/$file"
  done
done
