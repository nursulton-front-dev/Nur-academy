# -*- coding: utf-8 -*-
import os, json, glob, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NE = "Natural Earth (naturalearthdata.com), public domain"
R = [
 ("R-00","R-00_kurs_sxemasi.png","Kurs mantig‘i sxemasi: diagnostika → modullar → mocklar → tayyorlik","matplotlib kodi (build/make_rasmlar.py)","O‘z ishimiz, cheklovsiz","Kurs bosqichlari sxemasi: Real mock A diagnostikasi, M1–M7 modullari, Oddiy mock O1–O4, M8 takrorlash, Real mock B va C, 86 balldan yuqori natijada «Tayyor» holati."),
 ("R-01","R-01_klimatogramma_Toshkent.png","Toshkent klimatogrammasi (1991–2020)","matplotlib; ma’lumot jadvaldan","Ma’lumot: Wikipedia «Tashkent» Climate data (Pogoda.ru.net/NOAA), CC BY-SA ma’lumot manbai; grafik — o‘z ishimiz","Toshkent klimatogrammasi: yog‘in ustunlari fevralda eng baland (72 mm), iyul–sentabrda deyarli nol; harorat iyulda +28,3 °C, yanvarda +2,3 °C; yillik yog‘in 458 mm."),
 ("R-02","R-02_klimatogramma_Nukus.png","Nukus klimatogrammasi (1991–2020)","matplotlib","Ma’lumot: Wikipedia «Nukus» Climate data; grafik — o‘z ishimiz","Nukus klimatogrammasi: yanvar −3,7 °C, iyul +29,4 °C, yillik yog‘in 104 mm, barcha oylarda yog‘in 17 mm dan kam."),
 ("R-03","R-03_Ozbekiston_mamuriy_xarita.png","O‘zbekiston ma’muriy xaritasi: Qoraqalpog‘iston Respublikasi, 12 viloyat, Toshkent shahri, qo‘shni davlatlar, Amudaryo, Sirdaryo, Orol, Aydarko‘l","matplotlib + pyshp; "+NE,"Public domain asos; nomlar o‘zbekcha","O‘zbekiston Respublikasining rangli ma’muriy xaritasi: 14 ta ma’muriy birlik nomlari bilan, poytaxt Toshkent yulduzcha bilan, qo‘shni davlatlar va asosiy daryolar ko‘rsatilgan."),
 ("R-04","R-04_Ozbekiston_kontur_raqamli.png","O‘zbekiston kontur xaritasi, birliklar 1–14 raqamlangan","matplotlib + pyshp; "+NE,"Public domain asos","O‘zbekiston kontur xaritasi: ma’muriy birliklar 1 dan 14 gacha raqamlangan (1 — Qoraqalpog‘iston Respublikasi, 11 — Toshkent shahri, 14 — Farg‘ona)."),
 ("R-05","R-05_okeanlar_kontur.png","Dunyo kontur xaritasi, okeanlar 1–4 raqamlangan","matplotlib + pyshp; "+NE,"Public domain asos","Dunyo kontur xaritasi: to‘rtta okean 1–4 raqamlari bilan belgilangan (javob alt-matnda oshkor qilinmaydi)."),
 ("R-06","R-06_materiklar_kontur.png","Dunyo kontur xaritasi, materiklar 1–6 raqamlangan","matplotlib + pyshp; "+NE,"Public domain asos","Dunyo kontur xaritasi: oltita materik raqamlar bilan belgilangan."),
 ("R-07","R-07_soat_mintaqalari.png","Soat mintaqalari sxemasi (har 15° — 1 soat), 6 shahar","matplotlib","O‘z ishimiz","Soat mintaqalari sxemasi: −12 dan +11 gacha mintaqalar, London, Moskva, Toshkent, Pekin, Tokio, Nyu-York UTC farqlari bilan; sharqqa vaqt ortadi."),
 ("R-08","R-08_quyosh_burchagi.png","Quyosh nurining tushish burchagi, h = 90° − φ ± 23,5° formulasi","matplotlib","O‘z ishimiz","Yer sxemasi: tengkunlikda parallel Quyosh nurlari, ekvator, tropiklar, qutb doiralari; Toshkent uchun tush paytidagi Quyosh balandligi formulasi."),
 ("R-09","R-09_relyef_profili.png","A–B relyef profili (o‘quv namunasi), 0–10 km","matplotlib","O‘z ishimiz (shartli ma’lumot)","Relyef profili: 10 km masofada balandlik 400 m dan 1480 m gacha o‘zgaradi, eng baland nuqta 4-km da."),
 ("R-10","R-10_harorat_balandlik.png","Troposferada harorat pasayishi (6 °C/km)","matplotlib","O‘z ishimiz","Grafik: balandlik 0 dan 5 km gacha oshganda harorat +30 °C dan 0 °C gacha pasayadi."),
 ("R-11","R-11_tabiiy_osish_2022.png","Hududlar bo‘yicha tabiiy o‘sish, 2022 (‰)","matplotlib; stat.uz ma’lumoti","Ma’lumot: stat.uz (ochiq rasmiy statistika)","Ustunli diagramma: 2022-yilda tabiiy o‘sish Surxondaryoda eng yuqori (23,4 ‰), Toshkent viloyatida eng past (12,6 ‰), respublika bo‘yicha 18,1 ‰."),
 ("R-12","R-12_aholi_dinamikasi.png","O‘zbekiston aholisi 1950–2024","matplotlib; stat.uz/BMT ma’lumoti","Ma’lumot: stat.uz, BMT (Wikipedia jadvali orqali, CC BY-SA)","Chiziqli grafik: aholi 1950-yilda 6,3 mln, 1990-yilda 20,5 mln, 2024-yil oxirida 37,5 mln kishi."),
 ("R-13","R-13_klimatogramma_Termiz.png","Termiz klimatogrammasi (1991–2020)","matplotlib","Ma’lumot: Wikipedia «Termez» Climate data; grafik — o‘z ishimiz","Termiz klimatogrammasi: iyul +30,8 °C, yanvar +4,6 °C, yog‘in maksimumi martda (31,5 mm), iyun–sentabr deyarli yog‘insiz."),
 ("R-14","R-14_masshtab_azimut.png","Masshtab 1:50 000 va azimut sxemasi (O, A, B, C, D)","matplotlib","O‘z ishimiz","Sxema: O nuqtadan to‘rtta nuqtaga yo‘nalishlar, masofalar santimetrda, masshtab 1:50 000, shimol yo‘nalishi ko‘rsatilgan."),
]
use = {}
bank = json.load(open(os.path.join(ROOT, "04_Savollar_banki.json")))
for q in bank:
    for r in re.findall(r"R-\d\d", (q.get("img") or "") + " " + q["stem"]):
        use.setdefault(r, set()).add(q["id"])
