import React from 'react';
import { Lightbulb, CheckCircle2, AlertTriangle, XCircle, Quote, ChevronDown, type LucideIcon } from 'lucide-react';

// Lightweight markdown renderer shared by lesson views (legacy + step-based).
// Styling is derived ENTIRELY from the markdown — no per-lesson
// hardcoding. Supports headings, lists (custom markers), tables (zebra),
// blockquotes-as-callouts (colored by emoji/marker), code, bold, inline code.

type CalloutVariant = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

const CALLOUTS: Record<CalloutVariant, { wrap: string; iconBg: string; icon: string; Icon: LucideIcon }> = {
  // Misol / 💡 → blue · ✅ → green · Eslatma / ⚠️ → amber · ❌ → red · else gray
  info: {
    wrap: 'tint-progress border-progress',
    iconBg: 'bg-progress',
    icon: 'text-surface',
    Icon: Lightbulb,
  },
  success: {
    wrap: 'tint-success-green border-success-green',
    iconBg: 'bg-success-green',
    icon: 'text-surface',
    Icon: CheckCircle2,
  },
  warning: {
    wrap: 'tint-gold-accent border-gold-accent',
    iconBg: 'bg-gold-accent',
    icon: 'text-surface',
    Icon: AlertTriangle,
  },
  danger: {
    wrap: 'tint-error-red border-error-red',
    iconBg: 'bg-error-red',
    icon: 'text-surface',
    Icon: XCircle,
  },
  neutral: {
    wrap: 'bg-surface-muted dark:bg-white/5 border-border-card',
    iconBg: 'bg-text-secondary/15',
    icon: 'text-text-secondary',
    Icon: Quote,
  },
};

const EMOJI_PREFIX = /^(\u{1F4A1}|✅|⚠️?|❌)\s*/u;

function stripEmoji(text: string): string {
  return text.replace(EMOJI_PREFIX, '');
}

// The callout color is decided by the first line's leading emoji or word marker.
function classifyQuote(firstLine: string): { variant: CalloutVariant; firstCleaned: string } {
  const t = firstLine.trim();
  if (/^\u{1F4A1}/u.test(t) || /^misol[:\s]/i.test(t)) return { variant: 'info', firstCleaned: stripEmoji(t) };
  if (/^✅/u.test(t)) return { variant: 'success', firstCleaned: stripEmoji(t) };
  if (/^⚠/u.test(t) || /^eslatma[:\s]/i.test(t)) return { variant: 'warning', firstCleaned: stripEmoji(t) };
  if (/^❌/u.test(t)) return { variant: 'danger', firstCleaned: stripEmoji(t) };
  return { variant: 'neutral', firstCleaned: t };
}

