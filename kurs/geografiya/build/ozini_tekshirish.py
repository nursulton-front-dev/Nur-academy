# -*- coding: utf-8 -*-
"""O‘z-o‘zini tekshirish: hisobli javoblarni kod bilan qayta hisoblash, Real mock spetsifikatsiyasi,
pullar kesishmasi, ID bog‘lanishlari, rasm havolalari, dars hajmi."""
import json, os, re, glob, sys
sys.path.insert(0, os.path.dirname(__file__))
from reja import LESSONS
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = {q["id"]: q for q in json.load(open(os.path.join(ROOT, "04_Savollar_banki.json")))}
def ans(i): q = B[i]; return q["options"]["ABCD".index(q["answer"])]
def num(x): return f"{x:g}".replace(".", ",")
TOSH_P = [54.9, 72.1, 66.4, 63.3, 41.1, 16.8, 3.4, 2.1, 4.6, 23.7, 51.2, 58.4]
NUK_T = [-3.7, -1.4, 6.4, 15.1, 22.3, 27.7, 29.4, 27.1, 20.1, 12.0, 3.6, -2.0]
TER_T = [4.6, 6.9, 12.7, 19.2, 25.0, 29.5, 30.8, 28.6, 23.4, 16.9, 10.4, 5.5]
PROF = [400, 520, 780, 1150, 1480, 1300, 950, 820, 1010, 1260, 900]
OY = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"]
C = {
 "O1-03": num(90 - 50 + 23.5) + "°",
 "O1-07": f"+{16 - 6 * (3700 - 1200) / 1000:g} °C",
 "O3-12": f"{7.5 * 2_000_000 / 100_000:g} km",
 "O3-13": f"{(22 - 10):02d}:00",
 "O3-15": f"{(760 - 600) * 10.5:g} m",
 "O3-16": f"{12 / 0.6:g} g/m³",
 "O3-17": f"{1_200_000 * 12 // 1000 - 4000:,}".replace(",", " "),
 "O3-21": f"{(PROF[4] - PROF[6]) / 2:g} m/km",
 "O3-22": f"{round((37.5 - 24.7) / 24 * 1000, -1):g} ming",
 "RA-02": num(90 - 38 + 23.5) + "°",
 "RA-30": f"{500 + 27 / 6 * 1000:g} m",
 "RA-31": f"{9 - 5:02d}:00 va {(9 - 5 - 5) % 24:02d}:00",
 "RA-32": f"{round(1.26 / 2.8 * 100):g} %, {2_800_000 / 14_000:g} kishi",
 "RA-33": OY[TOSH_P.index(max(TOSH_P))],
 "RB-03": f"{1080 - 455} m",
 "RB-30": f"{4 * 50_000 / 100_000:g} km; {60 + 180}°",
 "RB-31": "+" + num(round(21 - (735 - 630) * 10.5 / 1000 * 6, 1)),
 "RB-32": f"{650_000 + 650_000 * 14 // 1000 + 8000 - 3000:,}".replace(",", " "),
 "RB-33": num(round(max(TER_T) - min(TER_T), 1)) + " °C",
 "RB-34": f"{PROF.index(max(PROF))}-km da, ≈ {max(PROF) - PROF[0]} m",
 "RC-02": f"{90 - 48}°",
 "RC-30": f"{num(5 * 50_000 / 100_000)} km; {240 - 180}°",
 "RC-31": f"{(2400 - 1800) / 120 * 100:g} sm/km",
 "RC-32": f"{(180_000 / 600) / (210_000 / 1400):g} marta",
 "RC-33": ", ".join(o.lower() if k else o for k, o in enumerate([OY[i] for i, t in enumerate(NUK_T) if t < 0])),
 "RC-34": num(round(23.4 - 12.6, 1)) + " ‰",
}
out = []; bad = 0
out.append("## 1. Hisobli javoblarni kod bilan qayta hisoblash")
for i, exp in C.items():
    a = ans(i); ok = exp.replace(" ", "").replace("≈", "") in a.replace(" ", "").replace("≈", "")
    bad += not ok
    out.append(f"- {i}: hisob → «{exp}» | bankdagi to‘g‘ri javob → «{a}» | {'OK' if ok else 'XATO'}")
