# -*- coding: utf-8 -*-
"""Kurs rasmlarini KOD bilan yaratish (neyrotarmoq ishlatilmaydi).
Foydalanish: python3 build/make_rasmlar.py <Natural Earth papkasi>
Manbalar: Natural Earth (public domain), Wikipedia ob-havo jadvallari (1991–2020, NOAA/Pogoda.ru.net), stat.uz."""
import os, sys, json, math
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MPoly, FancyBboxPatch, Circle, FancyArrowPatch
import shapefile
from shapely.geometry import shape, Point

NE = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "rasmlar"); os.makedirs(OUT, exist_ok=True)
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 11, "axes.spines.top": False, "axes.spines.right": False})
INK = "#1f2a44"; BLUE = "#2f6db5"; RED = "#c0392b"; TEAL = "#1a8a7a"; GOLD = "#c9962b"
OY = ["Yan", "Fev", "Mar", "Apr", "May", "Iyn", "Iyl", "Avg", "Sen", "Okt", "Noy", "Dek"]

def save(fig, name):
    fig.savefig(os.path.join(OUT, name), dpi=200, bbox_inches="tight", facecolor="white")
    plt.close(fig); print("  ", name)

def foot(fig, text):
    fig.text(0.01, -0.02, text, fontsize=8, color="#555", ha="left", va="top")

# ---------- Klimatogrammalar ----------
CLIM = {
    "R-01_klimatogramma_Toshkent.png": ("Toshkent", "41,3° sh.k., 455 m",
        [2.3, 4.2, 10.2, 15.9, 21.1, 26.2, 28.3, 26.6, 21.0, 14.4, 8.1, 3.5],
        [54.9, 72.1, 66.4, 63.3, 41.1, 16.8, 3.4, 2.1, 4.6, 23.7, 51.2, 58.4]),
    "R-02_klimatogramma_Nukus.png": ("Nukus", "42,5° sh.k., 75 m",
        [-3.7, -1.4, 6.4, 15.1, 22.3, 27.7, 29.4, 27.1, 20.1, 12.0, 3.6, -2.0],
        [9.6, 9.2, 16.3, 16.6, 11.5, 3.4, 2.5, 1.7, 2.8, 7.1, 12.8, 10.6]),
    "R-13_klimatogramma_Termiz.png": ("Termiz", "37,2° sh.k., 302 m",
        [4.6, 6.9, 12.7, 19.2, 25.0, 29.5, 30.8, 28.6, 23.4, 16.9, 10.4, 5.5],
        [22.9, 29.6, 31.5, 24.3, 9.5, 1.3, 0.2, 0.0, 0.5, 3.0, 20.0, 17.8]),
}
def climatogram(fn, city, sub, T, P):
    fig, ax = plt.subplots(figsize=(7.5, 4.8))
    ax.bar(range(12), P, color=BLUE, alpha=.75, width=.7, label="Yog‘in, mm")
    for i, p in enumerate(P):
        ax.text(i, p + 1, f"{p:g}".replace(".", ","), ha="center", fontsize=7.5, color=BLUE)
    ax.set_ylim(0, 80); ax.set_ylabel("Yog‘in, mm", color=BLUE)
    ax.set_xticks(range(12)); ax.set_xticklabels(OY)
    ax2 = ax.twinx(); ax2.spines["right"].set_visible(True)
    ax2.plot(range(12), T, color=RED, marker="o", lw=2.2, label="Harorat, °C")
    for i, t in enumerate(T):
        ax2.text(i, t + 1.4, f"{t:+.1f}".replace(".", ","), ha="center", fontsize=7.5, color=RED)
    ax2.axhline(0, color="#999", lw=.8, ls=":")
    ax2.set_ylim(-10, 40); ax2.set_ylabel("O‘rtacha oylik harorat, °C", color=RED)
    yt = sum(T) / 12; ps = sum(P)
    ytt = f"{yt:+.1f}".replace(".", ",")
    ax.set_title(f"{city} ({sub})\nO‘rtacha yillik harorat {ytt} °C · yillik yog‘in {ps:.0f} mm", fontsize=12, color=INK)
    foot(fig, "Ma’lumot: 1991–2020-yillar o‘rtachasi (Wikipedia «Climate data» jadvali; manba: Pogoda.ru.net / NOAA). Grafik kod bilan chizilgan.")
    save(fig, fn)

