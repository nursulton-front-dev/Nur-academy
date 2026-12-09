"""Builds the Geografiya pilot lesson (package C, M6-D5) for local preview.

One source of truth -> three outputs, so keys never reach the browser bundle:
  scripts/geografiya-pilot/m6d5.source.json   full items incl. keys, explanations, C originals
  src/data/geografiya/pilot/m6d5.json         public lesson: text, figure data, stems/options, NO keys
  scripts/geografiya-pilot/m6d5.local-seed.sql  LOCAL Supabase only: published questions + question_keys

Usage:
  python3 -I scripts/geografiya-pilot/build_pilot.py <path-to-unpacked geografiya-kurs> [--check]
  --check  rebuilds in memory and fails if the committed outputs differ (no writes).
"""
import csv
import hashlib
import json
import re
import sys
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = ROOT / "scripts" / "geografiya-pilot"
LESSON_ID = "M6-D5"
COURSE_ID = "0c7e57a7-0000-4000-8000-000000000003"
ID_NAMESPACE = uuid.uuid5(uuid.NAMESPACE_URL, "https://nur-academy.uz/geografiya/package-c")
CODES = ["A", "B", "C", "D"]
VERIFIER_EMAIL = "pilot-key-check@test.local"
PACKAGE_SHA256 = "9fa6f2659b37bc72b19c63d2bb6e27b6f42f761e2aa44ccbfa3b390c0b7796f2"

OUT_SOURCE = HERE / "m6d5.source.json"
OUT_PUBLIC = ROOT / "src" / "data" / "geografiya" / "pilot" / "m6d5.json"
OUT_SQL = HERE / "m6d5.local-seed.sql"


def question_uuid(source_id):
    return str(uuid.uuid5(ID_NAMESPACE, source_id))


def parse_options(text):
    opts = []
    for line in text.split("\n"):
        m = re.match(r"^([A-D])\.\s*(.+)$", line.strip())
        if not m:
            raise ValueError(f"bad option line: {line!r}")
        opts.append({"code": m.group(1), "text": m.group(2).strip()})
    if [o["code"] for o in opts] != CODES:
        raise ValueError(f"options must be A-D, got {[o['code'] for o in opts]}")
    return opts


def parse_wrong(text, key):
    out = {}
    for line in text.split("\n"):
        m = re.match(r"^([A-D]):\s*(.+)$", line.strip())
        if m:
            out[m.group(1)] = m.group(2).strip()
    expected = sorted(set(CODES) - {key})
    if sorted(out) != expected:
        raise ValueError(f"wrong-answer notes must cover {expected}, got {sorted(out)}")
    return out


def lesson_markdown(pkg):
    text = (pkg / "Dars_matnlari" / "M6.md").read_text(encoding="utf-8")
    start = text.index(f"## {LESSON_ID}")
    body = text[start:].split("\n", 1)[1]
    nxt = re.search(r"^## M\d-D\d", body, flags=re.M)
    body = body[: nxt.start()] if nxt else body
    # The spec/time/figure line is shown by the lesson header and figure block.
    body = re.sub(r"^Spetsifikatsiya:.*\n", "", body.strip() + "\n", count=1, flags=re.M)
    return body.strip() + "\n"


def climate_table(pkg):
    rows = list(csv.DictReader(open(pkg / "Rasmlar" / "Toshkent_iqlim_jadvali.csv", encoding="utf-8")))
    src = json.load(open(pkg / "Manbalar" / "NASA_POWER_Toshkent_1991_2020.json", encoding="utf-8"))
    months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
    table = []
    for i, r in enumerate(rows):
        t, rate = float(r["T2M_C"]), float(r["Yogin_mm_kun"])
        # The CSV must be the API response, unchanged.
        assert t == src["properties"]["parameter"]["T2M"][months[i]], months[i]
        assert rate == src["properties"]["parameter"]["PRECTOTCORR"][months[i]], months[i]
        table.append({
            "month": i + 1,
            "temperature_c": t,
            "precip_mm_per_day": rate,
            "days": round(float(r["Ortacha_oy_kunlari"]), 4),
            "precip_mm": round(float(r["Taxminiy_oy_yogini_mm"]), 2),
        })
    seasons = [("Qish", [12, 1, 2]), ("Bahor", [3, 4, 5]), ("Yoz", [6, 7, 8]), ("Kuz", [9, 10, 11])]
    by_month = {r["month"]: r for r in table}
    seasonal = [{"season": name, "months": ms,
                 "precip_mm": round(sum(by_month[m]["precip_mm"] for m in ms), 2)} for name, ms in seasons]
    return table, seasonal, src


