/** Turns a question_keys.key of any question type into the text a teacher would read. */
export interface QuestionOption {
  text?: string;
}

function optionText(option: unknown): string {
  return typeof option === 'object' && option !== null ? String((option as QuestionOption).text ?? '') : String(option ?? '');
}

export function optionTexts(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.map(optionText) : [];
}

// deno-lint-ignore no-explicit-any
export function correctAnswerText(key: any, rawOptions: unknown): string {
  const options = Array.isArray(rawOptions) ? rawOptions : [];
  if (key) {
    if (typeof key.correct_index === 'number') return optionText(options[key.correct_index]) || String(key.correct_text ?? '');
    if (key.expected_answer ?? key.correct_text) return String(key.expected_answer ?? key.correct_text);
    if (key.correct_pairs) return Object.entries(key.correct_pairs).map(([a, b]) => `${a} – ${b}`).join('; ');
    if (Array.isArray(key.correct_order)) return key.correct_order.join(', ');
  }
  // Rows from before the key vault still mark the option itself.
  // deno-lint-ignore no-explicit-any
  return optionText(options.find((o: any) => typeof o === 'object' && o?.is_correct) ?? '');
}
