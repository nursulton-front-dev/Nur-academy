# -*- coding: utf-8 -*-
"""Kurs materiallarini saytga eksport qilish.

Natija:
  src/data/geografiya/stagingCourseData.json   — modullar, darslar (markdown), rasmlar
  src/data/geografiya/sanitizedQuestions.json  — barcha savollar, JAVOB KALITLARISIZ
  src/data/geografiya/mashqKeys.json           — faqat Mashq (o‘quv mashqlari) kalitlari va izohlari
  public/images/geografiya/R-*.png             — rasmlar
  supabase/migrations/<ts>_geografiya_question_bank.sql — Real/Oddiy mock kalitlari server uchun
"""
import json, os, re, shutil, sys, uuid, glob

HERE = os.path.dirname(os.path.abspath(__file__))
KURS = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(KURS))
sys.path.insert(0, HERE)
from reja import SECTIONS, MODULES, LESSONS  # noqa: E402
from build_rasm_jadval import R as RASMLAR  # noqa: E402

COURSE_ID = "0c7e57a7-0000-4000-8000-000000000003"
NS = uuid.uuid5(uuid.NAMESPACE_URL, "https://nur-academy/geografiya/v2")
DATA = os.path.join(REPO, "src/data/geografiya")
IMG = os.path.join(REPO, "public/images/geografiya")
LETTERS = "ABCD"


def qid(source_id):
    return str(uuid.uuid5(NS, source_id))


def img_url(rid):
    for r in RASMLAR:
        if r[0] == rid:
            return f"/images/geografiya/{r[1]}"
    return None


# ---------------- Darslar ----------------
def lesson_blocks():
    out = {}
    for f in sorted(glob.glob(os.path.join(KURS, "03_Dars_matnlari/M*.md"))):
        for part in re.split(r"\n(?=## M\d-D\d)", open(f).read()):
            m = re.match(r"## (M\d-D\d)\.?\s*(.*)", part)
            if not m:
                continue
            body = part.split("\n", 1)[1]
            body = re.sub(r"\n---\s*$", "", body.strip())
            # Sayt renderi kursivni qo‘llamaydi: *matn* → matn (qalin **…** saqlanadi)
            body = re.sub(r"(?<![*\w])\*(?!\*)([^*\n]+?)\*(?!\*)", r"\1", body)
            out[m.group(1)] = body.strip()
    return out


def words(md):
    t = md.split("### Imtihonda")[0]
    return len(re.findall(r"[\w‘’'-]+", t))


def build_course():
    blocks = lesson_blocks()
    mod_title = {m[0]: m[1] for m in MODULES}
    lessons = []
    for i, (lid, title, sec, band, mins) in enumerate(LESSONS, 1):
        md = blocks[lid]
        lessons.append({
            "id": lid, "module_id": lid[:2], "module_title": mod_title[lid[:2]], "title": title,
            "spec_section": str(sec) if sec else "1–10", "spec_point": band, "duration": str(mins),
            "words": str(words(md)), "order_index": str(i), "content": md,
        })
    imgs_by_lesson = {}
    for f in glob.glob(os.path.join(KURS, "03_Dars_matnlari/M*.md")):
        for m in re.finditer(r"## (M\d-D\d)\..*?\*\*Rasm:\*\* ([^\n]*)", open(f).read(), re.S):
            for r in re.findall(r"R-\d\d", m.group(2)):
                imgs_by_lesson.setdefault(r, []).append(m.group(1))
    assets = [{
        "asset_id": rid, "file": fn, "title": what, "method": how, "license_status": lic,
        "alt_text": alt, "target_lessons": sorted(imgs_by_lesson.get(rid, [])),
    } for rid, fn, what, how, lic, alt in RASMLAR]
    modules = {}
    for i, (mid, name, secs) in enumerate(MODULES, 1):
        modules[mid] = {"id": mid, "title": name, "order_index": i, "spec_sections": secs,
                        "lessons": [l["id"] for l in lessons if l["module_id"] == mid]}
    return {
        "course": {"id": COURSE_ID, "slug": "geografiya", "title": "Geografiya attestatsiyasi",
                   "description": "Geografiya fani o‘qituvchilari uchun malaka toifa sinoviga tayyorgarlik kursi (spetsifikatsiya: Toshkent, 2026)",
                   "exam_duration_minutes": 90, "is_published": True},
        "sections": {str(k): {"title": v[0], "questions": v[1]} for k, v in SECTIONS.items()},
        "modules": modules, "lessons": lessons, "assets": assets,
        "blueprints": {
            "real_mock": {"questions": 50, "minutes": 90, "sections": {str(k): v[1] for k, v in SECTIONS.items()},
                          "cognitive": {"bilish": 8, "qo‘llash": 35, "mulohaza": 7}},
            "oddiy_mock": {"questions": 22, "minutes": 45,
                           "variants": {"O1": [1, 2], "O2": [3, 4], "O3": [5, 6, 7, 8], "O4": [9, 10]}},
        },
    }