# ---------- Shakllar ----------
def read(path):
    r = shapefile.Reader(path); f = [x[0] for x in r.fields[1:]]
    return [(dict(zip(f, s.record)), shape(s.shape.__geo_interface__)) for s in r.iterShapeRecords()]

def draw_geom(ax, g, **kw):
    polys = [g] if g.geom_type == "Polygon" else list(g.geoms)
    for p in polys:
        ax.add_patch(MPoly(list(p.exterior.coords), closed=True, **kw))

def draw_line(ax, g, **kw):
    lines = [g] if g.geom_type == "LineString" else list(g.geoms)
    for l in lines:
        x, y = zip(*l.coords); ax.plot(x, y, **kw)

ADM_ORDER = [  # R-04 raqamlari
    ("UZ-QR", "Qoraqalpog‘iston\nRespublikasi"), ("UZ-XO", "Xorazm"), ("UZ-NW", "Navoiy"), ("UZ-BU", "Buxoro"),
    ("UZ-SA", "Samarqand"), ("UZ-QA", "Qashqadaryo"), ("UZ-SU", "Surxondaryo"), ("UZ-JI", "Jizzax"),
    ("UZ-SI", "Sirdaryo"), ("UZ-TO", "Toshkent\nviloyati"), ("UZ-TK", "Toshkent shahri"), ("UZ-NG", "Namangan"),
    ("UZ-AN", "Andijon"), ("UZ-FA", "Farg‘ona"),
]
COLORS = ["#e8d5b0", "#cfe3c2", "#f2c9a8", "#d9cfe8", "#bfe0e3", "#f5e3a3", "#e6bfbf", "#c9dcc0",
          "#f0d2c2", "#cdd9ec", "#c0392b", "#e9dcb8", "#d7e8d0", "#f2d6b8"]
NEIGH = {"KAZ": ("QOZOG‘ISTON", (62.5, 44.3)), "KGZ": ("QIRG‘IZISTON", (74.2, 41.6)), "TJK": ("TOJIKISTON", (69.9, 38.7)),
         "TKM": ("TURKMANISTON", (59.6, 39.4)), "AFG": ("AFG‘ONISTON", (66.3, 37.05))}
# Raqam/nom joylashuvi (lon, lat) — kichik birliklar uchun qo‘lda
LABEL_AT = {"UZ-TK": (69.28, 41.31), "UZ-AN": (72.45, 40.75), "UZ-SI": (68.75, 40.55), "UZ-FA": (71.55, 40.42),
            "UZ-NG": (71.2, 41.05), "UZ-XO": (60.75, 41.45), "UZ-TO": (70.0, 41.6), "UZ-JI": (67.6, 40.35),
            "UZ-SA": (66.6, 39.75), "UZ-QA": (66.2, 38.75), "UZ-SU": (67.4, 38.1), "UZ-BU": (63.6, 40.1),
            "UZ-NW": (64.6, 41.9), "UZ-QR": (59.0, 43.0)}

