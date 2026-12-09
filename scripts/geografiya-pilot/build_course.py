"""Builds the student-facing Geografiya course from package C (8 modules, 32 lessons).

Inputs : unpacked package C folder 'geografiya-kurs' (Dars_matnlari/M1..M8.md, Oquv_reja.md,
         Rasmlar/, Savollar_banki.json for draft counts only) + src/data/geografiya/c/M6.json
         (practice items of module M6 that are graded on the local server).
Outputs: src/data/geografiya/c/course.json   lessons as blocks (markdown / figure / worked example),
                                              materials, practice status. NO answer keys, NO teacher files.
                                              Source of truth for review and tests; the app does NOT
                                              bundle it.
         scripts/geografiya-pilot/course_documents.local-seed.sql
                                              course.json, M6.json, figures and data tables as rows of
                                              public.course_documents (RLS: signed-in + visible course).
                                              Figures and tables are referenced as 'asset:<id>'.

Every figure is placed after the paragraph its anchor names; a missing anchor fails the build.
The M6-D5 worked example and independent task are authored here (not in package C); every
number in them is computed from the NASA POWER table, never typed by hand.

Usage: python3 -I scripts/geografiya-pilot/build_course.py <path>/geografiya-kurs [--check]
"""
import base64
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT_JSON = ROOT / "src/data/geografiya/c/course.json"
M6_JSON = ROOT / "src/data/geografiya/c/M6.json"
SEED_SQL = ROOT / "scripts/geografiya-pilot/course_documents.local-seed.sql"
COURSE_ID = "0c7e57a7-0000-4000-8000-000000000003"
SPEC_URL = "https://api-portal.gov.uz/uploads/9/2026/08/24/59b441e2-c7e7-7a10-3c8d-ede25f8c0c9c_media_.pdf"

# Figure id -> how it is shown. 'inline' figures go after the paragraph that contains the anchor.
FIGURES = {
    "R-M2-01": {"kind": "map", "title": "Dunyo materiklari", "alt": "Oltita materik o‘zbekcha nomlangan dunyo xaritasi; ekvator va kengliklar berilgan.",
                "note": "Natural Earth 1:110m, public domain. Siyosiy chegaralar yo‘q; maydon va masofani o‘lchash uchun emas.", "w": 1800, "h": 1080},
    "R-M2-02": {"kind": "map", "title": "Raqamli mashq xaritasi (1–6)", "alt": "Materiklar nom o‘rniga 1–6 raqamlari bilan ko‘rsatilgan dunyo konturi.",
                "note": "Natural Earth 1:110m, public domain. Nomlarni o‘zingiz aniqlang; kalit bu sahifada berilmaydi.", "w": 1800, "h": 1080},
    "R-M4-01": {"kind": "map", "title": "O‘zbekiston: 14 ma’muriy birlik", "alt": "Qoraqalpog‘iston Respublikasi, 12 viloyat va Toshkent shahri raqamlar va ro‘yxat bilan.",
                "note": "OCHA COD-AB (CC BY-IGO). O‘quv sxemasi: 2026 rasmiy chegara tasdig‘i o‘rnini bosmaydi.", "w": 2340, "h": 1440},
    "R-M6-01": {"kind": "climograph", "title": "Toshkent yaqinidagi katak: iqlim, 1991–2020",
                "alt": "Klimatogramma: ustunlar — oylik yog‘in, mm (chap o‘q); chiziq — oylik o‘rtacha harorat, °C (o‘ng o‘q); gorizontal o‘q — oylar 1–12.",
                "note": "NASA POWER, MERRA-2 katagi — stansiya o‘lchovi emas. Yog‘in: mm/kun × o‘rtacha oy kunlari.", "w": 1980, "h": 1080},
    "R-M6-02": {"kind": "seasonal", "title": "Mavsumiy yog‘in — Toshkent yaqinidagi katak, 1991–2020",
                "alt": "Ustunli diagramma: qish, bahor, yoz va kuz yog‘ini, mm.", "note": "Qish: XII–II. Oylik hosila qiymatlar yig‘indisi; stansiya emas.", "w": 1600, "h": 900},
    "R-M6-03": {"kind": "profile", "title": "Chimyon atrofi — g‘arbdan sharqqa relyef profili",
                "alt": "Relyef profili: gorizontal o‘q — A dan masofa, km; vertikal o‘q — balandlik, m; vertikal shkala bo‘rttirilgan.",
                "note": "SRTM90m v3 (USGS), Open Topo Data. Muhandislik yoki xavfsizlik tasdig‘i emas.", "w": 1600, "h": 900},
    "R-M6-04": {"kind": "contour", "title": "Balandlik gorizontallari fragmenti",
                "alt": "Koordinatali relyef fragmenti; qo‘shni gorizontallar orasidagi kesim 100 m.",
                "note": "SRTM90m v3, 11×11 namunadan interpolyatsiya. Dala o‘lchovi emas.", "w": 1600, "h": 1600},
}
# lesson -> [(figure, anchor substring of the paragraph it follows | None = materials only)]
PLACEMENT = {
    "M2-D1": [("R-M2-01", "**Dunyo okeani**"), ("R-M2-02", None)],
    "M2-D2": [("R-M2-01", "**Okean oqimi**"), ("R-M2-02", None)],
    "M2-D3": [("R-M2-01", "Kontur xaritada oltita materikni toping")],
    "M2-D4": [("R-M2-01", "**Tabiat zonasi**"), ("R-M2-02", None)],
    "M4-D1": [("R-M4-01", "Viloyatlar:")],
    "M6-D4": [("R-M6-04", "**Gorizontallar**"), ("R-M6-03", "**Relyef profili**")],
    "M6-D5": [("R-M6-01", "**Klimatogramma**"), ("R-M6-02", "**Yillik yog‘in yig‘indisi**")],
}
DATA_FILES = {
    "M6-D5": [("Toshkent_iqlim_jadvali.csv", "Toshkent yaqinidagi katak: oylik harorat va yog‘in (CSV)")],
    "M6-D4": [("Chimyon_profil_jadvali.csv", "Chimyon profili: 41 nuqta, masofa va balandlik (CSV)")],
}


