# -*- coding: utf-8 -*-
"""Structural audit of the Geografiya question bank against the course and the exam spec.

Reads the PRIVATE source bank (answer keys) kurs/geografiya/04_Savollar_banki.json plus the
public course data. Exit code 1 when a hard error is found. Warnings need a human decision.

Usage: python3 -I scripts/geografiya-content/audit.py [--json out.json]
"""
import difflib
import json
import os
import re
import sys
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BANK = os.path.join(ROOT, "kurs/geografiya/04_Savollar_banki.json")
COURSE = os.path.join(ROOT, "src/data/geografiya/stagingCourseData.json")
PUBLIC_Q = os.path.join(ROOT, "src/data/geografiya/sanitizedQuestions.json")
IMG_DIR = os.path.join(ROOT, "public/images/geografiya")

# Spec of the real exam (50 questions): section -> count, cognitive level -> count.
REAL_SECTIONS = {1: 5, 2: 6, 3: 5, 4: 5, 5: 6, 6: 2, 7: 3, 8: 3, 9: 5, 10: 10}
REAL_COG = {"bilish": 8, "qo‘llash": 35, "mulohaza": 7}
ODDIY_SIZE = 22
MASHQ_PER_LESSON = 12
LETTERS = "ABCD"
VAGUE = re.compile(r"^\W*(barcha javoblar( to[‘'’]?g[‘'’]?ri)?|hammasi to[‘'’]?g[‘'’]?ri|yuqoridagilarning (hech biri|barchasi)|hech biri to[‘'’]?g[‘'’]?ri|barchasi to[‘'’]?g[‘'’]?ri)\W*$", re.I)
CYRILLIC = re.compile(r"[Ѐ-ӿ]")
BAD_APOS = re.compile(r"(?<=[oOgG])['`´](?=[a-zA-Z])")  # o'  g'  typed with a plain apostrophe


def norm(s):
    return re.sub(r"\s+", " ", s.lower()).strip()


def is_numeric(q):
    """Options that are mostly numbers/units: their length says nothing about correctness."""
    n = sum(bool(re.search(r"\d", o)) and len(re.sub(r"[\d\s,.\-−+≈°%:/–a-zA-Zʻ‘’']", "", o)) < 4 for o in q["options"])
    return n >= 3


def norm_stem(s):
    return re.sub(r"[\W_]+", " ", s.lower()).strip()