def uzb_map(numbered):
    adm = {d["iso_3166_2"]: g for d, g in read(os.path.join(NE, "ne_10m_admin_1_states_provinces/ne_10m_admin_1_states_provinces.shp")) if d["adm0_a3"] == "UZB"}
    cn = read(os.path.join(NE, "ne_50m_admin_0_countries/ne_50m_admin_0_countries.shp"))
    lakes = read(os.path.join(NE, "ne_10m_lakes/ne_10m_lakes.shp"))
    rivers = read(os.path.join(NE, "ne_10m_rivers_lake_centerlines/ne_10m_rivers_lake_centerlines.shp"))
    fig, ax = plt.subplots(figsize=(12, 8.2))
    ax.set_facecolor("#eef4f8")
    for d, g in cn:
        if d["ADM0_A3"] != "UZB":
            draw_geom(ax, g, fc="#f4f1ea", ec="#9a9a9a", lw=.6)
    for i, (code, name) in enumerate(ADM_ORDER):
        fc = "white" if numbered else COLORS[i]
        if code == "UZ-TK": fc = "#555" if numbered else COLORS[i]
        draw_geom(ax, adm[code], fc=fc, ec=INK, lw=.8, zorder=2)
    for d, g in lakes:
        if g.bounds[0] > 55 and g.bounds[2] < 76 and g.bounds[1] > 36 and g.bounds[3] < 47:
            draw_geom(ax, g, fc="#a9cbe6", ec="#5b8fbf", lw=.5, zorder=3)
    for d, g in rivers:
        nm = str(d.get("name", ""))
        if nm in ("Amu Darya", "Syr Darya", "Zeravshan", "Chirchiq", "Naryn", "Kashkadarya", "Surkhandarya") or ("Amu" in nm) or ("Syr" in nm):
            b = g.bounds
            if b[0] > 55 and b[2] < 76:
                draw_line(ax, g, color="#3d7fc1", lw=1.2, zorder=4)
    if not numbered:
        ax.text(62.3, 40.25, "Amudaryo", color="#2a5f99", fontsize=9, style="italic", rotation=-42, zorder=6)
        ax.text(66.3, 42.6, "Sirdaryo", color="#2a5f99", fontsize=9, style="italic", rotation=35, zorder=6)
        ax.text(59.1, 45.0, "Orol\ndengizi", color="#2a5f99", fontsize=9, style="italic", ha="center", zorder=6)
        ax.text(65.9, 41.35, "Aydarko‘l", color="#2a5f99", fontsize=8, style="italic", ha="center", zorder=6)
    for k, (nm, xy) in NEIGH.items():
        ax.text(*xy, nm, fontsize=10, color="#777", ha="center", style="italic", zorder=5)
    for i, (code, name) in enumerate(ADM_ORDER):
        x, y = LABEL_AT[code]
        if numbered:
            if code == "UZ-TK":
                ax.annotate("11", xy=(69.27, 41.31), xytext=(68.6, 42.25), fontsize=11, fontweight="bold", ha="center",
                            arrowprops=dict(arrowstyle="-", color=INK, lw=.8), zorder=7,
                            bbox=dict(boxstyle="circle,pad=.25", fc="white", ec=INK))
            else:
                ax.text(x, y, str(i + 1), fontsize=12, fontweight="bold", ha="center", va="center", zorder=7,
                        bbox=dict(boxstyle="circle,pad=.25", fc="white", ec=INK))
        else:
            if code == "UZ-TK":
                ax.plot(69.27, 41.31, marker="*", ms=16, color=GOLD, mec=INK, zorder=8)
                ax.annotate("TOSHKENT\n(poytaxt)", xy=(69.27, 41.31), xytext=(68.3, 42.35), fontsize=9, fontweight="bold",
                            ha="center", arrowprops=dict(arrowstyle="-", color=INK, lw=.8), zorder=8)
            else:
                fs = 8 if code in ("UZ-AN", "UZ-SI", "UZ-FA", "UZ-NG", "UZ-XO") else 9.5
                ax.text(x, y, name, fontsize=fs, ha="center", va="center", color=INK, zorder=7)
    ax.set_xlim(55.5, 74.0); ax.set_ylim(36.8, 46.0); ax.set_aspect(1 / math.cos(math.radians(41)))
    ax.set_xticks(range(56, 75, 2)); ax.set_yticks(range(37, 47, 1))
    ax.set_xticklabels([f"{v}° sh.u." for v in range(56, 75, 2)], fontsize=8)
    ax.set_yticklabels([f"{v}° sh.k." for v in range(37, 47)], fontsize=8)
    ax.grid(color="#c8d3dc", lw=.4)
    if numbered:
        ax.set_title("O‘zbekiston Respublikasi: ma’muriy-hududiy birliklar (kontur xarita, raqamlar bilan)", fontsize=13, color=INK)
        foot(fig, "Raqamlar: 1–14 (Qoraqalpog‘iston Respublikasi, 12 viloyat va Toshkent shahri). Asos: Natural Earth 1:10m (public domain). "
                  "Chegaralar sxematik; rasmiy chegara uchun O‘zbekiston Respublikasi rasmiy xaritalariga qarang.")
        save(fig, "R-04_Ozbekiston_kontur_raqamli.png")
    else:
        ax.set_title("O‘zbekiston Respublikasi: ma’muriy-hududiy tuzilish\nQoraqalpog‘iston Respublikasi, 12 viloyat va Toshkent shahri", fontsize=13, color=INK)
        foot(fig, "Asos: Natural Earth 1:10m / 1:50m (public domain); nomlar o‘zbek lotin yozuvida. "
                  "Chegaralar sxematik; rasmiy chegara uchun O‘zbekiston Respublikasi rasmiy xaritalariga qarang.")
        save(fig, "R-03_Ozbekiston_mamuriy_xarita.png")

