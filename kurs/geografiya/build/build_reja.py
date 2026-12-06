# -*- coding: utf-8 -*-
import re, glob, json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from reja import SECTIONS, MODULES, LESSONS
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bank = json.load(open(os.path.join(ROOT, '04_Savollar_banki.json')))
mcount = {}
for q in bank:
    if q['pool'] == 'Mashq':
        mcount[q['lesson']] = mcount.get(q['lesson'], 0) + 1
imgs = {}
for f in glob.glob(os.path.join(ROOT, '03_Dars_matnlari/M*.md')):
    for m in re.finditer(r'## (M\d-D\d)\..*?\*\*Rasm:\*\* ([^\n]*)', open(f).read(), re.S):
        imgs[m.group(1)] = m.group(2).strip()
ODDIY = {"M1": "O1", "M2": "O1", "M3": "O2", "M4": "O2", "M5": "O3", "M6": "O3", "M7": "O4", "M8": "Real B, C"}
WEEK = {"M1": 1, "M2": 1, "M3": 2, "M4": 2, "M5": 3, "M6": 3, "M7": 4, "M8": 4}
L = []
L.append("# 2. O‘quv reja — «Geografiya» (malaka toifa sinovi)\n")
L.append("Reja spetsifikatsiya (Toshkent, 2026) bo‘limlari va topshiriqlar soniga bog‘langan. Har bir dars 15–25 daqiqa, undan keyin 12 ta mashq (1–8 asosiy, 9–12 qo‘shimcha); o‘tish chegarasi — 70 %.\n")
L.append("## 2.1. Modullar va ularning imtihondagi og‘irligi\n")
L.append("| Modul | Nomi | Spetsifikatsiya bo‘limlari | Imtihonda savol | Ball | Og‘irlik | Darslar | Jami daqiqa | Oddiy mock |")
L.append("|---|---|---|---|---|---|---|---|---|")
tot_min = 0
for mid, name, secs in MODULES:
    ls = [l for l in LESSONS if l[0].startswith(mid + "-")]
    mins = sum(l[4] for l in ls); tot_min += mins
    if mid == "M8":
        q = "—"; ball = "—"; w = "takrorlash"
    else:
        q = sum(SECTIONS[s][1] for s in secs); ball = q * 2; w = f"{q*2} %"
    L.append(f"| {mid} | {name} | {', '.join(map(str, secs)) if mid!='M8' else '1–10'} | {q} | {ball} | {w} | {len(ls)} | {mins} | {ODDIY[mid]} |")
L.append(f"\nJami: {len(MODULES)} modul, {len(LESSONS)} dars, {tot_min} daqiqa nazariya (≈ {tot_min/60:.1f} soat) + {sum(mcount.values())} mashq.\n")
L.append("## 2.2. Darslar ro‘yxati va spetsifikatsiyaga bog‘lanish\n")
L.append("| Dars ID | Mavzu | Bo‘lim | Band | Daqiqa | Mashq | Rasmlar | Hafta |")
L.append("|---|---|---|---|---|---|---|---|")
rows = []
for lid, title, sec, band, mins in LESSONS:
    secn = f"{sec}. {SECTIONS[sec][0]}" if sec else "barcha bo‘limlar"
    im = imgs.get(lid, "—")
    L.append(f"| {lid} | {title} | {secn} | {band} | {mins} | {mcount.get(lid,0)} | {im} | {WEEK[lid[:2]]} |")
    rows.append((lid, lid[:2], title, secn, band, mins, mcount.get(lid, 0), im, ODDIY[lid[:2]], WEEK[lid[:2]]))
L.append("\n## 2.3. Spetsifikatsiya qamrovi (har bir bo‘lim qaysi darslarda)\n")
L.append("| Bo‘lim | Nomi | Imtihonda savol | Darslar |")
L.append("|---|---|---|---|")
for s, (n, q) in SECTIONS.items():
    ds = [l[0] for l in LESSONS if l[2] == s]
    L.append(f"| {s} | {n} | {q} | {', '.join(ds)} |")
L.append("""
## 2.4. Tavsiya etilgan 4 haftalik jadval

| Hafta | Kun 1–2 | Kun 3–4 | Kun 5 | Kun 6 |
|---|---|---|---|---|
| 0 | — | — | — | **Real mock A** (diagnostika, 50 savol, 90 daq.) |
| 1 | M1 darslari + mashqlar | M2 darslari + mashqlar | **Oddiy mock O1** | Xatolar tahlili |
| 2 | M3 darslari + mashqlar | M4 darslari + mashqlar | **Oddiy mock O2** | Xatolar tahlili |
| 3 | M5 darslari + mashqlar | M6 darslari + mashqlar | **Oddiy mock O3** | Xatolar tahlili |
| 4 | M7 darslari + mashqlar, **O4** | M8 darslari | **Real mock B** | **Real mock C** (agar B ≥ 86) |

Diagnostikada (Real A) biror bo‘lim bo‘yicha ≥ 80 % natija olingan bo‘lsa, shu bo‘limga oid darslarni «tezkor rejim»da (faqat Xulosa + 1–8-mashqlar) o‘tish mumkin; < 50 % bo‘lsa — dars to‘liq va qo‘shimcha mashqlar bilan (batafsil mantiq: 01_Kurs_mantigi.md).
""")
open(os.path.join(ROOT, '02_Oquv_reja.md'), 'w').write("\n".join(L))
wb = Workbook(); ws = wb.active; ws.title = "Darslar"
hdr = ["Dars ID", "Modul", "Mavzu", "Spetsifikatsiya bo‘limi", "Band", "Daqiqa", "Mashqlar soni", "Rasmlar", "Oddiy mock", "Hafta"]
ws.append(hdr)
for r in rows: ws.append(list(r))
ws2 = wb.create_sheet("Modullar")
ws2.append(["Modul", "Nomi", "Bo‘limlar", "Imtihonda savol", "Ball"])
for mid, name, secs in MODULES:
    q = sum(SECTIONS[s][1] for s in secs) if mid != "M8" else None
    ws2.append([mid, name, ", ".join(map(str, secs)), q, q * 2 if q else None])
for w in (ws, ws2):
    for c in w[1]:
        c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="1F4E79")
        c.alignment = Alignment(wrap_text=True)
    for col in w.columns:
        w.column_dimensions[col[0].column_letter].width = min(60, max(10, max(len(str(c.value or "")) for c in col) + 2))
    w.freeze_panes = "A2"
wb.save(os.path.join(ROOT, '02_Oquv_reja.xlsx'))
print("ok", len(rows), tot_min)