def build_items(pkg, overrides):
    bank = json.load(open(pkg / "Savollar_banki.json", encoding="utf-8"))
    rows = [q for q in bank if q["Dars ID"] == LESSON_ID and q["Pul"] == "Mashq"]
    if len(rows) != 15:
        raise ValueError(f"expected 15 Mashq items for {LESSON_ID}, got {len(rows)}")
    items = []
    for q in rows:
        ov = overrides["items"].get(q["ID"], {})
        merged = {**q, **{k: v for k, v in ov.items() if k != "reason"}}
        key = merged["To‘g‘ri javob"]
        items.append({
            "uuid": question_uuid(q["ID"]),
            "source_id": q["ID"],
            "type": merged["Turi"],
            "cognitive": merged["Kognitiv daraja"],
            "set": merged["To‘plam"],
            "figure": merged["Rasm ID"] or None,
            "stem": merged["Savol"],
            "options": parse_options(merged["Variantlar"]),
            "key": key,
            "key_index": CODES.index(key),
            "rationale": merged["Izoh"],
            "wrong": parse_wrong(merged["Xato javoblar izohi"], key),
            "source": merged["Manba"],
            "changed_in_pilot": sorted(k for k in ov if k != "reason"),
            "change_reason": ov.get("reason"),
            "original": None if not ov else {
                "stem": q["Savol"], "options": q["Variantlar"], "key": q["To‘g‘ri javob"],
                "rationale": q["Izoh"], "wrong": q["Xato javoblar izohi"], "figure": q["Rasm ID"] or None,
            },
        })
    return items


def explanation_text(item):
    """Stored server-side; returned by check-answer only after grading."""
    lines = [item["rationale"]] + [f"{c}: {item['wrong'][c]}" for c in CODES if c != item["key"]]
    return "\n".join(lines)


def sql_literal(value):
    return "'" + str(value).replace("'", "''") + "'"


def build_sql(items):
    out = [
        "-- LOCAL Supabase only. Generated by scripts/geografiya-pilot/build_pilot.py — do not edit by hand.",
        "-- Pilot lesson M6-D5 from package C; never apply to the cloud project.",
        "-- 'published' requires verified_by: here it is the LOCAL account pilot-key-check@test.local, which records",
        "-- only the technical key recomputation (verify_keys.py). It is NOT a subject-expert review.",
        "BEGIN;",
        "DO $$ BEGIN",
        f"  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT id FROM auth.users WHERE email = '{VERIFIER_EMAIL}')) THEN",
        f"    RAISE EXCEPTION 'create the local account {VERIFIER_EMAIL} first (see README)';",
        "  END IF;",
        "END $$;",
        "-- Course row exists only so attempts can reference it; stays unpublished (catalog keeps 'Tayyorlanmoqda').",
        f"INSERT INTO public.courses (id, slug, title, description, price, is_published, order_index, exam_duration_minutes)",
        f"VALUES ('{COURSE_ID}', 'geografiya', 'Geografiya attestatsiyasi', "
        "'Geografiya fani o‘qituvchilari uchun attestatsiyaga tayyorgarlik kursi', 0, false, 3, 90)",
        "ON CONFLICT (id) DO UPDATE SET slug = EXCLUDED.slug, is_published = false;",
    ]
    for it in items:
        qid = it["uuid"]
        opts = json.dumps([o["text"] for o in it["options"]], ensure_ascii=False)
        key = json.dumps({"type": "single", "correct_index": it["key_index"],
                          "correct_text": it["options"][it["key_index"]]["text"]}, ensure_ascii=False)
        out += [
            f"-- {it['source_id']}",
            "INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, status, is_legacy, explanation_uz, verified_by, verified_at)",
            f"VALUES ('{qid}', '{COURSE_ID}', 'S8', 'M6', 'multiple_choice', 'medium', {sql_literal(it['cognitive'])}, 'published', false, {sql_literal(explanation_text(it))},",
            f"  (SELECT id FROM auth.users WHERE email = '{VERIFIER_EMAIL}'), now())",
            "ON CONFLICT (id) DO UPDATE SET course_id = EXCLUDED.course_id, status = 'published', explanation_uz = EXCLUDED.explanation_uz,",
            "  cognitive_level = EXCLUDED.cognitive_level, verified_by = EXCLUDED.verified_by, verified_at = EXCLUDED.verified_at;",
            "INSERT INTO public.question_bank_translations (question_id, locale, question_text, options, explanation)",
            f"VALUES ('{qid}', 'uz', {sql_literal(it['stem'])}, {sql_literal(opts)}::jsonb, NULL)",
            "ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;",
            "INSERT INTO public.question_keys (question_id, key)",
            f"VALUES ('{qid}', {sql_literal(key)}::jsonb)",
            "ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();",
        ]
    out.append("COMMIT;")
    return "\n".join(out) + "\n"


