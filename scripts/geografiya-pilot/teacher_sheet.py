"""Teacher sheet for the pilot lesson M6-D5: figure, source data, items, keys, disputes.

Reads scripts/geografiya-pilot/m6d5.source.json and the two pilot PNGs, writes one
self-contained printable HTML (images embedded). Contains answer keys: internal use.

Usage: python3 -I scripts/geografiya-pilot/teacher_sheet.py <out.html>
"""
import base64
import html
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = json.load(open(ROOT / "scripts/geografiya-pilot/m6d5.source.json", encoding="utf-8"))
IMG = ROOT / "public/images/geografiya/pilot"
RECOMPUTED = {
    "M6-D5-M04": "1,48 × 31 = 45,88 (NASA POWER, январь); A = 1,48; B = 1,48 + 31; D = 1,48 : 31 ≈ 0,048",
    "M6-D5-M05": "27,5 − (−2,5) = 30; A = 27,5 − 2,5; B = −2,5 − 27,5; C = 27,5 : 2,5",
    "M6-D5-M07": "40 + 35 + 25 = 100; A = 100 + 25; C = 40 + 35; D = 40 + 25",
    "M6-D5-M10": "100 : 95 ≈ 1,05; на графике 10 : 5 = 2 из‑за оси, начатой с 90",
    "M6-D5-M11": "28,88 − 0,27 = 28,61 (июль − январь из таблицы); A = 28,88 − 1,68 (декабрь); C = сумма; D = только июль",
    "M6-D5-M12": "20 + 35 + 45 = 100; C = 20 × 35 × 45; D = 100 : 3",
    "M6-D5-M13": "31 : 31 = 1; A = 31 × 31; D = 1 : 31",
}
DISPUTES = [
    ("Неоднозначность (исправлено в пилоте)", "M01 в пакете C: варианты A «Yog‘in va harorat» и B «Harorat va yog‘in» — одна и та же пара в разном порядке; ученик, выбравший A, оспорит ключ. В пилоте вопрос привязан к правой оси R-M6-01 и спрашивает один показатель."),
    ("Рисунок не нужен для ответа (исправлено)", "M11 в пакете C давал январь 0,27 °C и июль 28,88 °C прямо в условии. Теперь самый тёплый и самый холодный месяц нужно найти по рисунку или таблице; дистрактор A ловит выбор декабря."),
    ("Синтетические числа заменены источником", "M04: вместо 1,4 мм/день × 30 используется январская величина из NASA POWER (1,48 × 31 = 45,88), которая совпадает со столбцом января на R-M6-01. Проверьте формулировку «taxminan»."),
    ("Это не станция", "Все значения — ячейка реанализа MERRA-2 (41,30° с. ш.; 69,24° в. д.), 1991–2020, а не метеостанция Ташкента. Амплитуда 28,61 °C и годовая сумма ≈ 401,6 мм могут расходиться с учебником и станционными нормами — не сравнивать без оговорки."),
    ("Пересчёт осадков", "Месячные мм = мм/день × среднее число дней месяца; февраль = 28,27 дня (8 високосных лет из 30). «Qish» на R-M6-02 = XII + I + II многолетних средних, а не одна конкретная зима."),
    ("Обозначение месяцев", "M06 говорит о метках I–XII, а ось R-M6-01 подписана 1–12. Ошибки ключа нет, но нотацию стоит выровнять."),
    ("Легенда", "Исходный PNG без легенды: столбцы и линия различаются только подписями осей и цветом. Мобильная SVG-версия в пилоте добавляет легенду; для печати и экзамена стоит перерисовать PNG с легендой."),
    ("Уровни и тип", "Kognitiv daraja (bilish / qo‘llash / mulohaza) и тип Y1/Y2/Y3 — авторская разметка пакета C, независимо не калибровались. M03 — отрицательная формулировка («nimani bermaydi»)."),
    ("Язык", "Новые формулировки M01, M04, M11 и все переписанные объяснения ошибок требуют вычитки носителем узбекского языка."),
    ("Пересечение с экзаменом", "Реальные варианты используют тот же R-M6-01: RM-B-34 (сопоставить I, VII, VIII с 0,27 / 28,88 / 27,34 °C) и RM-A-33 (самый тёплый и самый сухой месяц) — ученик видит эти значения в M11 и в таблице урока. RM-A-35 по смыслу совпадает с M03, RM-C-35 — с M04/M13 (параллельные формы). Рекомендация: в Real mock использовать другую станцию или другой рисунок."),
    ("Статус проверки", "Ключи 7 вычислительных заданий пересчитаны скриптом verify_keys.py по исходным данным; 8 смысловых заданий проверены логически и требуют подтверждения преподавателем. Отметка verified_by в локальной базе — технический аккаунт, не экспертиза."),
]