def world_contour(kind):
    land = read(os.path.join(NE, "ne_110m_land/ne_110m_land.shp"))
    fig, ax = plt.subplots(figsize=(13, 6.8))
    ax.set_facecolor("white")
    for d, g in land:
        draw_geom(ax, g, fc="#f1ede3" if kind == "ocean" else "white", ec=INK, lw=.8)
    ax.set_xlim(-180, 180); ax.set_ylim(-90, 90); ax.set_aspect("equal")
    ax.set_xticks(range(-180, 181, 30)); ax.set_yticks(range(-90, 91, 30))
    ax.set_xticklabels([f"{abs(v)}°" + ("" if v == 0 or abs(v) == 180 else (" g‘.u." if v < 0 else " sh.u.")) for v in range(-180, 181, 30)], fontsize=7)
    ax.set_yticklabels([f"{abs(v)}°" + ("" if v == 0 else (" j.k." if v < 0 else " sh.k.")) for v in range(-90, 91, 30)], fontsize=7)
    ax.grid(color="#d5dbe2", lw=.4)
    ax.axhline(0, color="#999", lw=.7)
    if kind == "ocean":
        ax.set_facecolor("#e3eef7")
        pts = {"1": [(-140, 5), (170, -15)], "2": [(-35, 15)], "3": [(78, -22)], "4": [(-165, 80)]}
        title = "Dunyo okeani: kontur xarita (okeanlar raqamlar bilan)"
        note = "Raqamlar: 1–4. Tinch okeani xaritaning ikki chekkasida ham ko‘rinadi (ikkala joyda «1»)."
        fn = "R-05_okeanlar_kontur.png"
    else:
        pts = {"1": [(-102, 47)], "2": [(-60, -12)], "3": [(20, 5)], "4": [(90, 52)], "5": [(134, -25)], "6": [(30, -82)]}
        title = "Materiklar: kontur xarita (materiklar raqamlar bilan)"
        note = "Raqamlar: 1–6."
        fn = "R-06_materiklar_kontur.png"
    for k, ps in pts.items():
        for p in ps:
            ax.text(*p, k, fontsize=15, fontweight="bold", ha="center", va="center", color=INK,
                    bbox=dict(boxstyle="circle,pad=.3", fc="white", ec=INK, lw=1.2))
    ax.set_title(title, fontsize=13, color=INK)
    foot(fig, note + " Asos: Natural Earth 1:110m (public domain), teng oraliqli silindrik proyeksiya.")
    save(fig, fn)

