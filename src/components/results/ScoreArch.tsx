import React from 'react';

/** A result out of 100, set in a velvet mehrob with a gold edge. */
export default function ScoreArch({ score, className = 'h-44 w-36' }: { score: number; className?: string }) {
  return (
    <div className={`mehrob relative shrink-0 bg-zar ${className}`}>
      <div className="mehrob zardozi absolute inset-[4px] flex flex-col items-center justify-center bg-baxmal pt-6 text-center [--zardozi-strength:0.3]">
        <p className="font-display text-5xl font-bold leading-none text-zar tabular-nums">{score}</p>
        <p className="mt-1.5 text-sm font-semibold text-[#fff6e3]">100 balldan</p>
      </div>
    </div>
  );
}
