# Geografiya: package C course (local preview)

The Geografiya course served from package C (`geografiya-kurs-full-draft-2026-11-18.zip`):
8 modules, 32 lessons, lecture text from `Dars_matnlari/M1..M8.md`, figures beside their
paragraphs, learner materials, and server-graded practice for module M6. LOCAL only:
nothing here is applied to the cloud project, and the catalog keeps "Tayyorlanmoqda".

## Current scripts

| File | Role |
|---|---|
| `build_course.py` | package C → `src/data/geografiya/c/course.json` (text blocks, figure placement, materials, practice status; no keys) + figures to `public/images/geografiya/c/`, data tables to `public/materials/geografiya/c/`. `--check` fails if the output is stale |
| `e2e-course.mjs` | learner path in Chrome on the local stand (13 checks): catalog → TOC → all 32 lessons → M6-D5 → materials → M6 practice → phone 390 px → old results |
| `M6.local-seed.sql`, `M6.source.json`, `status.json`, `question-lock.json` | M6 practice items (75) with keys for the LOCAL database, technical key checks, question versions |
| `approvals.json` | teacher approvals; filled by a teacher only (empty) |

Left from the single-lesson pilot (reference removed outputs such as `m6d5.source.json`; not used
by the current app): `build_pilot.py`, `overrides.json`, `verify_keys.py`, `teacher_sheet.py`, `e2e-pilot.mjs`.
`exam-rework.source.json`, `figures/R-EX-01.svg`, `sources/NASA_POWER_Samarqand_1991_2020.json`,
`similar-pairs.json` are teacher/exam work files and never ship to learners.

## Reproduce

```bash
python3 -I scripts/geografiya-pilot/build_course.py <path>/geografiya-kurs
# local DB (stack from scripts/local-supabase running; account pilot-key-check@test.local exists)
psql "$LOCAL_DB_URL" -f supabase/migrations/20261121180000_lesson_practice_attempts.sql
psql "$LOCAL_DB_URL" -f scripts/geografiya-pilot/M6.local-seed.sql
VITE_SUPABASE_URL=http://127.0.0.1:54321 VITE_SUPABASE_ANON_KEY=<local anon> \
VITE_GEOGRAFIYA_PACKAGE_C=1 npx vite build --outDir dist-local
npx vite preview --outDir dist-local --port 4173
node scripts/geografiya-pilot/e2e-course.mjs artifacts/geografiya-course-<date>
```

Without `VITE_GEOGRAFIYA_PACKAGE_C=1` the app serves package A as before and shows no preview link.