# ---------- Sxemalar ----------
def r07():
    cities = [("London", 0, 0), ("Moskva", 37.6, 3), ("Toshkent", 69.3, 5), ("Pekin", 116.4, 8), ("Tokio", 139.7, 9), ("Nyu-York", -74.0, -5)]
    fig, ax = plt.subplots(figsize=(13, 3.8))
    for i, lon in enumerate(range(-180, 180, 15)):
        ax.add_patch(plt.Rectangle((lon - 7.5, 0), 15, 1, fc="#eaf1f8" if i % 2 else "#f7f3ea", ec="#bbb", lw=.5))
        off = round(lon / 15)
        ax.text(lon, 1.06, f"{off:+d}" if off else "0", ha="center", fontsize=8, color=INK)
    ax.text(-180, 1.22, "UTC ga nisbatan mintaqa vaqti (soat)", fontsize=9, color="#555")
    for nm, lon, utc in cities:
        ax.plot(lon, .5, "o", color=RED, ms=8); ax.text(lon, .3, f"{nm}\nUTC{utc:+d}" if utc else f"{nm}\nUTC±0", ha="center", va="top", fontsize=9)
    ax.annotate("", xy=(170, -.25), xytext=(10, -.25), arrowprops=dict(arrowstyle="->", color=TEAL, lw=2))
    ax.text(90, -.38, "Sharqqa: har 15° — vaqt +1 soat (1° = 4 daqiqa)", ha="center", color=TEAL, fontsize=10)
    ax.annotate("", xy=(-170, -.25), xytext=(-10, -.25), arrowprops=dict(arrowstyle="->", color=BLUE, lw=2))
    ax.text(-90, -.38, "G‘arbga: har 15° — vaqt −1 soat", ha="center", color=BLUE, fontsize=10)
    ax.set_xlim(-188, 188); ax.set_ylim(-.5, 1.3); ax.axis("off")
    ax.set_title("Soat mintaqalari sxemasi (soddalashtirilgan: haqiqiy chegaralar davlat chegaralari bo‘ylab egilgan)", fontsize=12, color=INK)
    foot(fig, "Sxema kod bilan chizilgan. Shahar mintaqa vaqtlari: London UTC±0 (qishki), Moskva UTC+3, Toshkent UTC+5, Pekin UTC+8, Tokio UTC+9, Nyu-York UTC−5 (qishki).")
    save(fig, "R-07_soat_mintaqalari.png")

def r08():
    fig, ax = plt.subplots(figsize=(11, 6))
    R = 1
    ax.add_patch(Circle((0, 0), R, fc="#eaf3fb", ec=INK, lw=1.5))
    for lat, nm, c in [(0, "Ekvator 0°", INK), (23.5, "Shimoliy tropik 23,5°", GOLD), (-23.5, "Janubiy tropik 23,5°", GOLD), (66.5, "Shimoliy qutb doirasi 66,5°", "#888"), (-66.5, "Janubiy qutb doirasi", "#888")]:
        y = math.sin(math.radians(lat)); x = math.cos(math.radians(lat))
        ax.plot([-x, x], [y, y], color=c, lw=1 if lat else 1.6, ls="-" if lat == 0 else "--")
        ax.text(-x - .05, y, nm, ha="right", va="center", fontsize=8.5, color=c)
    for yy in [-.85, -.5, -.15, .2, .55, .85]:
        ax.annotate("", xy=(math.sqrt(1 - yy ** 2), yy), xytext=(2.3, yy), arrowprops=dict(arrowstyle="->", color="#e0a100", lw=1.4))
    ax.text(2.35, 1.0, "Quyosh nurlari\n(21-mart, 23-sentabr)", fontsize=9, color="#b07d00", ha="left")
    phi = 41.3; a = math.radians(phi)
    px, py = math.cos(a), math.sin(a)
    ax.plot(px, py, "o", color=RED, ms=7); ax.text(px + .05, py + .05, "Toshkent  φ = 41,3°", color=RED, fontsize=9)
    ax.plot([0, px], [0, py], color=RED, lw=.8, ls=":")
    tx, ty = -math.sin(a), math.cos(a)
    ax.plot([px - .5 * tx, px + .5 * tx], [py - .5 * ty, py + .5 * ty], color=TEAL, lw=1.5)
    ax.text(px + .55 * tx - .05, py + .55 * ty, "ufq", color=TEAL, fontsize=9, ha="right")
    ax.text(0.05, -1.35, "Tengkunlik: h = 90° − φ   (Toshkent: 90° − 41,3° = 48,7°)\n"
            "22-iyun (shimoliy yarim shar): h = 90° − φ + 23,5°   ·   22-dekabr: h = 90° − φ − 23,5°",
            ha="center", fontsize=10.5, color=INK, bbox=dict(boxstyle="round", fc="#fbf7ec", ec=GOLD))
    ax.set_xlim(-2.4, 3.6); ax.set_ylim(-1.6, 1.25); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("Quyosh nurining tushish burchagi va tush paytidagi balandligi (h)", fontsize=13, color=INK)
    foot(fig, "Sxema kod bilan chizilgan, masshtabsiz.")
    save(fig, "R-08_quyosh_burchagi.png")

