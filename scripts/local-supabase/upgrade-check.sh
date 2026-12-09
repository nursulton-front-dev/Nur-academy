#!/usr/bin/env bash
# Upgrade check in a DISPOSABLE database: rebuild the schema as it was before
# 20261114120000 (from repo files that have not changed since June 2026), add data
# in the old format, then apply the later migrations in order and verify the old
# rows and a new topic-test attempt. Uses the Postgres image the local stack already
# pulled; the container lives in RAM (tmpfs) and is removed at the end.
#
# Boundaries: the live database also has columns no repo file creates
# (scripts/local-supabase/drift.sql, inferred from code) and possibly other manual
# changes; only exam_attempts' columns were observed on it (read-only REST probe).
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
HERE="$ROOT/scripts/local-supabase"
NAME=nur-upgrade-check
PORT=54399
IMAGE=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep -m1 'supabase/postgres')
DB="postgresql://postgres:postgres@127.0.0.1:$PORT/postgres"
psqlq() { psql "$DB" -v ON_ERROR_STOP=1 -q -At "$@"; }

cleanup() { docker rm -f "$NAME" >/dev/null 2>&1 || true; }
trap cleanup EXIT
cleanup
docker run -d --name "$NAME" -p "127.0.0.1:$PORT:5432" --tmpfs /var/lib/postgresql/data:rw \
  -e POSTGRES_PASSWORD=postgres "$IMAGE" >/dev/null
for _ in $(seq 1 60); do psql "$DB" -c 'select 1' >/dev/null 2>&1 && break; sleep 1; done
sleep 3 # image init scripts (auth schema, roles) finish after the first accept

apply() { echo "  apply $(basename "$1")"; psqlq -f "$1" >/dev/null; }

echo "== 1. Schema before 20261114120000"
apply "$ROOT/supabase/schema.sql"
for f in lesson_steps lesson_notes lesson_quiz_answers ai_explanations ai_explanations_mode ai_daily_recommendations; do
  apply "$ROOT/supabase/${f}_migration.sql"
done
apply "$HERE/drift.sql"
for f in "$ROOT"/supabase/migrations/2025*.sql; do apply "$f"; done

echo "== 2. Data in the old format"
psqlq <<'SQL'
insert into auth.users (id, email) values ('11111111-1111-4111-8111-111111111111', 'old@test.local');
-- 15 old-style questions: answer marked inside the options (pre-stage0 format).
insert into public.question_bank (id, domain, question_type)
select ('0a7eb000-0000-4000-8000-0000000000' || lpad(g::text, 2, '0'))::uuid, 'axborot_savodxonlik', 'multiple_choice'
from generate_series(1, 15) g;
insert into public.question_bank_translations (question_id, locale, question_text, options)
select ('0a7eb000-0000-4000-8000-0000000000' || lpad(g::text, 2, '0'))::uuid, 'uz', 'Eski savol ' || g,
       '[{"text":"A","is_correct":true},{"text":"B","is_correct":false},{"text":"C","is_correct":false},{"text":"D","is_correct":false}]'::jsonb
from generate_series(1, 15) g;
-- A finished topic-test attempt as the app wrote it before course_id / question_ids existed.
insert into public.exam_attempts (id, user_id, mock_exam_id, exam_id_text, started_at, finished_at, total_score, domain_scores, answers_review)
values ('22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', null, 't1',
        now() - interval '3 days', now() - interval '3 days' + interval '20 minutes', 80,
        '{"axborot_savodxonlik":{"correct":12,"total":15}}', '[]');
SQL
echo "  old attempt: $(psqlq -c "select exam_id_text, total_score from public.exam_attempts")"

echo "== 3. Later migrations, in order"
for f in "$ROOT"/supabase/migrations/2026*.sql; do apply "$f"; done

echo "== 4. Checks"
fail=0
expect() { # <name> <actual> <expected>
  if [[ "$2" == "$3" ]]; then echo "PASS  $1 — $2"; else echo "FAIL  $1 — got '$2', expected '$3'"; fail=1; fi
}
expect "old attempt kept, course_id backfilled" \
  "$(psqlq -c "select exam_id_text||'|'||total_score||'|'||course_id from public.exam_attempts where id='22222222-2222-4222-8222-222222222222'")" \
  "t1|80|0a7e57a7-0000-4000-8000-000000000001"
expect "old attempt question_ids default to an empty array" \
  "$(psqlq -c "select cardinality(question_ids) from public.exam_attempts where id='22222222-2222-4222-8222-222222222222'")" "0"
expect "old questions became published legacy questions of the course" \
  "$(psqlq -c "select count(*) from public.question_bank where status='published' and is_legacy and course_id='0a7e57a7-0000-4000-8000-000000000001'")" "15"
expect "answer keys moved to question_keys" "$(psqlq -c "select count(*) from public.question_keys")" "15"
expect "public translations no longer expose is_correct" \
  "$(psqlq -c "select count(*) from public.question_bank_translations where options::text like '%is_correct%'")" "0"
expect "finished old attempt is immutable" \
  "$(psqlq -c "do \$\$ begin update public.exam_attempts set total_score = 1 where id='22222222-2222-4222-8222-222222222222'; exception when others then raise notice 'blocked'; end \$\$; select total_score from public.exam_attempts where id='22222222-2222-4222-8222-222222222222'")" "80"
NEW=$(psqlq <<'SQL'
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}', true);
-- The bare image's auth.uid() (no GoTrue migrations) reads only the legacy setting.
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
insert into public.exam_attempts (id, course_id, exam_id_text, question_ids)
select '33333333-3333-4333-8333-333333333333', '0a7e57a7-0000-4000-8000-000000000001', 't1',
       array_agg(id order by id) from public.question_bank;
commit;
select cardinality(question_ids)||'|'||course_id||'|'||user_id from public.exam_attempts where id='33333333-3333-4333-8333-333333333333';
SQL
)
expect "new 15-question topic attempt by the learner is created" "$(echo "$NEW" | tail -1)" \
  "15|0a7e57a7-0000-4000-8000-000000000001|11111111-1111-4111-8111-111111111111"
exit $fail