def img_tag(name: str, alt: str) -> str:
    data = base64.b64encode((IMG / name).read_bytes()).decode()
    return f'<img src="data:image/png;base64,{data}" alt="{html.escape(alt)}">'


def esc(s: str) -> str:
    return html.escape(s or "")


def item_html(n: int, it: dict) -> str:
    opts = "".join(
        f'<li class="{"key" if o["code"] == it["key"] else ""}"><b>{o["code"]}.</b> {esc(o["text"])}'
        + ("" if o["code"] == it["key"] else f'<span class="why">Ошибка: {esc(it["wrong"][o["code"]])}</span>')
        + "</li>"
        for o in it["options"]
    )
    check = RECOMPUTED.get(it["source_id"])
    verify = f"<p class=\"meta\"><b>Пересчёт:</b> {esc(check)}</p>" if check else "<p class=\"meta\"><b>Проверка:</b> смысловая — подтвердить преподавателю.</p>"
    change = ""
    if it["original"]:
        o = it["original"]
        fields = ", ".join(it["changed_in_pilot"])
        orig = "" if it["change_reason"] is None else (
            f'<p class="orig"><b>Причина:</b> {esc(it["change_reason"])}</p>'
            f'<p class="orig"><b>Было в C:</b> {esc(o["stem"])}<br>{esc(o["options"]).replace(chr(10), " · ")} — ключ {esc(o["key"])}</p>'
        )
        change = f'<div class="change"><p class="meta"><b>Изменено в пилоте:</b> {esc(fields)}</p>{orig}</div>'
    return f"""
<article class="item">
  <h3>{n}. {esc(it["source_id"])} <span class="tag">{esc(it["type"])} · {esc(it["cognitive"])} · {esc(it["set"])}{" · " + esc(it["figure"]) if it["figure"] else ""}</span></h3>
  <p class="stem">{esc(it["stem"])}</p>
  <ol class="opts">{opts}</ol>
  <p><b>Ключ: {esc(it["key"])}.</b> {esc(it["rationale"])}</p>
  {verify}
  <p class="meta"><b>Источник:</b> {esc(it["source"])}</p>
  {change}
</article>"""


def table_html() -> str:
    rows = "".join(
        f"<tr><td>{r['month']}</td><td>{r['temperature_c']:.2f}</td><td>{r['precip_mm_per_day']:.2f}</td>"
        f"<td>{r['days']:.2f}</td><td>{r['precip_mm']:.2f}</td></tr>".replace(".", ",")
        for r in SRC["climate"]
    )
    seas = " · ".join(f"{s['season']} {s['precip_mm']:.2f} мм".replace(".", ",") for s in SRC["seasonal"])
    return f"""<table><thead><tr><th>Месяц</th><th>T2M, °C</th><th>мм/день</th><th>дней</th><th>мм за месяц</th></tr></thead>
<tbody>{rows}</tbody></table><p class="meta">Сезоны (R-M6-02): {seas}. Годовая сумма ≈ 401,64 мм; среднегодовая T2M (ANN) {str(SRC['dataSource']['annual_mean_temperature_c']).replace('.', ',')} °C.</p>"""


