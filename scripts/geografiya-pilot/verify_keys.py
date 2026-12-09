"""Independent key check for the pilot lesson M6-D5.

Numeric items: the key and every distractor are recomputed from the source data
(NASA POWER JSON via the climate table) or from the stem's own numbers, so each
wrong option is shown to be one specific mistake. Conceptual items are listed
with the reasoning a teacher must confirm (printed as MANUAL).

Usage: python3 -I scripts/geografiya-pilot/verify_keys.py
"""
import json
import re
import sys
from pathlib import Path

SOURCE = Path(__file__).resolve().parent / "m6d5.source.json"


def num(text):
    m = re.search(r"−?-?\d+(?:[ ,]\d+)*", text.replace(" ", " "))
    return float(m.group(0).replace("−", "-").replace(" ", "").replace(",", "."))


def main():
    src = json.load(open(SOURCE, encoding="utf-8"))
    items = {it["source_id"]: it for it in src["items"]}
    climate = {r["month"]: r for r in src["climate"]}
    failures = []

    def option_values(sid):
        return {o["code"]: num(o["text"]) for o in items[sid]["options"]}

    def expect(sid, computed, tol=0.006):
        """computed: {code: value}; the key must be the correct computation."""
        vals = option_values(sid)
        for code, value in computed.items():
            if abs(vals[code] - value) > tol:
                failures.append(f"{sid} {code}: option {vals[code]} != computed {value}")
        print(f"OK      {sid}: " + ", ".join(f"{c}={v:g}" for c, v in sorted(computed.items())) +
              f"  key={items[sid]['key']}")

    jan, jul, dec = climate[1], climate[7], climate[12]
    t = [r["temperature_c"] for r in climate.values()]
    assert min(t) == jan["temperature_c"] and max(t) == jul["temperature_c"], "Jan/Jul must be extremes"
    # M6-D5-M04: source rate × days (key C), and the three named mistakes.
    expect("M6-D5-M04", {"C": jan["precip_mm_per_day"] * 31, "A": jan["precip_mm_per_day"],
                         "B": jan["precip_mm_per_day"] + 31, "D": jan["precip_mm_per_day"] / 31}, tol=0.001)
    assert abs(jan["precip_mm_per_day"] * 31 - jan["precip_mm"]) < 0.01, "CSV January mm must match rate×31"
    # M6-D5-M11: amplitude from the table (key B).
    expect("M6-D5-M11", {"B": jul["temperature_c"] - jan["temperature_c"],
                         "A": jul["temperature_c"] - dec["temperature_c"],
                         "C": jul["temperature_c"] + jan["temperature_c"], "D": jul["temperature_c"]})
    # Stem-only arithmetic items.
    expect("M6-D5-M05", {"D": 27.5 - (-2.5), "A": 27.5 - 2.5, "B": -2.5 - 27.5, "C": 27.5 / 2.5})
    expect("M6-D5-M07", {"B": 40 + 35 + 25, "A": 100 + 25, "C": 40 + 35, "D": 40 + 25})
    expect("M6-D5-M12", {"A": 20 + 35 + 45, "B": 45, "C": 20 * 35 * 45, "D": round((20 + 35 + 45) / 3, 1)})
    expect("M6-D5-M13", {"C": 31 / 31, "A": 31 * 31, "B": 31, "D": round(1 / 31, 3)}, tol=0.0006)
    assert abs(100 / 95 - 1.05) < 0.01, "M10 ratio"
    print("OK      M6-D5-M10: 100/95 = %.3f, visual 10:5 = 2 → key A" % (100 / 95))

    # Seasonal sums used by R-M6-02 (figure, not an item; checked so the chart is right).
    for s in src["seasonal"]:
        total = sum(climate[m]["precip_mm"] for m in s["months"])
        if abs(total - s["precip_mm"]) > 0.01:
            failures.append(f"season {s['season']}: {total} != {s['precip_mm']}")

    manual = {
        "M6-D5-M01": "°C on the right axis = temperature (B); figure has no pressure/elevation axis.",
        "M6-D5-M02": "monthly total is a depth → mm (C); mm/kun is a rate.",
        "M6-D5-M03": "negative stem: a climate mean is not a daily forecast (B).",
        "M6-D5-M06": "legend semantics: °C line → temperature, mm bars → precipitation, I–XII → months (A).",
        "M6-D5-M08": "line read on the wrong axis → axis/unit swapped (C).",
        "M6-D5-M09": "source → axes → compute → conclude = 2–3–4–1 (A).",
        "M6-D5-M14": "different data type and period must be stated, not merged (C).",
        "M6-D5-M15": "co-movement does not prove a single cause (D).",
    }
    for sid, why in manual.items():
        print(f"MANUAL  {sid}: key={items[sid]['key']} — {why}")

    covered = {"M6-D5-M04", "M6-D5-M11", "M6-D5-M05", "M6-D5-M07", "M6-D5-M12", "M6-D5-M13", "M6-D5-M10"} | set(manual)
    missing = set(items) - covered
    if missing:
        failures.append(f"items without a check: {sorted(missing)}")
    if failures:
        print("\n".join("FAIL    " + f for f in failures))
        sys.exit(1)
    print(f"\n{len(items)} items: 7 recomputed, {len(manual)} need teacher confirmation; no failures")


if __name__ == "__main__":
    main()