def r09():
    x = list(range(11)); h = [400, 520, 780, 1150, 1480, 1300, 950, 820, 1010, 1260, 900]
    fig, ax = plt.subplots(figsize=(10, 4.6))
    ax.fill_between(x, 0, h, color="#d9c7a3", alpha=.8); ax.plot(x, h, color="#7a5a2b", lw=2, marker="o")
    for xi, hi in zip(x, h):
        ax.text(xi, hi + 45, f"{hi}", ha="center", fontsize=8.5)
    ax.set_xlim(0, 10); ax.set_ylim(0, 1700); ax.set_xticks(x)
    ax.set_xlabel("Masofa, km  (gorizontal masshtab: 1 sm — 1 km)"); ax.set_ylabel("Mutlaq balandlik, m\n(vertikal: 1 sm — 100 m)")
    ax.set_yticks(range(0, 1701, 200)); ax.grid(axis="y", color="#ddd", lw=.5)
    ax.text(0, -260, "A", fontsize=12, fontweight="bold", ha="center"); ax.text(10, -260, "B", fontsize=12, fontweight="bold", ha="center")
    ax.set_title("A–B chizig‘i bo‘yicha relyef profili (o‘quv namunasi)", fontsize=13, color=INK)
    foot(fig, "O‘quv maqsadidagi shartli profil (real joy emas). Kod bilan chizilgan.")
    save(fig, "R-09_relyef_profili.png")

def r10():
    fig, ax = plt.subplots(figsize=(6.5, 6))
    hs = [0, 1, 2, 3, 4, 5]; T = [30 - 6 * k for k in hs]
    ax.plot(T, hs, color=RED, lw=2.5, marker="o")
    for t, k in zip(T, hs):
        ax.text(t + .8, k, f"{t:+d} °C" if t else "0 °C", va="center", fontsize=10)
    ax.axvline(0, color="#999", ls=":")
    ax.set_xlabel("Havo harorati, °C"); ax.set_ylabel("Dengiz sathidan balandlik, km")
    ax.set_xlim(-5, 38); ax.set_ylim(-.2, 5.4); ax.grid(color="#eee")
    ax.set_title("Troposferada harorat balandlik bo‘yicha pasayishi\n(o‘rtacha 6 °C / 1 km)", fontsize=12, color=INK)
    ax.text(14, 4.4, "T(h) = T₀ − 6 · h(km)", fontsize=11, color=INK, bbox=dict(boxstyle="round", fc="#fbf7ec", ec=GOLD))
    foot(fig, "Sxema: yer yuzasida +30 °C bo‘lgan holat uchun. Kod bilan chizilgan.")
    save(fig, "R-10_harorat_balandlik.png")

def r11():
    d = [("Surxondaryo", 23.4), ("Qashqadaryo", 23.0), ("Jizzax", 20.3), ("Samarqand", 19.9), ("Namangan", 19.7),
         ("Farg‘ona", 18.9), ("Andijon", 18.0), ("Sirdaryo", 17.3), ("Xorazm", 17.2), ("Buxoro", 16.7), ("Navoiy", 16.4),
         ("Toshkent shahri", 14.2), ("Qoraqalpog‘iston R.", 13.5), ("Toshkent viloyati", 12.6)]
    fig, ax = plt.subplots(figsize=(9, 6.2))
    names = [a for a, b in d][::-1]; vals = [b for a, b in d][::-1]
    bars = ax.barh(names, vals, color=[TEAL] * len(vals))
    for b, v in zip(bars, vals):
        ax.text(v + .2, b.get_y() + b.get_height() / 2, f"{v:.1f}".replace(".", ","), va="center", fontsize=9)
    ax.axvline(18.1, color=RED, ls="--", lw=1.2); ax.text(18.25, 13.6, "Respublika: 18,1 ‰", color=RED, fontsize=9)
    ax.set_xlabel("Tabiiy o‘sish, ‰ (1000 kishiga)"); ax.set_xlim(0, 27)
    ax.set_title("O‘zbekiston hududlarida aholining tabiiy o‘sishi, 2022-yil", fontsize=13, color=INK)
    foot(fig, "Manba: O‘zbekiston Respublikasi Prezidenti huzuridagi Statistika agentligi (stat.uz), 2022-yil yakunlari bo‘yicha axborot. Kod bilan chizilgan.")
    save(fig, "R-11_tabiiy_osish_2022.png")

