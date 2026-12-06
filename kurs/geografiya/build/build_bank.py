# -*- coding: utf-8 -*-
"""Savollar bankini yig'ish, tekshirish va Excelga chiqarish.

Ishga tushirish:  python3 build/build_bank.py
Natija: 04_Savollar_banki.xlsx, 04_Savollar_banki.json, build/tekshiruv.txt
"""
import glob, json, os, random, re, sys, unicodedata
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from parse_bank import parse_file
from reja import LESSONS, SECTIONS

LESSON_IDS = [l[0] for l in LESSONS]
LETTERS = 'ABCD'
REAL_QUOTA = {s: SECTIONS[s][1] for s in SECTIONS}
REAL_COG = {'bilish': 8, 'qo‘llash': 35, 'mulohaza': 7}

problems = []


def warn(msg):
    problems.append(msg)


def norm(s):
    s = unicodedata.normalize('NFKC', s.lower())
    s = s.replace('−', ' minus ').replace('-', ' minus ').replace('+', ' plus ')
    return re.sub(r'[^0-9a-z‘’ʻʼ]+', ' ', s).strip()


def load():
    items = []
    for path in sorted(glob.glob(os.path.join(ROOT, 'bank', '*.txt'))):
        items.extend(parse_file(path))
    return items


def arrange(items):
    """To'g'ri javob o'rnini A–D bo'yicha tekis taqsimlash (deterministik)."""
    groups = defaultdict(list)
    for it in items:
        groups[(it['pool'], it['variant'] if it['pool'] != 'Mashq' else it['lesson'])].append(it)
    for key, grp in groups.items():
        rnd = random.Random('|'.join(key))
        slots = [LETTERS[i % 4] for i in range(len(grp))]
        rnd.shuffle(slots)
        for it, slot in zip(grp, slots):
            wrong = list(it['wrong'])
            rnd.shuffle(wrong)
            opts = []
            ci = LETTERS.index(slot)
            for i in range(4):
                if i == ci:
                    opts.append((it['correct'], None))
                else:
                    opts.append(wrong.pop(0))
            it['options'] = [o[0] for o in opts]
            it['answer'] = slot
            it['wrong_expl'] = {LETTERS[i]: o[1] for i, o in enumerate(opts) if o[1]}


def validate(items):
    ids = Counter(it['id'] for it in items)
    for k, v in ids.items():
        if v > 1:
            warn(f'Takroriy ID: {k}')
    seen_stem = {}
    for it in items:
        q = it['id']
        if it['type'] not in ('Y1', 'Y2', 'Y3'):
            warn(f'{q}: tur {it["type"]}')
        if not it['correct'] or len(it['wrong']) != 3:
            warn(f'{q}: variantlar soni noto‘g‘ri ({1 if it["correct"] else 0}+{len(it["wrong"])})')
        if not it['explain']:
            warn(f'{q}: izoh yo‘q')
        if it['lesson'] not in LESSON_IDS:
            warn(f'{q}: dars ID noma’lum {it["lesson"]}')
        if not it.get('section'):
            warn(f'{q}: bo‘lim aniqlanmadi')
        opts = [it['correct']] + [w[0] for w in it['wrong']]
        if len(set(norm(o) for o in opts)) < 4:
            warn(f'{q}: bir xil variantlar')
        for o in opts:
            if re.search(r'\b(hammasi|barchasi) to‘g‘ri\b', o.lower()):
                warn(f'{q}: «hammasi to‘g‘ri» varianti')
        txt = ' '.join([it['stem'], it['explain']] + opts + [w[1] for w in it['wrong']])
        if re.search(r'[Ѐ-ӿ]', txt):
            warn(f'{q}: kirill harfi bor')
        if re.search(r"[a-z]['`]", txt.replace('’', '')):
            warn(f'{q}: oddiy apostrof (o‘/g‘ o‘rniga)')
        key = norm(it['stem'])
        if key in seen_stem and seen_stem[key] != it['id']:
            other = seen_stem[key]
            warn(f'Bir xil savol matni: {other} va {q}')
        seen_stem[key] = q
    # pullar kesishmasligi
    by_pool = defaultdict(set)
    for it in items:
        by_pool[it['pool']].add(norm(it['stem']))
    pools = list(by_pool)
    for i in range(len(pools)):
        for j in range(i + 1, len(pools)):
            inter = by_pool[pools[i]] & by_pool[pools[j]]
            if inter:
                warn(f'Pullar kesishadi: {pools[i]} ∩ {pools[j]}: {len(inter)} ta')