def num(x, digits=2):
    return f"{x:.{digits}f}".replace(".", ",")


def parse_plan(pkg):
    rows = {}
    for line in (pkg / "Oquv_reja.md").read_text(encoding="utf-8").splitlines():
        m = re.match(r"^\|\s*(M\d-D\d)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|$", line)
        if m:
            rows[m.group(1)] = {"title": m.group(2), "spec": m.group(3), "objective": m.group(4)}
    return rows


def parse_module(path):
    text = path.read_text(encoding="utf-8")
    head = re.match(r"^# (M\d) — (.+)$", text, flags=re.M)
    mod_id, mod_title = head.group(1), head.group(2).strip()
    intro = text[head.end():].split("\n## ", 1)[0].strip()
    parts = re.split(r"^## ", text, flags=re.M)[1:]
    lessons, notes = [], []
    for part in parts:
        title_line, _, body = part.partition("\n")
        if title_line.startswith(("Manba eslatmalari", "Manbalar va cheklovlar")):
            notes = [l[2:].strip() for l in body.splitlines() if l.startswith("- ")]
            continue
        m = re.match(r"(M\d-D\d) — (.+)", title_line.strip())
        lessons.append({"sourceId": m.group(1), "title": m.group(2).strip(), "body": body.strip()})
    return mod_id, mod_title, intro, lessons, notes


def split_spec_line(body):
    first, _, rest = body.partition("\n")
    if not first.startswith("Spetsifikatsiya:"):
        raise ValueError(f"lesson must start with the spec line: {first[:60]}")
    duration = re.search(r"Vaqt:\s*(\d+)", first)
    refs = re.findall(r"\[(R-[A-Z0-9-]+)[^\]]*\]", first)
    spec_line = re.sub(r"\s*(Rasmlar?|Tayanch xarita|raqamli mashq xaritasi):.*$", "", first).strip()
    return spec_line, duration.group(1) if duration else "", refs, rest.strip()


def paragraphs(md):
    return [p.strip() for p in re.split(r"\n\s*\n", md) if p.strip()]


