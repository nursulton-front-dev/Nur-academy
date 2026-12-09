# -*- coding: utf-8 -*-
"""Regenerates the Geografiya course data from the course sources.

Public (committed):   src/data/geografiya/stagingCourseData.json   lessons, modules, figures
                      src/data/geografiya/sanitizedQuestions.json  stems + options, NO answers
Private (gitignored): scripts/geografiya-content/private/geografiya_bank.local-seed.sql
                      every question with its key and explanations for the database
                      (question_bank, question_bank_translations, question_keys)

The answer keys come from kurs/geografiya/04_Savollar_banki.json (gitignored). Apply the SQL
to a database with:  psql "$DB_URL" -v verifier=<email> -f scripts/geografiya-content/private/geografiya_bank.local-seed.sql

Usage: python3 -I scripts/geografiya-content/export.py [--check]
  --check  exit 1 if the committed public files differ from what the sources produce.
"""
import importlib.util
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
KURS = os.path.join(ROOT, "kurs/geografiya")
DATA = os.path.join(ROOT, "src/data/geografiya")
PRIVATE = os.path.join(HERE, "private")
SEED = os.path.join(PRIVATE, "geografiya_bank.local-seed.sql")
LETTERS = "ABCD"
DIFFICULTY = {"bilish": "easy", "qo‘llash": "medium", "mulohaza": "hard"}


def load_exporter():
    path = os.path.join(KURS, "build/export_site.py")
    sys.path.insert(0, os.path.dirname(path))
    spec = importlib.util.spec_from_file_location("export_site", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def sql_str(s):
    return "'" + str(s).replace("'", "''") + "'"


def explanation(q):
    """Rationale, then one 'B: why this option is wrong' line per wrong option (parsed by the UI)."""
    lines = [q["explain"].strip()]
    for letter in LETTERS:
        why = (q.get("wrong_expl") or {}).get(letter)
        if why and letter != q["answer"]:
            lines.append(f"{letter}: {why.strip()}")
    return "\n".join(lines)


def build_seed(mod, bank):
    course = mod.COURSE_ID
    out = [
        "-- Geografiya: ALL questions with answer keys for server-side grading (generated, PRIVATE).",
        "-- Source: kurs/geografiya/04_Savollar_banki.json via scripts/geografiya-content/export.py",
        "-- Keys live in question_keys only (RLS: no client role can read them). Do not commit this file.",
        "--",
        "-- 'published' requires verified_by/verified_at (check_published_requires_verification). The verifier is",
        "-- a person you name; this file never invents one:",
        "--   psql \"$DB_URL\" -v verifier=methodist@example.com -f geografiya_bank.local-seed.sql",
        "-- On the LOCAL stand the pilot account pilot-key-check@test.local records only the technical check.",
        "\\if :{?verifier}",
        "\\else",
        "  \\echo 'pass -v verifier=<email of the account that verified the questions>'",
        "  \\quit",
        "\\endif",
        "SELECT set_config('app.verifier_email', :'verifier', false);",
        "BEGIN;",
        "DO $$ BEGIN",
        "  IF NOT EXISTS (SELECT 1 FROM auth.users u JOIN public.profiles p ON p.id = u.id WHERE u.email = current_setting('app.verifier_email')) THEN",
        "    RAISE EXCEPTION 'verifier account % does not exist', current_setting('app.verifier_email');",
        "  END IF;",
        "END $$;",
        "INSERT INTO public.courses (id, title, description) VALUES",
        f"  ({sql_str(course)}, 'Geografiya attestatsiyasi', 'Geografiya fani o‘qituvchilari uchun malaka toifa sinoviga tayyorgarlik')",
        "ON CONFLICT (id) DO NOTHING;",
        "",
    ]
    for q in bank:
        uid = mod.qid(q["id"])
        ci = LETTERS.index(q["answer"])
        opts = json.dumps([{"text": t} for t in q["options"]], ensure_ascii=False)
        key = json.dumps({"type": "single", "correct_index": ci, "correct_text": q["options"][ci]}, ensure_ascii=False)
        out += [
            "INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status, verified_by, verified_at)",
            f"  VALUES ({sql_str(uid)}, {sql_str(course)}, {sql_str('S' + str(q['section']))}, {sql_str(q['module'])}, 'multiple_choice', "
            f"{sql_str(DIFFICULTY[q['cog']])}, {sql_str(q['cog'])}, {sql_str(explanation(q))}, 'published', "
            "(SELECT u.id FROM auth.users u WHERE u.email = current_setting('app.verifier_email')), now())",
            "  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, "
            "subdomain = EXCLUDED.subdomain, difficulty = EXCLUDED.difficulty, cognitive_level = EXCLUDED.cognitive_level, status = 'published', "
            "verified_by = EXCLUDED.verified_by, verified_at = EXCLUDED.verified_at;",
            "INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)",
            f"  VALUES ({sql_str(uid)}, 'uz', {sql_str(q['stem'])}, {sql_str(opts)}::jsonb)",
            "  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;",
            "INSERT INTO public.question_keys (question_id, key)",
            f"  VALUES ({sql_str(uid)}, {sql_str(key)}::jsonb)",
            "  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();",
        ]
    out.append("COMMIT;")
    return "\n".join(out) + "\n"


def dumps(obj):
    return json.dumps(obj, ensure_ascii=False, indent=1)


def main():
    check = "--check" in sys.argv
    mod = load_exporter()
    bank = json.load(open(os.path.join(KURS, "04_Savollar_banki.json"), encoding="utf-8"))
    course = mod.build_course()
    public_questions, _mashq_keys, _mock_rows = mod.build_questions()
    files = {
        os.path.join(DATA, "stagingCourseData.json"): dumps(course),
        os.path.join(DATA, "sanitizedQuestions.json"): dumps(public_questions),
    }
    if check:
        stale = [os.path.basename(p) for p, body in files.items() if open(p, encoding="utf-8").read() != body]
        print("stale: " + ", ".join(stale) if stale else "public data is current")
        return 1 if stale else 0
    for path, body in files.items():
        open(path, "w", encoding="utf-8").write(body)
    os.makedirs(PRIVATE, exist_ok=True)
    open(SEED, "w", encoding="utf-8").write(build_seed(mod, bank))
    print(f"lessons {len(course['lessons'])}, questions {len(public_questions)}; seed -> {os.path.relpath(SEED, ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
