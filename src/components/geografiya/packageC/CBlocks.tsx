import { Maximize2 } from 'lucide-react';
import { renderMarkdown } from '../../../lib/markdown';
import { CBlock, getFigure } from '../../../lib/geografiyaPackageC';
import { ClimateTable, PHONE_CHARTS } from './charts';
import { useAsset } from './useAsset';

/** One figure next to its paragraph: phone SVG where we have one, the package PNG otherwise. */
export function CFigure({ id }: { id: string }) {
  const fig = getFigure(id);
  const asset = useAsset(fig?.src);
  if (!fig) return null;
  const Phone = PHONE_CHARTS[id];
  return (
    <figure id={id} className="not-prose scroll-mt-24 my-6 rounded-xl border border-border-card bg-primary-bg p-3 sm:p-4 space-y-3" data-testid={`figure-${id}`}>
      {Phone && (
        <div className="sm:hidden">
          <Phone />
        </div>
      )}
      {asset.url ? (
        <img
          src={asset.url}
          alt={fig.alt}
          width={fig.w}
          height={fig.h}
          className={`${Phone ? 'hidden sm:block' : 'block'} w-full h-auto rounded-lg bg-white`}
        />
      ) : (
        <div
          role={asset.error ? 'alert' : 'status'}
          style={{ aspectRatio: `${fig.w} / ${fig.h}` }}
          className={`${Phone ? 'hidden sm:flex' : 'flex'} w-full items-center justify-center rounded-lg bg-surface-hover text-sm text-text-secondary`}
        >
          {asset.error ?? 'Rasm yuklanmoqda…'}
        </div>
      )}
      <figcaption className="space-y-1">
        <p className="text-sm text-text-primary">
          <span className="whitespace-nowrap font-mono text-xs font-bold text-accent-blue bg-accent-blue/10 px-1.5 py-0.5 rounded mr-2">{fig.id}</span>
          <strong>{fig.title}.</strong> {fig.alt}
        </p>
        <p className="text-xs text-text-secondary">{fig.note}</p>
        {!Phone && asset.url && (
          <a href={asset.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-blue underline">
            <Maximize2 className="w-4 h-4" aria-hidden /> Rasmni to‘liq o‘lchamda ochish
          </a>
        )}
      </figcaption>
    </figure>
  );
}

function Example({ markdown }: { markdown: string }) {
  return (
    <section className="not-prose my-6 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 sm:p-5 space-y-2" data-testid="worked-example">
      <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Tahlil qilingan misol</p>
      <div className="text-text-primary text-base leading-relaxed space-y-2">{renderMarkdown(markdown)}</div>
    </section>
  );
}

function Task({ markdown, answer }: { markdown: string; answer: string }) {
  return (
    <section className="not-prose my-6 rounded-xl border border-accent-blue/30 bg-accent-blue/5 p-4 sm:p-5 space-y-3" data-testid="independent-task">
      <p className="text-xs font-bold uppercase tracking-wider text-accent-blue">O‘zingiz bajaring</p>
      <div className="text-text-primary text-base leading-relaxed space-y-2">{renderMarkdown(markdown)}</div>
      <details className="rounded-lg border border-border-card bg-surface p-3">
        <summary className="cursor-pointer text-sm font-bold text-text-primary">Javobni tekshirish</summary>
        <div className="pt-2 text-text-primary text-base leading-relaxed space-y-2">{renderMarkdown(answer)}</div>
      </details>
    </section>
  );
}

export function CBlockView({ block }: { block: CBlock }) {
  switch (block.type) {
    case 'md':
      return <>{renderMarkdown((block as { markdown: string }).markdown)}</>;
    case 'figure':
      return <CFigure id={(block as { id: string }).id} />;
    case 'table':
      return (
        <div className="not-prose my-6 rounded-xl border border-border-card bg-surface p-3 sm:p-4 overflow-x-auto">
          <ClimateTable />
        </div>
      );
    case 'example':
      return <Example markdown={(block as { markdown: string }).markdown} />;
    case 'task': {
      const b = block as { markdown: string; answer: string };
      return <Task markdown={b.markdown} answer={b.answer} />;
    }
    default:
      return null;
  }
}
