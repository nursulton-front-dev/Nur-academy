import React from 'react';

/** Stitched progress line. Pass a label when the value is not written beside it. */
export default function Meter({ value, label, className = 'h-2.5' }: { value: number; label?: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`w-full overflow-hidden rounded-xs bg-progress-track ${className}`}
      role={label ? 'progressbar' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      aria-valuemin={label ? 0 : undefined}
      aria-valuemax={label ? 100 : undefined}
      aria-valuenow={label ? pct : undefined}
    >
      <div className="stitch h-full bg-progress transition-[width] duration-700" style={{ width: `${pct}%` }} />
    </div>
  );
}