for f in glob.glob(os.path.join(ROOT, "03_Dars_matnlari/M*.md")):
    for m in re.finditer(r"## (M\d-D\d)\..*?\*\*Rasm:\*\* ([^\n]*)", open(f).read(), re.S):
        for r in re.findall(r"R-\d\d", m.group(2)):
            use.setdefault(r, set()).add(m.group(1))
L = ["# 6. Rasmlar jadvali\n", "Barcha xarita va grafiklar **kod bilan** (Python, matplotlib, pyshp) yaratilgan; neyrotarmoq ishlatilmagan. Skript: `build/make_rasmlar.py`. Fayllar: `rasmlar/`.\n",
     "| Rasm ID | Fayl | Mazmuni | Yaratish usuli | Manba / litsenziya | Alt-matn (o‘zbekcha) | Qayerda ishlatiladi |", "|---|---|---|---|---|---|---|"]
miss = []
for rid, fn, what, how, lic, alt in R:
    if not os.path.exists(os.path.join(ROOT, "rasmlar", fn)): miss.append(fn)
    u = sorted(use.get(rid, []))
    us = ", ".join(u[:12]) + (f" … (+{len(u)-12})" if len(u) > 12 else "") if u else "kurs sxemasi (01_Kurs_mantigi.md)"
    L.append(f"| {rid} | {fn} | {what} | {how} | {lic} | {alt} | {us} |")
unknown = sorted(set(use) - {r[0] for r in R})
L.append("\nEslatma: xaritalardagi davlat chegaralari Natural Earth asosida sxematik ko‘rsatilgan; o‘quv maqsadida yaroqli, ammo rasmiy chegara hujjati emas.")
open(os.path.join(ROOT, "06_Rasmlar_jadvali.md"), "w").write("\n".join(L))
print("missing files:", miss, "| unknown refs:", unknown)