export function renderMarkdown(content: string) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];

  let currentList: { type: 'ul' | 'ol'; items: string[] } | null = null;
  let currentTable: { headers: string[]; rows: string[][] } | null = null;
  let currentQuote: string[] = [];
  let currentCodeBlock: { lang: string; lines: string[] } | null = null;

  const renderInline = (text: string): React.ReactNode => {
    const boldParts = text.split('**');
    const boldNodes = boldParts.map((part, i) => {
      const isBold = i % 2 !== 0;
      const codeParts = part.split('`');
      const codeNodes = codeParts.map((subPart, j) => {
        const isCode = j % 2 !== 0;
        if (isCode) {
          return (
            <code
              key={j}
              className="bg-primary-bg/80 border border-border-card text-progress px-1.5 py-0.5 rounded font-mono text-[0.85em]"
            >
              {subPart}
            </code>
          );
        }
        return subPart;
      });
      if (isBold) {
        return <strong key={i} className="font-bold text-text-primary">{codeNodes}</strong>;
      }
      return <span key={i}>{codeNodes}</span>;
    });
    return <>{boldNodes}</>;
  };

  const flushList = (key: string | number) => {
    if (!currentList) return null;
    const { type, items } = currentList;
    currentList = null;
    if (type === 'ul') {
      return (
        <ul key={key} className="my-4 space-y-3">
          {items.map((item, idx) => (
            <li key={idx} className="flex gap-3.5 text-text-secondary leading-relaxed text-base">
              <span className="mt-[0.65em] h-2 w-2 shrink-0 rotate-45 bg-anor dark:bg-zar" />
              <span className="min-w-0">{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
    }
    return (
      <ol key={key} className="my-4 space-y-3">
        {items.map((item, idx) => (
          <li key={idx} className="flex gap-3.5 text-text-secondary leading-relaxed text-base">
            <span className="shrink-0 mt-0.5 w-6 h-6 rounded-lg tint-progress text-progress text-xs font-extrabold flex items-center justify-center">
              {idx + 1}
            </span>
            <span className="min-w-0">{renderInline(item)}</span>
          </li>
        ))}
      </ol>
    );
  };

  const flushTable = (key: string | number) => {
    if (!currentTable) return null;
    const { headers, rows } = currentTable;
    currentTable = null;
    return (
      <div key={key} className="overflow-x-auto my-6 border border-border-card rounded-lg overflow-hidden">
        <table className="min-w-full text-sm border-collapse">
          <thead>
            <tr className="bg-baxmal">
              {headers.map((h, idx) => (
                <th
                  key={idx}
                  className="px-5 py-3.5 text-left text-sm font-bold text-[#fff6e3]"
                >
                  {renderInline(h)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className={`${rIdx % 2 === 1 ? 'bg-surface-muted dark:bg-white/[0.01]' : 'bg-surface'} hover:bg-progress/5 transition-colors`}
              >
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-5 py-4 text-text-secondary align-top border-b border-border-card/50">
                    {renderInline(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const flushQuote = (key: string | number) => {
    if (currentQuote.length === 0) return null;
    const { variant, firstCleaned } = classifyQuote(currentQuote[0]);
    const cfg = CALLOUTS[variant];
    const Icon = cfg.Icon;
    const bodyLines = [firstCleaned, ...currentQuote.slice(1)];
    currentQuote = [];
    return (
      <div key={key} className={`my-5 flex gap-4 rounded-lg border-l-4 p-5 ${cfg.wrap}`}>
        <div className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${cfg.iconBg} ${cfg.icon}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0 self-center space-y-2 text-sm sm:text-base leading-relaxed text-text-primary">
          {bodyLines.map((line, idx) => (
            <p key={idx}>{renderInline(line)}</p>
          ))}
        </div>
      </div>
    );
  };

  const flushCodeBlock = (key: string | number) => {
    if (!currentCodeBlock) return null;
    const code = currentCodeBlock.lines.join('\n');
    currentCodeBlock = null;
    return (
      <pre
        key={key}
        className="bg-baxmal-deep text-[#fff6e3] p-4 rounded-lg my-5 overflow-x-auto font-mono text-xs sm:text-sm leading-relaxed border border-border-card/30 shadow-inner"
      >
        <code>{code}</code>
      </pre>
    );
  };

  const flushBlocks = (i: number) => {
    if (currentList) elements.push(flushList(`l_${i}`));
    if (currentTable) elements.push(flushTable(`t_${i}`));
    if (currentQuote.length > 0) elements.push(flushQuote(`q_${i}`));
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.startsWith('```')) {
      if (currentCodeBlock) {
        elements.push(flushCodeBlock(`cb_${i}`));
      } else {
        flushBlocks(i);
        currentCodeBlock = { lang: line.substring(3).trim(), lines: [] };
      }
      continue;
    }

    if (currentCodeBlock) {
      currentCodeBlock.lines.push(lines[i]);
      continue;
    }

    if (line === '---' || line === '***') {
      flushBlocks(i);
      elements.push(<hr key={`hr_${i}`} className="border-t border-border-card/60 my-7" />);
      continue;
    }

    if (line.startsWith('#')) {
      flushBlocks(i);
      if (line.startsWith('# ')) {
        elements.push(
          <h1 key={`h1_${i}`} className="text-2xl sm:text-3xl font-display font-bold text-text-primary mt-8 mb-4 pb-2 border-b border-border-card/50 first:mt-0">
            {renderInline(line.substring(2))}
          </h1>
        );
      } else if (line.startsWith('## ')) {
        elements.push(
          <h2 key={`h2_${i}`} className="flex items-center gap-2.5 text-2xl sm:text-[28px] font-display font-bold text-text-primary mt-8 mb-3 first:mt-0">
            {renderInline(line.substring(3))}
          </h2>
        );
      } else if (line.startsWith('### ')) {
        elements.push(
          <h3 key={`h3_${i}`} className="text-xl sm:text-[22px] font-display font-bold text-text-primary mt-6 mb-2 first:mt-0">
            {renderInline(line.substring(4))}
          </h3>
        );
      } else if (line.startsWith('#### ')) {
        elements.push(
          <h4 key={`h4_${i}`} className="text-base sm:text-lg font-display font-semibold text-text-primary mt-4 mb-2 first:mt-0">
            {renderInline(line.substring(5))}
          </h4>
        );
      }
      continue;
    }

    if (line.startsWith('>')) {
      if (currentList) elements.push(flushList(`l_${i}`));
      if (currentTable) elements.push(flushTable(`t_${i}`));
      currentQuote.push(line.substring(1).trim());
      continue;
    }

    const isUl = line.startsWith('* ') || line.startsWith('- ');
    const isOl = /^\d+\.\s/.test(line);

    if (isUl || isOl) {
      if (currentTable) elements.push(flushTable(`t_${i}`));
      if (currentQuote.length > 0) elements.push(flushQuote(`q_${i}`));

      const type = isUl ? 'ul' : 'ol';
      const itemText = isUl ? line.substring(2).trim() : line.replace(/^\d+\.\s/, '').trim();

      if (currentList && currentList.type === type) {
        currentList.items.push(itemText);
      } else {
        if (currentList) elements.push(flushList(`l_${i}`));
        currentList = { type, items: [itemText] };
      }
      continue;
    }

    if (line.startsWith('|')) {
      if (currentList) elements.push(flushList(`l_${i}`));
      if (currentQuote.length > 0) elements.push(flushQuote(`q_${i}`));

      const cells = line.split('|').map((c) => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      const isSeparator = cells.every((c) => c.startsWith(':') || c.startsWith('-') || c.endsWith(':'));
      if (isSeparator) continue;

      if (!currentTable) {
        currentTable = { headers: cells, rows: [] };
      } else {
        currentTable.rows.push(cells);
      }
      continue;
    }

    if (line === '') {
      flushBlocks(i);
      continue;
    }

    flushBlocks(i);

    // Arrow-flow paragraphs ("A → B → C → D") become a process-flow card.
    const flowSegments = line.includes('→')
      ? line.split('→').map((s) => s.trim()).filter(Boolean)
      : [];
    if (flowSegments.length >= 3) {
      elements.push(
        <div
          key={`pf_${i}`}
          className="my-6 rounded-lg border border-border-card tint-progress p-6 space-y-4 animate-fade-in"
        >
          {flowSegments.map((seg, idx) => (
            <div key={idx} className="relative flex gap-4">
              {/* Connecting line */}
              {idx < flowSegments.length - 1 && (
                <span className="absolute left-4.5 top-9 bottom-[-20px] w-0.5 bg-gradient-to-b from-progress to-border-card/50" />
              )}
              {/* Step number badge */}
              <div className="w-9 h-9 rounded-md bg-progress text-surface text-sm font-bold flex items-center justify-center shrink-0 relative z-10">
                {idx + 1}
              </div>
              {/* Step content */}
              <div className="flex-1 bg-surface border border-border-card/60 rounded-lg p-4 min-w-0">
                <span className="text-sm sm:text-base font-semibold text-text-primary">
                  {renderInline(seg)}
                </span>
              </div>
            </div>
          ))}
        </div>
      );
      continue;
    }

    elements.push(
      <p key={`p_${i}`} className="text-text-secondary leading-[1.75] text-base my-3.5">
        {renderInline(line)}
      </p>
    );
  }

  if (currentList) elements.push(flushList('l_end'));
  if (currentTable) elements.push(flushTable('t_end'));
  if (currentQuote.length > 0) elements.push(flushQuote('q_end'));
  if (currentCodeBlock) elements.push(flushCodeBlock('cb_end'));

  return elements;
}