def report(items):
    out = []
    pools = Counter(it['pool'] for it in items)
    out.append(f'Jami topshiriqlar: {len(items)}  {dict(pools)}')
    # Real mock
    for v in sorted({it['variant'] for it in items if it['pool'] == 'Real mock'}):
        R = [it for it in items if it['pool'] == 'Real mock' and it['variant'] == v]
        sec = Counter(it['section'] for it in R)
        cog = Counter(it['cog'] for it in R)
        typ = Counter(it['type'] for it in R)
        ans = Counter(it['answer'] for it in R)
        ok_sec = all(sec.get(s, 0) == REAL_QUOTA[s] for s in REAL_QUOTA)
        ok_cog = all(cog.get(c, 0) == REAL_COG[c] for c in REAL_COG)
        out.append(f'Real mock {v}: {len(R)} ta | bo‘limlar {dict(sorted(sec.items()))} {"OK" if ok_sec else "XATO"} | '
                   f'kognitiv {dict(cog)} {"OK" if ok_cog else "XATO"} | turlar {dict(typ)} | javoblar {dict(sorted(ans.items()))}')
        if len(R) != 50 or not ok_sec or not ok_cog:
            warn(f'Real mock {v} spetsifikatsiyaga mos emas')
    for v in sorted({it['variant'] for it in items if it['pool'] == 'Oddiy mock'}):
        O = [it for it in items if it['pool'] == 'Oddiy mock' and it['variant'] == v]
        cog = Counter(it['cog'] for it in O)
        out.append(f'Oddiy mock {v}: {len(O)} ta | bo‘limlar {dict(sorted(Counter(it["section"] for it in O).items()))} | '
                   f'kognitiv {dict(cog)} | turlar {dict(Counter(it["type"] for it in O))} | javoblar {dict(sorted(Counter(it["answer"] for it in O).items()))}')
        if not 20 <= len(O) <= 25:
            warn(f'Oddiy mock {v}: soni {len(O)}')
    M = [it for it in items if it['pool'] == 'Mashq']
    per_lesson = Counter(it['lesson'] for it in M)
    for l in LESSON_IDS:
        n = per_lesson.get(l, 0)
        if not 10 <= n <= 15:
            warn(f'Mashq {l}: {n} ta (10–15 kerak)')
    cog = Counter(it['cog'] for it in M)
    tot = max(1, len(M))
    out.append('Mashq: ' + ', '.join(f'{k} {v} ({v * 100 // tot}%)' for k, v in cog.items()) +
               f' | turlar {dict(Counter(it["type"] for it in M))} | javoblar {dict(sorted(Counter(it["answer"] for it in M).items()))}')
    out.append(f'Darslar bo‘yicha mashq: {dict(per_lesson)}')
    return out


def write_excel(items, path):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill
    wb = Workbook()
    ws = wb.active
    ws.title = 'Savollar'
    head = ['ID', 'Pul', 'Variant', 'Spetsifikatsiya bo‘limi', 'Modul ID', 'Dars ID', 'Mavzu', 'Turi',
            'Kognitiv daraja', 'Savol', 'A', 'B', 'C', 'D', 'To‘g‘ri javob', 'Izoh', 'Xato javoblar izohi',
            'Qayta o‘qish uchun', 'Rasm ID']
    ws.append(head)
    for c in ws[1]:
        c.font = Font(bold=True, color='FFFFFF')
        c.fill = PatternFill('solid', fgColor='0E5446')
        c.alignment = Alignment(wrap_text=True, vertical='center')
    order = {'Real mock': 0, 'Oddiy mock': 1, 'Mashq': 2}
    for it in sorted(items, key=lambda x: (order[x['pool']], x['variant'], x['id'])):
        wexp = '\n'.join(f'{k}) {v}' for k, v in sorted(it['wrong_expl'].items()))
        ws.append([it['id'], it['pool'], it['variant'], it['section'], it['module'], it['lesson'], it['topic'],
                   it['type'], it['cog'], it['stem'], *it['options'], it['answer'], it['explain'], wexp,
                   it['lesson'], it['img']])
    widths = [12, 11, 9, 9, 8, 9, 24, 6, 11, 60, 30, 30, 30, 30, 8, 50, 70, 10, 8]
    for i, w in enumerate(widths):
        ws.column_dimensions[chr(65 + i)].width = w
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment = Alignment(wrap_text=True, vertical='top')
    ws.freeze_panes = 'B2'
    ws.auto_filter.ref = ws.dimensions
    # Taqsimot varag'i
    ws2 = wb.create_sheet('Taqsimot')
    ws2.append(['Pul', 'Variant', 'Bo‘lim', 'Bilish', 'Qo‘llash', 'Mulohaza', 'Y1', 'Y2', 'Y3', 'Jami'])
    agg = defaultdict(Counter)
    for it in items:
        k = (it['pool'], it['variant'] if it['pool'] != 'Mashq' else '—', it['section'])
        agg[k][it['cog']] += 1
        agg[k][it['type']] += 1
        agg[k]['n'] += 1
    for k in sorted(agg, key=lambda x: (order[x[0]], x[1], x[2])):
        c = agg[k]
        ws2.append([*k, c['bilish'], c['qo‘llash'], c['mulohaza'], c['Y1'], c['Y2'], c['Y3'], c['n']])
    wb.save(path)


def main():
    items = load()
    validate(items)
    arrange(items)
    lines = report(items)
    lines.append('')
    lines.append(f'Muammolar: {len(problems)}')
    lines.extend(problems)
    txt = '\n'.join(lines)
    print(txt)
    with open(os.path.join(HERE, 'tekshiruv.txt'), 'w', encoding='utf-8') as f:
        f.write(txt + '\n')
    write_excel(items, os.path.join(ROOT, '04_Savollar_banki.xlsx'))
    with open(os.path.join(ROOT, '04_Savollar_banki.json'), 'w', encoding='utf-8') as f:
        json.dump([{k: v for k, v in it.items() if k not in ('wrong', 'correct', 'src')} for it in items],
                  f, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
