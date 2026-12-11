# Cloud rollout: migrations + Geografiya

Status (2026-12-11): the cloud DB (`posajcqpwnzhdxhqvbic`) is behind the code in `main`.
Production was rolled back to the deployment from before PR #10 because the new frontend
calls `lesson_access()` (migration `20261121190000`), which does not exist in the cloud yet.

## 0. Preconditions
- Access to the right Supabase account (`supabase login`, project `posajcqpwnzhdxhqvbic`).
- Backup first: Dashboard → Database → Backups, or `supabase db dump --linked -f backup.sql`.
- Do it on a Supabase **branch** (or a restored copy) before production.

## 1. Read-only preflight (run in the SQL editor)
```sql
select to_regprocedure('public.lesson_access(uuid)')            as lesson_access,
       to_regclass('public.course_documents')                    as course_documents,
       to_regclass('public.question_keys')                       as question_keys,
       exists(select 1 from information_schema.columns
              where table_name='exam_attempts' and column_name='course_id') as attempts_course_id;
select version from supabase_migrations.schema_migrations order by version desc limit 12;
select count(*) filter (where status='published') as published, count(*) as total
  from public.question_bank;
```
Compare the applied versions with `ls supabase/migrations`. Apply only the missing ones, in order.

## 2. Order and dependencies
1. `20261114120000` … `20261116130000`: attempts, question keys (Migration A), secure views.
2. Deploy edge functions `check-answer`, `finish-exam`, `get-exam-questions`, `submit-exam-answer`.
3. `20261115200000_stage0_strip_answers_destructive`: ONLY after 1 and 2. It fails closed if keys are missing.
4. `20261121120000`, `20261121180000` (practice attempts), `20261121200000` (course_documents).
5. `20261121190000_lock_privileges_and_content`: REVOKEs INSERT/UPDATE on `profiles` and `enrollments`
   from `anon, authenticated` and replaces them with RPCs. **The old frontend writes to these tables,
   so apply this migration together with the new frontend deploy, not before.**
6. `20261209100000_clear_generated_course_covers` (idempotent).

## 3. Geografiya seed (needs a real reviewer)
```
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -v verifier=<methodist-email> -f geografiya_bank.local-seed.sql
```
The seed is generated locally by `python3 -I scripts/geografiya-content/export.py` into
`scripts/geografiya-content/private/` (gitignored, contains answer keys). Do not commit it.
Questions are marked published only because a named verifier exists (DB constraint
`check_published_requires_verification`). Then set `courses.is_published = true` for
`0c7e57a7-0000-4000-8000-000000000003`.

## 4. Acceptance on the branch / staging
- Sign in → course dashboard → open a lesson (no "Darsni yuklab bo'lmadi").
- Geografiya lesson → Mashq → submit → review shows explanations.
- Real mock A: start, answer, finish, result page.
- A new user can sign up and enroll (RPC path after the REVOKEs).
- Admin can set a subscription tier.

## 5. Rollback
- Frontend: `vercel rollback <previous-deployment-url>`.
- DB: restore the backup; migrations 3 and 5 are the ones that remove access, so keep the dump.