def r12():
    s = [(1950, 6.314), (1955, 7.256), (1960, 8.558), (1965, 10.233), (1970, 11.973), (1975, 13.981), (1980, 15.952),
         (1985, 18.174), (1990, 20.465), (1995, 22.684), (2000, 24.65), (2005, 26.167), (2010, 28.562), (2015, 31.576),
         (2020, 34.559), (2021, 35.271), (2022, 36.025), (2023, 36.8), (2024, 37.543)]
    fig, ax = plt.subplots(figsize=(10, 5))
    x = [a for a, b in s]; y = [b for a, b in s]
    ax.plot(x, y, color=BLUE, lw=2.5, marker="o", ms=4)
    for a, b in s:
        if a in (1950, 1970, 1990, 2000, 2010, 2020, 2024):
            ax.text(a, b + 1, f"{b:.1f}".replace(".", ","), ha="center", fontsize=9)
    ax.set_ylim(0, 42); ax.set_xlim(1948, 2027); ax.grid(color="#eee")
    ax.set_ylabel("Aholi soni, mln kishi"); ax.set_xlabel("Yil (yil oxiri holatiga)")
    ax.set_title("O‘zbekiston aholisi soni dinamikasi, 1950–2024-yillar", fontsize=13, color=INK)
    foot(fig, "Manba: stat.uz va BMT ma’lumotlari (Wikipedia «Demographics of Uzbekistan» jadvali orqali). 1-iyul 2025 holatiga: 37 859 698 kishi (stat.uz). Kod bilan chizilgan.")
    save(fig, "R-12_aholi_dinamikasi.png")

def r14():
    fig, ax = plt.subplots(figsize=(7.5, 7.5))
    for v in range(-6, 7):
        ax.axhline(v, color="#eee", lw=.6); ax.axvline(v, color="#eee", lw=.6)
    ax.annotate("", xy=(0, 6), xytext=(0, -6), arrowprops=dict(arrowstyle="->", color="#888"))
    ax.text(0, 6.2, "Sh (shimol)", ha="center", fontsize=10, color="#555")
    ax.plot(0, 0, "o", color=INK, ms=8); ax.text(-.35, -.45, "O", fontsize=13, fontweight="bold")
    pts = [("A", 4, 60), ("B", 3, 150), ("C", 5, 240), ("D", 2.5, 330)]
    for nm, r, az in pts:
        a = math.radians(az); x, y = r * math.sin(a), r * math.cos(a)
        ax.annotate("", xy=(x, y), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=RED, lw=1.8))
        ax.plot(x, y, "o", color=RED); ax.text(x * 1.08 + .1, y * 1.08, f"{nm}", fontsize=13, fontweight="bold", color=RED)
        ax.text(x / 2 + .15, y / 2 + .15, f"{r:g} sm".replace(".", ","), fontsize=9, color=INK)
    ax.text(-5.8, -5.6, "Masshtab 1 : 50 000\n(1 sm — 500 m)\nTo‘r katagi: 1 sm", fontsize=10, bbox=dict(boxstyle="round", fc="white", ec="#aaa"))
    ax.set_xlim(-6.2, 6.2); ax.set_ylim(-6.2, 6.6); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("O nuqtadan A, B, C, D nuqtalarga yo‘nalish (azimut — shimoldan soat mili bo‘yicha)", fontsize=11, color=INK)
    foot(fig, "O‘quv sxemasi; azimut qiymatlari topshiriq shartida beriladi. Kod bilan chizilgan.")
    save(fig, "R-14_masshtab_azimut.png")