out.append(f"Natija: {len(C)} ta tekshirildi, {bad} ta mos kelmadi.\n")
# 2. Real mock spetsifikatsiyasi
SPEC = {1: 5, 2: 6, 3: 5, 4: 5, 5: 6, 6: 2, 7: 3, 8: 3, 9: 5, 10: 10}
out.append("## 2. Real mocklar spetsifikatsiyaga mosligi")
for v in "ABC":
    qs = [q for q in B.values() if q["pool"] == "Real mock" and q["variant"] == v]
    sec = {s: sum(1 for q in qs if q["section"] == s) for s in SPEC}
    cog = {c: sum(1 for q in qs if q["cog"] == c) for c in ("bilish", "qo‘llash", "mulohaza")}
    ok = len(qs) == 50 and sec == SPEC and list(cog.values()) == [8, 35, 7]
    bad += not ok
    out.append(f"- Real {v}: {len(qs)} savol, bo‘limlar {sec}, kognitiv {cog} → {'OK' if ok else 'XATO'}")
# 3. Pullar kesishmasi
out.append("\n## 3. Pullar o‘rtasida takrorlanish")
norm = lambda s: re.sub(r"\W+", "", s.lower())
seen = {}; dup = 0
for q in B.values():
    k = norm(q["stem"])
    if k in seen and seen[k] != q["pool"]: dup += 1; out.append(f"- Takror: {q['id']}")
    seen.setdefault(k, q["pool"])
bad += dup; out.append(f"Turli pullar orasida bir xil savol matni: {dup} ta.")
# 4. ID bog‘lanishlari
out.append("\n## 4. Dars ID va rasm havolalari")
LIDS = {l[0] for l in LESSONS}
badl = [q["id"] for q in B.values() if q["lesson"] not in LIDS]
imgs = {os.path.basename(p)[:4] for p in glob.glob(os.path.join(ROOT, "rasmlar", "R-*.png"))}
badi = [q["id"] for q in B.values() for r in re.findall(r"R-\d\d", (q.get("img") or "") + q["stem"]) if r not in imgs]
bad += len(badl) + len(badi)
out.append(f"- Mavjud bo‘lmagan dars ID ga bog‘langan savollar: {len(badl)} {badl[:5]}")
out.append(f"- Mavjud bo‘lmagan rasmga havola: {len(badi)} {badi[:5]}")
# 5. Dars hajmi va yozuv
out.append("\n## 5. Dars matnlari: hajm (300–500 so‘z) va yozuv")
for f in sorted(glob.glob(os.path.join(ROOT, "03_Dars_matnlari/M*.md"))):
    t = open(f).read()
    if re.search("[Ѐ-ӿ]", t): bad += 1; out.append(f"- Kirill harfi: {f}")
    for p in re.split(r"\n(?=## )", t):
        m = re.match(r"## (M\d-D\d)", p)
        if not m: continue
        w = len(re.findall(r"[\w‘’'-]+", p.split("### Imtihonda")[0].split("**Spetsifikatsiya")[1]))
        flag = "OK" if 300 <= w <= 500 else "XATO"; bad += flag != "OK"
        out.append(f"- {m.group(1)}: {w} so‘z — {flag}")
out.append(f"\n**JAMI MUAMMOLAR: {bad}**")
open(os.path.join(ROOT, "build", "ozini_tekshirish_natija.md"), "w").write("# O‘z-o‘zini tekshirish natijasi\n\n" + "\n".join(out))
print("\n".join(l for l in out if "XATO" in l or "JAMI" in l or "Natija" in l or "Takror" in l))
