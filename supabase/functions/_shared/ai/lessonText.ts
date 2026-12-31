/** Splits a lesson into numbered passages and picks the ones a question is about. */
import { normalize } from './guard.ts';

export interface Passage {
  /** 1-based number the model cites as [n]. */
  n: number;
  title: string;
  text: string;
}

export interface LessonSection {
  title: string;
  text: string;
}

const PASSAGE_CHARS = 900;
/** A lesson up to this size is sent whole; a longer one is narrowed to the best passages. */
const CONTEXT_CHARS = 9000;

export function toPassages(sections: LessonSection[]): Passage[] {
  const out: Passage[] = [];
  for (const section of sections) {
    let title = section.title.trim();
    let buffer = '';
    const flush = () => {
      const text = buffer.trim();
      if (text) out.push({ n: out.length + 1, title, text });
      buffer = '';
    };
    for (const paragraph of section.text.split(/\n{2,}/)) {
      const heading = /^#{1,6}\s+(.+?)\s*$/m.exec(paragraph.trim());
      if (heading && paragraph.trim().startsWith('#')) {
        flush();
        title = heading[1].replace(/[*_`]/g, '').trim();
        const rest = paragraph.trim().split('\n').slice(1).join('\n');
        if (rest.trim()) buffer = rest;
        continue;
      }
      if (buffer && buffer.length + paragraph.length > PASSAGE_CHARS) flush();
      buffer += (buffer ? '\n\n' : '') + paragraph;
    }
    flush();
  }
  return out;
}

/** Uzbek is agglutinative: comparing word beginnings catches "daryoning", "daryolari", "daryo". */
function stems(text: string): string[] {
  return normalize(text)
    .split(/[\s.,+-]+/)
    .filter((w) => w.length > 3)
    .map((w) => w.slice(0, 5));
}

export function pickPassages(passages: Passage[], question: string): Passage[] {
  const total = passages.reduce((sum, p) => sum + p.text.length, 0);
  if (total <= CONTEXT_CHARS) return passages;

  const wanted = new Set(stems(question));
  const scored = passages.map((p) => {
    const words = new Set(stems(`${p.title} ${p.title} ${p.text}`));
    let score = 0;
    wanted.forEach((w) => {
      if (words.has(w)) score += 1;
    });
    return { p, score };
  });
  // Ties keep lesson order, so a question with no match still gets the beginning of the lesson.
  scored.sort((a, b) => b.score - a.score || a.p.n - b.p.n);

  const picked: Passage[] = [];
  let used = 0;
  for (const { p } of scored) {
    if (used + p.text.length > CONTEXT_CHARS) continue;
    picked.push(p);
    used += p.text.length;
  }
  return picked.sort((a, b) => a.n - b.n);
}

/** Reads the [n] marks of an answer; numbers that were never sent are dropped. */
export function readCitations(answer: string, sent: Passage[]): { text: string; cited: Passage[] } {
  const byNumber = new Map(sent.map((p) => [p.n, p]));
  const cited = new Map<number, Passage>();
  const text = answer
    .replace(/\s*[\[【](\d+(?:\s*,\s*\d+)*)[^\]】\d]*[\]】]/g, (_, list: string) => {
      list.split(',').forEach((raw) => {
        const passage = byNumber.get(Number(raw));
        if (passage) cited.set(passage.n, passage);
      });
      return '';
    })
    .trim();
  return { text, cited: [...cited.values()].sort((a, b) => a.n - b.n) };
}
