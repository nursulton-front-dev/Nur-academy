#!/usr/bin/env bash
# Assembles an isolated LOCAL Supabase project from the repo's own SQL, applied
# from scratch, without touching supabase/migrations (the cloud history).
#
#   1. supabase/schema.sql                          (base tables)
#   2. supabase/*_migration.sql                     (older side scripts, applied by hand in the past)
#   3. scripts/local-supabase/drift.sql             (columns the app uses that NO repo file creates —
#                                                    inferred from code; see the header of that file)
#   4. supabase/migrations/*.sql, in name order     (renumbered to unique 14-digit versions:
#                                                    three files share the version "20250624")
#
# Usage: scripts/local-supabase/prepare.sh [--until <migration-file-prefix>]
#   --until stops before the first repo migration whose name starts with the prefix
#   (used by the upgrade check to rebuild the pre-migration state).
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
HERE="$ROOT/scripts/local-supabase"
OUT="$HERE/supabase/migrations"
UNTIL=""
if [[ "${1:-}" == "--until" ]]; then UNTIL="${2:?prefix required}"; fi

rm -rf "$OUT"
mkdir -p "$OUT"
seq=0
add() { # <source> <name>
  seq=$((seq + 1))
  cp "$1" "$OUT/$(printf '%014d' "$seq")_$2.sql"
}

add "$ROOT/supabase/schema.sql" base_schema
for f in lesson_steps lesson_notes lesson_quiz_answers ai_explanations ai_explanations_mode ai_daily_recommendations; do
  add "$ROOT/supabase/${f}_migration.sql" "side_${f}"
done
add "$HERE/drift.sql" local_drift_inferred_from_code

i=0
for src in "$ROOT"/supabase/migrations/*.sql; do
  name=$(basename "$src" .sql)
  if [[ -n "$UNTIL" && "$name" == "$UNTIL"* ]]; then break; fi
  i=$((i + 1))
  # 20250101_x → 20250101000001_x ; 20261114120000_x keeps its version.
  version=${name%%_*}
  rest=${name#*_}
  if [[ ${#version} -lt 14 ]]; then version=$(printf '%s%06d' "$version" "$i"); fi
  cp "$src" "$OUT/${version}_${rest}.sql"
done

ln -sfn ../../../supabase/functions "$HERE/supabase/functions"
cp "$HERE/seed.sql" "$HERE/supabase/seed.sql"
ls "$OUT"