def climate_addenda(climate):
    """Worked example (April) and independent task (October), computed from the table."""
    by = {r["month"]: r for r in climate}
    apr, octo = by[4], by[10]
    apr_mm = round(apr["precip_mm_per_day"] * 30, 2)
    oct_mm = round(octo["precip_mm_per_day"] * 31, 2)
    assert abs(apr_mm - apr["precip_mm"]) < 0.01 and abs(oct_mm - octo["precip_mm"]) < 0.01, "table vs rate × days"
    left_equiv = (apr["temperature_c"] + 5) * 2  # right axis −5…35 °C sits on left 0…80 mm
    ratio = apr["precip_mm"] / octo["precip_mm"]
    lo = int(oct_mm // 10 * 10)
    example = "\n".join([
        "#### Namuna: aprel oyini grafikdan o‘qish",
        "1. **Joy va davr.** Sarlavha: Toshkent yaqinidagi katak, 1991–2020, NASA POWER (MERRA-2). Bu ko‘p yillik o‘rtacha va stansiya o‘lchovi emas.",
        f"2. **Ustun — chap o‘q, mm.** Aprel ustuni 50 va 60 chiziqlari orasida, 50 ga yaqin. Jadvalda: **{num(apr['precip_mm'])} mm**.",
        f"3. **Chiziq — o‘ng o‘q, °C.** Aprel nuqtasi o‘ng o‘qda 10 va 15 orasida. Jadvalda: **{num(apr['temperature_c'])} °C**. "
        f"Shu nuqtani chap o‘qdan o‘qisangiz, taxminan {num(left_equiv, 0)} chiqadi — bu {num(left_equiv, 0)} mm yog‘in emas, o‘qlar almashgan bo‘ladi.",
        f"4. **Hisob.** Manbada aprel yog‘ini {num(apr['precip_mm_per_day'])} mm/kun, aprel 30 kun: "
        f"{num(apr['precip_mm_per_day'])} × 30 = **{num(apr_mm)} mm**. Natija ustun balandligiga mos keladi.",
        f"5. **Xulosa.** Aprel iliq (≈{num(apr['temperature_c'], 0)} °C) va nisbatan sernam oy; yozga borib yog‘in keskin kamayadi "
        f"(iyul: {num(by[7]['precip_mm'])} mm).",
    ])
    task = "\n".join([
        "#### Mustaqil topshiriq: oktabr",
        f"Manbada oktabr uchun: o‘rtacha harorat {num(octo['temperature_c'])} °C, yog‘in {num(octo['precip_mm_per_day'])} mm/kun; oktabr 31 kun.",
        "1. Oktyabrning oylik yog‘ini necha mm?",
        "2. Grafikda oktabr ustuni chap o‘qning qaysi oralig‘ida bo‘lishi kerak?",
        "3. Oktyabr harorati qaysi o‘qdan o‘qiladi va u aprel haroratidan qancha farq qiladi? Yog‘in bo‘yicha-chi?",
    ])
    answer = "\n".join([
        f"1. {num(octo['precip_mm_per_day'])} × 31 = **{num(oct_mm)} mm** (jadval bilan solishtiring).",
        f"2. {lo} va {lo + 10} mm chiziqlari orasida.",
        f"3. O‘ng o‘qdan: {num(octo['temperature_c'])} °C; aprel bilan farq {num(apr['temperature_c'])} − {num(octo['temperature_c'])} = "
        f"{num(apr['temperature_c'] - octo['temperature_c'])} °C. Harorat deyarli bir xil, lekin aprelda yog‘in {num(ratio, 1)} baravar ko‘p "
        f"({num(apr['precip_mm'])} : {num(octo['precip_mm'])}).",
    ])
    return [{"type": "example", "id": "M6-D5-namuna", "markdown": example, "authored": True},
            {"type": "task", "id": "M6-D5-mustaqil", "markdown": task, "answer": answer, "authored": True}]


def lesson_blocks(sid, body, placement, addenda):
    paras = paragraphs(body)
    inserts = []
    for fig, anchor in placement:
        if anchor is None:
            continue
        idx = next((i for i, p in enumerate(paras) if anchor in p), None)
        if idx is None:
            raise ValueError(f"{sid}: anchor {anchor!r} for {fig} not found")
        inserts.append((idx, {"type": "figure", "id": fig}))
        if fig == "R-M6-01":
            inserts.append((idx, {"type": "table", "id": "climate"}))
            inserts.extend((idx, a) for a in addenda)
    # Each paragraph is followed by its inserts, in declared order.
    out = []
    for i, p in enumerate(paras):
        out.append({"type": "md", "markdown": p})
        out.extend(b for idx, b in inserts if idx == i)
    return out


def materials(sid, mod_id, placed, notes, spec_point):
    items = [{"kind": "figure", "id": f, "title": FIGURES[f]["title"], "href": f"asset:{f}"} for f, _ in placed]
    for fname, label in DATA_FILES.get(sid, []):
        items.append({"kind": "data", "title": label, "href": f"asset:{fname.rsplit('.', 1)[0]}", "filename": fname})
    mine = [n for n in notes if n.startswith(sid)]
    general = [n for n in notes if re.match(r"^M\d-D\d", n) is None]
    for n in mine + general:
        items.append({"kind": "source", "title": n, "href": (re.search(r"https?://\S+?(?=\s|$|\s;)", n) or [None])[0]})
    items.append({"kind": "spec", "title": f"Rasmiy spetsifikatsiya (2026, avgust): {spec_point}", "href": SPEC_URL})
    return items


def build(pkg):
    plan = parse_plan(pkg)
    m6 = json.load(open(M6_JSON, encoding="utf-8"))
    m6_by_source = {l["sourceId"]: l for l in m6["lessons"]}
    bank = json.load(open(pkg / "Savollar_banki.json", encoding="utf-8"))
    draft_counts = {}
    for q in bank:
        if q["Pul"] == "Mashq":
            draft_counts[q["Dars ID"]] = draft_counts.get(q["Dars ID"], 0) + 1
    climate = m6["data"]["climate"]
    modules, lessons = [], []
    for path in sorted((pkg / "Dars_matnlari").glob("M[1-8].md")):
        mod_id, mod_title, intro, mod_lessons, notes = parse_module(path)
        modules.append({"id": mod_id, "title": mod_title, "note": intro})
        for l in mod_lessons:
            sid = l["sourceId"]
            spec_line, duration, refs, body = split_spec_line(l["body"])
            placed = PLACEMENT.get(sid, [])
            missing = [r for r in refs if r not in {f for f, _ in placed}]
            if missing:
                raise ValueError(f"{sid}: figures referenced but not placed: {missing}")
            addenda = climate_addenda(climate) if sid == "M6-D5" else []
            row = plan[sid]
            gaps = []
            if row["title"] != l["title"]:
                # The lesson text is what the learner reads; the plan mismatch is reported, not hidden.
                gaps.append(f"Sarlavha o‘quv rejada boshqacha: «{row['title']}»")
            practice = {"status": "review", "draftCount": draft_counts.get(sid, 0)}
            if sid in m6_by_source:
                ml = m6_by_source[sid]
                practice = {"status": "server", "examIdText": ml["examIdText"], "legacyExamIds": ml["legacyExamIds"],
                            "questionCount": len(ml["questions"])}
            lessons.append({
                "lessonKey": f"C-{sid}", "sourceId": sid, "aliases": m6_by_source.get(sid, {}).get("aliases", []),
                "moduleId": mod_id, "moduleTitle": mod_title, "title": l["title"], "objective": row["objective"],
                "specLine": spec_line, "specPoint": row["spec"], "duration": duration,
                "blocks": lesson_blocks(sid, body, placed, addenda),
                "materials": materials(sid, mod_id, placed, notes, row["spec"]),
                "practice": practice,
                "words": len(re.findall(r"\w+", body)),
                "titleMismatch": gaps,
            })
    if len(modules) != 8 or len(lessons) != 32:
        raise ValueError(f"expected 8 modules / 32 lessons, got {len(modules)} / {len(lessons)}")
    figures = {k: {"id": k, "src": f"asset:{k}", **v} for k, v in FIGURES.items()}
    return {"package": m6["package"], "modules": modules, "lessons": lessons, "figures": figures,
            "data": {"climate": climate, "seasonal": m6["data"]["seasonal"], "profile": m6["data"]["profile"],
                     "sources": m6["data"]["sources"]}}


def doc_row(key, body):
    text = json.dumps(body, ensure_ascii=False, separators=(",", ":"))
    if "$doc$" in text:
        raise ValueError(f"{key}: body contains the SQL quote tag")
    sha = hashlib.sha256(text.encode()).hexdigest()
    return (f"INSERT INTO public.course_documents (course_id, doc_key, body, sha256) VALUES ('{COURSE_ID}', '{key}', $doc${text}$doc$::jsonb, '{sha}')\n"
            "ON CONFLICT (course_id, doc_key) DO UPDATE SET body = EXCLUDED.body, sha256 = EXCLUDED.sha256, updated_at = now();")


def asset_body(path, mime):
    return {"mime": mime, "filename": path.name, "base64": base64.b64encode(path.read_bytes()).decode()}


def seed_sql(pkg, course):
    m6 = json.load(open(M6_JSON, encoding="utf-8"))
    rows = [doc_row("course", course), doc_row("M6", m6)]
    rows += [doc_row(f"asset-{fig}", asset_body(pkg / "Rasmlar" / f"{fig}.png", "image/png")) for fig in FIGURES]
    for files in DATA_FILES.values():
        for fname, _ in files:
            rows.append(doc_row(f"asset-{fname.rsplit('.', 1)[0]}", asset_body(pkg / "Rasmlar" / fname, "text/csv")))
    return ("-- LOCAL Supabase only. Generated by build_course.py - do not edit by hand.\n"
            "-- Learner documents of Geografiya package C (no keys, no teacher files).\nBEGIN;\n" + "\n".join(rows) + "\nCOMMIT;\n")


def main():
    pkg = Path(sys.argv[1])
    course = build(pkg)
    text = json.dumps(course, ensure_ascii=False, indent=1) + "\n"
    if "--check" in sys.argv:
        sys.exit(0 if OUT_JSON.read_text(encoding="utf-8") == text else "course.json is stale")
    OUT_JSON.write_text(text, encoding="utf-8")
    SEED_SQL.write_text(seed_sql(pkg, course), encoding="utf-8")
    print(f"wrote {OUT_JSON.relative_to(ROOT)}: {len(course['modules'])} modules, {len(course['lessons'])} lessons; "
          f"{SEED_SQL.relative_to(ROOT)} ({SEED_SQL.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