def main() -> None:
    out = Path(sys.argv[1])
    ds = SRC["dataSource"]
    body = "".join(item_html(i + 1, it) for i, it in enumerate(SRC["items"]))
    disputes = "".join(f"<li><b>{esc(t)}.</b> {esc(d)}</li>" for t, d in DISPUTES)
    keys = " ".join(f"{i + 1}–{it['key']}" for i, it in enumerate(SRC["items"]))
    page = f"""<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>M6-D5 лист преподавателя</title>
<style>
:root {{ --ink:#1c2321; --muted:#5b6662; --line:#d9dfdc; --key:#e7f6ee; --keyline:#1f8a55; --warn:#fff6e0; --bad:#b4232a; --bg:#ffffff; }}
@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{ --ink:#e8ecea; --muted:#a3aeaa; --line:#36403d; --key:#123526; --keyline:#4cc488; --warn:#3a3016; --bad:#ff7b80; --bg:#151a19; }} }}
body {{ background:var(--bg); color:var(--ink); font:15px/1.55 "Segoe UI", system-ui, sans-serif; max-width:860px; margin:0 auto; padding:24px 16px 64px; }}
h1 {{ font-size:26px; margin:0 0 4px; }} h2 {{ font-size:19px; margin:32px 0 10px; border-bottom:2px solid var(--ink); padding-bottom:4px; }}
h3 {{ font-size:16px; margin:0 0 6px; }} .tag {{ font-weight:400; color:var(--muted); font-size:13px; }}
.lead {{ color:var(--muted); margin:0 0 4px; }} .status {{ background:var(--warn); padding:10px 12px; border-radius:6px; }}
img {{ max-width:100%; height:auto; border:1px solid var(--line); border-radius:4px; background:#fff; }}
table {{ border-collapse:collapse; width:100%; font-variant-numeric:tabular-nums; font-size:14px; }}
th, td {{ border-bottom:1px solid var(--line); padding:4px 8px; text-align:right; }} th:first-child, td:first-child {{ text-align:left; }}
.item {{ border:1px solid var(--line); border-radius:8px; padding:12px 14px; margin:12px 0; break-inside:avoid; }}
.stem {{ font-weight:600; }} .opts {{ list-style:none; padding:0; margin:6px 0; }}
.opts li {{ padding:4px 8px; border-left:3px solid transparent; }} .opts li.key {{ background:var(--key); border-left-color:var(--keyline); }}
.why {{ display:block; color:var(--bad); font-size:13.5px; }} .meta {{ color:var(--muted); font-size:13.5px; margin:4px 0; }}
.change {{ background:var(--warn); border-radius:6px; padding:6px 10px; margin-top:6px; }} .orig {{ font-size:13.5px; margin:4px 0; }}
.keys {{ font-family:ui-monospace, monospace; }}
@media print {{ body {{ max-width:none; }} h2 {{ break-after:avoid; }} }}
</style></head><body>
<h1>M6-D5 · Klimatogramma, jadval va diagramma</h1>
<p class="lead">Лист преподавателя · пилот Nur Academy, курс «Geografiya attestatsiyasi» · пакет C ({esc(SRC['package_sha256'][:12])}…) · 21.11.2026</p>
<p class="status"><b>Статус:</b> черновик. Ключи вычислительных заданий пересчитаны по данным; предметная и психометрическая экспертиза не проводилась. Документ содержит ключи — только для преподавателей.</p>

<h2>Ключи</h2><p class="keys">{keys}</p>

<h2>Рисунки и источник</h2>
<p><b>R-M6-01.</b> Климатограмма: столбцы — осадки, мм (левая ось); линия — средняя температура, °C (правая ось).</p>
{img_tag("R-M6-01.png", "R-M6-01 klimatogramma")}
<p><b>R-M6-02.</b> Сезонные осадки, мм.</p>
{img_tag("R-M6-02.png", "R-M6-02 mavsumiy yog‘in")}
<p><b>Источник данных:</b> {esc(ds['name'])}; точка {ds['point']['lat']}° с. ш., {ds['point']['lon']}° в. д.; параметры T2M (°C) и PRECTOTCORR (мм/день). <a href="{esc(ds['url'])}">{esc(ds['url'])}</a>. Таблица и рисунок построены из ответа API без изменений; осадки за месяц — производная величина.</p>
{table_html()}

<h2>Задания (15)</h2>{body}

<h2>Спорные места</h2><ol>{disputes}</ol>
</body></html>
"""
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page, encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
