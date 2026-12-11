#!/bin/sh
set -eu

types=$(mktemp src/database.types.XXXXXX)
trap 'rm -f "$types"' EXIT HUP INT TERM

if [ -n "${PROJECT_REF:-}" ]; then
  supabase gen types typescript --schema public --project-id "$PROJECT_REF" > "$types"
else
  supabase gen types typescript --schema public --local > "$types"
fi

test -s "$types"
node -e 'const fs = require("node:fs"); const path = process.argv[1]; fs.writeFileSync(path, fs.readFileSync(path, "utf8").trimEnd() + "\n")' "$types"
mv "$types" src/database.types.ts