def build(pkg):
    overrides = json.load(open(HERE / "overrides.json", encoding="utf-8"))
    table, seasonal, src = climate_table(pkg)
    items = build_items(pkg, overrides)
    figures = [
        {"id": "R-M6-01", "kind": "climograph", "src": "/images/geografiya/pilot/R-M6-01.png",
         "title": "Toshkent yaqinidagi katak: iqlim, 1991–2020",
         "alt": "Klimatogramma: ustunlar — oylik yog‘in, mm (chap o‘q); chiziq — oylik o‘rtacha harorat, °C (o‘ng o‘q); gorizontal o‘q — oylar 1–12.",
         "note": "Stansiya o‘lchovi emas. Yog‘in: mm/kun × o‘rtacha oy kunlari; boshlang‘ich ma’lumotlar yaxlitlangan."},
        {"id": "R-M6-02", "kind": "seasonal", "src": "/images/geografiya/pilot/R-M6-02.png",
         "title": "Mavsumiy yog‘in — Toshkent yaqinidagi katak, 1991–2020",
         "alt": "Ustunli diagramma: qish, bahor, yoz va kuz yog‘ini, mm.",
         "note": "Qish: XII–II. Oylik hosila qiymatlar yig‘indisi; stansiya emas."},
    ]
    source_ref = {
        "name": "NASA POWER Climatology API v2.10.1, MERRA-2, 1991–2020",
        "point": {"lat": src["geometry"]["coordinates"][1], "lon": src["geometry"]["coordinates"][0]},
        "url": "https://power.larc.nasa.gov/docs/services/api/temporal/climatology/",
        "annual_mean_temperature_c": src["properties"]["parameter"]["T2M"]["ANN"],
    }
    public = {
        "lessonId": LESSON_ID,
        "pilot": True,
        "package": {"name": "geografiya-kurs-full-draft-2026-11-18.zip", "sha256": PACKAGE_SHA256},
        "moduleId": "M6",
        "moduleTitle": "Geografik masalalar va grafik materiallar",
        "title": "Klimatogramma, jadval va diagramma",
        "specSection": 8,
        "specPoint": "1-jadval 8.1",
        "duration": "25",
        "content": lesson_markdown(pkg),
        "figures": figures,
        "climate": table,
        "seasonal": seasonal,
        "dataSource": source_ref,
        "passPercent": 70,
        "examIdText": f"lesson:{LESSON_ID}",
        "questions": [{"id": it["uuid"], "source_id": it["source_id"], "type": it["type"],
                       "cognitive": it["cognitive"], "figure": it["figure"], "stem": it["stem"],
                       "options": it["options"]} for it in items],
    }
    source = {"lesson": LESSON_ID, "package_sha256": PACKAGE_SHA256, "climate": table, "seasonal": seasonal,
              "dataSource": source_ref, "items": items}
    return {
        OUT_SOURCE: json.dumps(source, ensure_ascii=False, indent=1) + "\n",
        OUT_PUBLIC: json.dumps(public, ensure_ascii=False, indent=1) + "\n",
        OUT_SQL: build_sql(items),
    }


def main():
    pkg = Path(sys.argv[1])
    outputs = build(pkg)
    if "--check" in sys.argv:
        stale = [str(p.relative_to(ROOT)) for p, text in outputs.items()
                 if not p.exists() or p.read_text(encoding="utf-8") != text]
        if stale:
            sys.exit(f"stale outputs: {stale}")
        print("pilot outputs up to date")
        return
    for path, text in outputs.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
        print(f"wrote {path.relative_to(ROOT)}  sha256={hashlib.sha256(text.encode()).hexdigest()[:12]}")


if __name__ == "__main__":
    main()