# ---------------- Savollar ----------------
def build_questions():
    bank = json.load(open(os.path.join(KURS, "04_Savollar_banki.json")))
    pub, keys, sql_rows = [], {}, []
    for q in bank:
        sid = q["id"]; uid = qid(sid)
        opts = [{"code": c, "text": t} for c, t in zip(LETTERS, q["options"])]
        image = img_url(q["img"]) if q.get("img") else None
        pub.append({
            "id": uid, "source_id": sid, "pool": q["pool"], "variant": q.get("variant") or "",
            "section": q["section"], "module_id": q["module"], "lesson_id": q["lesson"],
            "question_type": q["type"], "cognitive": q["cog"], "topic": q["topic"], "stem": q["stem"],
            "options": opts, "image": image, "image_id": q.get("img") or None, "quality_status": "Verified",
        })
        ci = LETTERS.index(q["answer"])
        why = {}
        for c, w in (q.get("wrong_expl") or {}).items():
            why[c] = w
        if q["pool"] == "Mashq":
            keys[uid] = {"correct": q["answer"], "explanation": q["explain"], "why_wrong": why}
        else:
            sql_rows.append((uid, q, ci, why))
    return pub, keys, sql_rows


def sql_str(s):
    return "'" + str(s).replace("'", "''") + "'"


def build_sql(rows):
    diff = {"bilish": "easy", "qo‘llash": "medium", "mulohaza": "hard"}
    L = ["-- Geografiya kursi: Real va Oddiy mock savollari server tekshiruvi uchun (avtomatik yaratilgan).",
         "-- Manba: kurs/geografiya (build/export_site.py). Kalitlar faqat question_keys jadvalida (RLS: faqat admin).",
         "BEGIN;",
         "INSERT INTO public.courses (id, title, description) VALUES",
         f"  ({sql_str(COURSE_ID)}, 'Geografiya attestatsiyasi', 'Geografiya fani o‘qituvchilari uchun malaka toifa sinoviga tayyorgarlik')",
         "ON CONFLICT (id) DO NOTHING;", ""]
    for uid, q, ci, why in rows:
        opts = json.dumps([{"text": t} for t in q["options"]], ensure_ascii=False)
        key = json.dumps({"type": "single", "correct_index": ci, "correct_text": q["options"][ci]}, ensure_ascii=False)
        expl = q["explain"]
        if why:
            expl += "\n" + "\n".join(f"{c}) {w}" for c, w in sorted(why.items()))
        L.append("INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)")
        L.append(f"  VALUES ({sql_str(uid)}, {sql_str(COURSE_ID)}, {sql_str('S' + str(q['section']))}, {sql_str(q['module'])}, 'multiple_choice', "
                 f"{sql_str(diff[q['cog']])}, {sql_str(q['cog'])}, {sql_str(expl)}, 'published')")
        L.append("  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';")
        L.append("INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)")
        L.append(f"  VALUES ({sql_str(uid)}, 'uz', {sql_str(q['stem'])}, {sql_str(opts)}::jsonb)")
        L.append("  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;")
        L.append("INSERT INTO public.question_keys (question_id, key)")
        L.append(f"  VALUES ({sql_str(uid)}, {sql_str(key)}::jsonb)")
        L.append("  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();")
    L.append("COMMIT;")
    return "\n".join(L) + "\n"


def main():
    os.makedirs(DATA, exist_ok=True); os.makedirs(IMG, exist_ok=True)
    course = build_course()
    pub, keys, rows = build_questions()
    json.dump(course, open(os.path.join(DATA, "stagingCourseData.json"), "w"), ensure_ascii=False, indent=1)
    json.dump(pub, open(os.path.join(DATA, "sanitizedQuestions.json"), "w"), ensure_ascii=False, indent=1)
    json.dump(keys, open(os.path.join(DATA, "mashqKeys.json"), "w"), ensure_ascii=False, indent=1)
    for p in glob.glob(os.path.join(KURS, "rasmlar", "R-*.png")):
        shutil.copy(p, IMG)
    mig = os.path.join(REPO, "supabase/migrations/20261206120000_geografiya_question_bank.sql")
    open(mig, "w").write(build_sql(rows))
    print(f"darslar {len(course['lessons'])}, savollar {len(pub)} (mashq kalitlari {len(keys)}, server {len(rows)}), rasmlar {len(RASMLAR)}")


if __name__ == "__main__":
    main()
