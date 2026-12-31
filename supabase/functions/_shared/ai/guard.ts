/** Checks every model answer before a learner sees it. A failed check means the no-model text is shown. */

/** One spelling for matching: Latin Uzbek writes the same letters with several apostrophes. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ʻʼ‘’`´']/g, "'")
    .replace(/[^\p{L}\p{N}'.,+-]+/gu, ' ')
    .replace(/(^|\s)[.,+-]+|[.,]+(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function containsPhrase(haystack: string, phrase: string): boolean {
  const p = normalize(phrase);
  if (!p) return false;
  // Uzbek adds suffixes to the end of a word, so only the start has to be a word boundary;
  // a number must match whole ("8" is not inside "18" or "80").
  const text = ` ${normalize(haystack)} `;
  if (/^[\d.,+-]+$/.test(p)) return text.includes(` ${p} `) || new RegExp(` ${p.replace(/[.+]/g, '\\$&')}[-'\\p{L}]`, 'u').test(text);
  return text.includes(` ${p}`);
}

const OPTION_LETTER = /(^|[\s(«"“])([a-d])(\)|\s*-?\s*(variant|javob|band))/iu;

/** Does a hint give the answer away: by its text, or by its letter? */
export function leaksAnswer(hint: string, correctText: string, questionText: string): boolean {
  if (OPTION_LETTER.test(hint)) return true;
  if (!correctText) return false;
  // A phrase the question itself uses reveals nothing.
  if (containsPhrase(questionText, correctText)) return false;
  return containsPhrase(hint, correctText);
}

/** Cyrillic or another script in more than a stray word: the answer is not in Latin Uzbek. */
export function isLatinUzbek(text: string): boolean {
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  if (letters === 0) return false;
  const latin = text.match(/\p{Script=Latin}|[ʻʼ]/gu)?.length ?? 0;
  return latin / letters > 0.9;
}

/** The pages print plain text: drop Markdown marks and any reasoning tags. */
export function toPlainText(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/^\s*[*•]\s+/gm, '- ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
