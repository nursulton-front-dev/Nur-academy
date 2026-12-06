# -*- coding: utf-8 -*-
"""Savollar bankini muallif formatidan o'qish.

Muallif formati (bitta .txt faylda bir nechta topshiriq):

    @pool Mashq            # yoki: Real mock / Oddiy mock
    @variant M1-D1         # Real: A/B/C; Oddiy: O1..O4; Mashq: dars ID
    @lesson M1-D1          # (ixtiyoriy) keyingi topshiriqlar uchun dars ID

    ## M1-D1-01 | Y1 | q | Mavzu nomi | R-08      <- ID | tur | daraja(b/q/m) | mavzu | rasm(ixtiyoriy) | dars(ixtiyoriy)
    Savol matni (bir necha qator bo'lishi mumkin)
    + to'g'ri variant
    - noto'g'ri variant :: nima uchun noto'g'ri va qanday xato tushuncha
    - ...
    - ...
    = To'g'ri javob izohi

To'g'ri variant muallif faylida birinchi yoziladi; yig'ish skripti variantlarni
deterministik aralashtirib, to'g'ri javob o'rnini A/B/C/D bo'ylab tekis taqsimlaydi.
"""
import re
from reja import LESSONS

LESSON_SEC = {l[0]: l[2] for l in LESSONS}
LESSON_MOD = {l[0]: l[0].split('-')[0] for l in LESSONS}
COG = {'b': 'bilish', 'q': 'qo‘llash', 'm': 'mulohaza'}


def parse_file(path):
    items, cur = [], None
    pool = variant = lesson = None
    with open(path, encoding='utf-8') as f:
        lines = f.read().split('\n')

    def close():
        if cur:
            cur['stem'] = '\n'.join(cur['stem_lines']).strip()
            del cur['stem_lines']
            items.append(cur)

    for raw in lines:
        line = raw.rstrip()
        if not line.strip():
            continue
        if line.startswith('@pool '):
            pool = line[6:].strip(); continue
        if line.startswith('@variant '):
            variant = line[9:].strip(); continue
        if line.startswith('@lesson '):
            lesson = line[8:].strip(); continue
        if line.startswith('## '):
            close()
            parts = [p.strip() for p in line[3:].split('|')]
            qid, qtype, cog, topic = parts[0], parts[1], parts[2], parts[3]
            img = parts[4] if len(parts) > 4 and parts[4] else ''
            les = parts[5] if len(parts) > 5 and parts[5] else lesson
            sec_override = int(parts[6]) if len(parts) > 6 and parts[6] else None
            cur = {'id': qid, 'pool': pool, 'variant': variant, 'lesson': les, 'sec_override': sec_override,
                   'type': qtype, 'cog': COG[cog], 'topic': topic, 'img': img,
                   'stem_lines': [], 'correct': None, 'wrong': [], 'explain': '',
                   'src': path}
            continue
        if cur is None:
            continue
        if line.startswith('+ '):
            cur['correct'] = line[2:].strip()
        elif line.startswith('- '):
            body = line[2:]
            if '::' not in body:
                raise ValueError(f"{cur['id']}: noto'g'ri variantda '::' izoh yo'q: {body}")
            opt, why = body.split('::', 1)
            cur['wrong'].append((opt.strip(), why.strip()))
        elif line.startswith('= '):
            cur['explain'] = line[2:].strip()
        else:
            cur['stem_lines'].append(line)
    close()
    for it in items:
        it['section'] = it.pop('sec_override') or LESSON_SEC.get(it['lesson'])
        it['module'] = LESSON_MOD.get(it['lesson'])
    return items