def main():
    bank = json.load(open(BANK, encoding="utf-8"))
    course = json.load(open(COURSE, encoding="utf-8"))
    pub = json.load(open(PUBLIC_Q, encoding="utf-8"))
    lessons = {l["id"]: l for l in course["lessons"]}
    assets = {a["asset_id"]: a for a in course["assets"]}
    errors, warns = [], []

    def err(q, msg):
        errors.append(f"{q['id']}: {msg}")

    def warn(q, msg):
        warns.append(f"{q['id']}: {msg}")

    # ---- per-question structure ----
    for q in bank:
        opts = q["options"]
        if len(opts) != 4:
            err(q, f"{len(opts)} options")
        if len({norm(o) for o in opts}) != len(opts):
            err(q, "duplicate option texts")
        if any(not o.strip() for o in opts):
            err(q, "empty option")
        if q["answer"] not in LETTERS:
            err(q, f"bad answer letter {q['answer']!r}")
        if not q["stem"].strip() or not q["explain"].strip():
            err(q, "empty stem/explanation")
        if any(VAGUE.search(o) for o in opts):
            err(q, "'all/none of the above' option")
        if CYRILLIC.search(q["stem"] + " ".join(opts) + q["explain"]):
            err(q, "cyrillic text")
        if BAD_APOS.search(q["stem"] + " ".join(opts)):
            warn(q, "plain apostrophe in o'/g'")
        wrong = set(q.get("wrong_expl") or {})
        expect = set(LETTERS) - {q["answer"]}
        if wrong != expect:
            err(q, f"wrong_expl letters {sorted(wrong)} != {sorted(expect)}")
        if q["lesson"] not in lessons:
            err(q, f"unknown lesson {q['lesson']}")
        elif q["module"] != q["lesson"][:2]:
            err(q, f"module {q['module']} != lesson {q['lesson']}")
        if q.get("img"):
            a = assets.get(q["img"])
            if not a or not os.path.exists(os.path.join(IMG_DIR, a["file"])):
                err(q, f"image {q['img']} missing")
        if q["pool"] == "Mashq" and q["lesson"] in lessons:
            if q["module"] != q["lesson"][:2]:
                err(q, "mashq module mismatch")

    # ---- pool shapes ----
    pools = defaultdict(list)
    for q in bank:
        pools[(q["pool"], q.get("variant") or "")].append(q)
    for v in "ABC":
        qs = pools.get(("Real mock", v), [])
        if len(qs) != 50:
            errors.append(f"Real mock {v}: {len(qs)} questions, need 50")
            continue
        sec = Counter(q["section"] for q in qs)
        if dict(sec) != REAL_SECTIONS:
            errors.append(f"Real mock {v}: section quotas {dict(sorted(sec.items()))} != spec {REAL_SECTIONS}")
        cog = Counter(q["cog"] for q in qs)
        if dict(cog) != REAL_COG:
            errors.append(f"Real mock {v}: cognitive {dict(cog)} != spec {REAL_COG}")
    for v in ("O1", "O2", "O3", "O4"):
        n = len(pools.get(("Oddiy mock", v), []))
        if n != ODDIY_SIZE:
            errors.append(f"Oddiy mock {v}: {n} questions, need {ODDIY_SIZE}")
    per_lesson = Counter(q["lesson"] for q in bank if q["pool"] == "Mashq")
    for lid in lessons:
        if per_lesson.get(lid, 0) != MASHQ_PER_LESSON:
            errors.append(f"Mashq {lid}: {per_lesson.get(lid, 0)} questions, need {MASHQ_PER_LESSON}")

    # ---- keys position / length bias ----
    for key, qs in sorted(pools.items()):
        pos = Counter(q["answer"] for q in qs)
        top = max(pos.values()) / len(qs)
        if len(qs) >= 20 and top > 0.40:
            warns.append(f"{key}: answer position skewed {dict(pos)}")
    for name, qs in (("Real mock", [q for q in bank if q["pool"] == "Real mock"]),
                     ("Oddiy mock", [q for q in bank if q["pool"] == "Oddiy mock"]),
                     ("Mashq", [q for q in bank if q["pool"] == "Mashq"])):
        # developed options only: a one-word answer (an ocean, a region) is naturally short
        txt = [q for q in qs if not is_numeric(q) and len(q["options"][LETTERS.index(q["answer"])]) >= 30]
        rows = [(len(q["options"][LETTERS.index(q["answer"])]),
                 [len(o) for i, o in enumerate(q["options"]) if i != LETTERS.index(q["answer"])]) for q in txt]
        longest = sum(1 for c, d in rows if c > max(d))
        share = longest / max(1, len(txt))
        heavy = sum(1 for c, d in rows if c / (sum(d) / len(d)) >= 1.3)
        # chance is 25%; a test-wise student must not gain more than ~15 points over it
        if share > 0.40:
            errors.append(f"{name}: the correct option is the unique longest in {share:.0%} of developed-option questions "
                          f"({heavy} are >=1.3x the distractors); 'pick the longest' beats chance (25%)")
    for v in "ABC":
        qs = pools.get(("Real mock", v), [])
        hit = sum(1 for q in qs if len(q["options"][LETTERS.index(q["answer"])]) == max(len(o) for o in q["options"]))
        if qs and hit * 2 >= 60:
            errors.append(f"Real mock {v}: always picking the longest option scores {hit * 2}/100")

    # ---- duplicates across the whole bank ----
    seen = {}
    for q in bank:
        k = norm_stem(q["stem"])
        if k in seen:
            a = seen[k]
            same = a["options"][LETTERS.index(a["answer"])] == q["options"][LETTERS.index(q["answer"])]
            (errors if not same else warns).append(f"{q['id']}: same stem as {a['id']} (answers {'agree' if same else 'DIFFER'})")
        else:
            seen[k] = q
    stems = [(q["id"], norm_stem(q["stem"])) for q in bank]
    near = []
    for i in range(len(stems)):
        for j in range(i + 1, len(stems)):
            a, b = stems[i], stems[j]
            if abs(len(a[1]) - len(b[1])) < 25 and difflib.SequenceMatcher(None, a[1], b[1]).quick_ratio() > 0.92:
                if difflib.SequenceMatcher(None, a[1], b[1]).ratio() > 0.92:
                    near.append((a[0], b[0]))
    for a, b in near:
        warns.append(f"near-duplicate stems {a} ~ {b}")

    # ---- the public file must match the private bank (no key leak, same options) ----
    pubmap = {p["source_id"]: p for p in pub}
    if len(pubmap) != len(bank):
        errors.append(f"sanitizedQuestions has {len(pubmap)} items, bank has {len(bank)}")
    for q in bank:
        p = pubmap.get(q["id"])
        if not p:
            continue
        if [o["text"] for o in p["options"]] != q["options"] or p["stem"] != q["stem"]:
            err(q, "public question differs from the bank")
        if any(k in p for k in ("answer", "correct", "explain", "wrong_expl")):
            err(q, "public question carries answer data")

    # ---- the question must be answerable from its lesson: key terms of the right option ----
    low = []
    for q in bank:
        if q["pool"] != "Mashq":
            continue
        text = norm_stem(lessons[q["lesson"]]["content"])
        right = norm_stem(q["options"][LETTERS.index(q["answer"])])
        toks = [t for t in right.split() if len(t) >= 5]
        if toks and not any(t[:5] in text for t in toks):
            low.append(q["id"])
    if low:
        warns.append(f"{len(low)} mashq right-answers share no word stem with their lesson text: {', '.join(low[:12])}{'…' if len(low) > 12 else ''}")

    print(f"questions: {len(bank)}  pools: " + ", ".join(f"{k[0]} {k[1]}:{len(v)}".replace(' :', ':') for k, v in sorted(pools.items())))
    print(f"ERRORS: {len(errors)}")
    for e in errors:
        print("  E", e)
    print(f"WARNINGS: {len(warns)}")
    for w in warns:
        print("  W", w)
    if len(sys.argv) > 2 and sys.argv[1] == "--json":
        json.dump({"errors": errors, "warnings": warns}, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