def r00():
    fig, ax = plt.subplots(figsize=(14, 7.2)); ax.axis("off"); ax.set_xlim(0, 14); ax.set_ylim(-.6, 7.2)
    def box(x, y, w, h, t, fc, fs=9.5, ec=INK):
        ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=.06,rounding_size=.15", fc=fc, ec=ec, lw=1.2))
        ax.text(x + w / 2, y + h / 2, t, ha="center", va="center", fontsize=fs, color=INK)
    def arr(a, b):
        ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", mutation_scale=14, color="#555", lw=1.2))
    box(.2, 5.8, 2.4, 1.0, "Real mock A\n(diagnostika, 50 savol)", "#f6e3c4")
    box(.2, 4.1, 2.4, 1.2, "Natija bo‘limlar bo‘yicha:\npast <50 · o‘rta 50–79\nyuqori ≥80", "#fff", 8.5)
    arr((1.4, 5.8), (1.4, 5.35))
    mods = [("M1", "Boshlang‘ich kurs"), ("M2", "Materik va okeanlar"), ("M3", "O‘rta Osiyo, O‘zb.\ntabiiy geogr."), ("M4", "O‘zb. iqtisodiy\ngeografiyasi"),
            ("M5", "Jahon iqtisodiy\ngeogr. + amaliy"), ("M6", "Masalalar va\ngrafiklar"), ("M7", "Kasb standarti va\npedagogik mahorat")]
    for i, (m, t) in enumerate(mods):
        x = 3.2 + i * 1.5
        box(x, 4.1, 1.35, 1.2, f"{m}\n{t}", "#dfeaf6", 7.8)
    arr((2.6, 4.7), (3.2, 4.7))
    for j, (o, a, b) in enumerate([("O1", 0, 1), ("O2", 2, 3), ("O3", 4, 5), ("O4", 6, 6)]):
        xa = 3.2 + a * 1.5; xb = 3.2 + b * 1.5 + 1.35
        box(xa, 2.6, xb - xa, .8, f"Oddiy mock {o}\n(22 savol)" if a == b else f"Oddiy mock {o} (22 savol)", "#e2f1e5", 8.5)
        arr(((xa + xb) / 2, 4.1), ((xa + xb) / 2, 3.42))
    ax.text(3.2, 5.55, "Har bir dars: 15–25 daq. nazariya → 12 mashq (o‘tish ≥ 70 %) → AI yordamchi bilan xatolar tahlili", fontsize=9, color="#555")
    box(3.2, .9, 2.2, 1.0, "M8 — takrorlash,\nstrategiya, tipik xatolar", "#efe4f4", 8.5)
    box(6.0, .9, 2.2, 1.0, "Real mock B\n(yakuniy)", "#f6e3c4")
    box(8.8, .9, 2.2, 1.0, "Real mock C\n(tasdiqlash)", "#f6e3c4")
    box(11.6, .9, 2.2, 1.0, "«Tayyor»: B va C\nikkalasi ≥ 86 ball", "#cfead4", 9, TEAL)
    arr((8.2, 2.6), (4.3, 1.92)); arr((5.4, 1.4), (6.0, 1.4)); arr((8.2, 1.4), (8.8, 1.4)); arr((11.0, 1.4), (11.6, 1.4))
    ax.add_patch(FancyArrowPatch((9.9, .9), (4.3, .9), connectionstyle="arc3,rad=-.3", arrowstyle="-|>", mutation_scale=12, color=RED, lw=1, ls="--"))
    ax.text(7.1, -.35, "< 86 bo‘lsa: zaif bo‘limlar bo‘yicha darslar va mashqlarga qaytish", ha="center", fontsize=8.5, color=RED)
    ax.set_title("«Geografiya» kursi mantig‘i: diagnostika → modullar → mocklar → tayyorlik", fontsize=13, color=INK)
    save(fig, "R-00_kurs_sxemasi.png")

if __name__ == "__main__":
    for fn, v in CLIM.items(): climatogram(fn, *v)
    uzb_map(False); uzb_map(True)
    world_contour("ocean"); world_contour("cont")
    r07(); r08(); r09(); r10(); r11(); r12(); r14(); r00()
