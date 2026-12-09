import { getCourseData } from '../../../lib/geografiyaPackageC';

/*
 * Phone versions (< 640 px) of package C figures, drawn from the same source tables as the PNGs.
 * Portrait layout and 14-unit labels in a 340-wide viewBox keep text >= 12 CSS px on a 390 px
 * screen (the PNG labels shrink to ~4 px there). Colours: bars blue, temperature red, text
 * currentColor so both themes read.
 */

const VIEW_W = 340;
const RAIN = '#3b82f6';
const TEMP = '#dc2626';
const RELIEF = '#15803d';
const fmt = (n: number, digits = 2) => n.toFixed(digits).replace('.', ',');

export function ClimographSvg() {
  const data = getCourseData();
  const P = { left: 44, right: 296, top: 106, bottom: 344 };
  const yMm = (mm: number) => P.bottom - ((P.bottom - P.top) * mm) / 80;
  const yT = (t: number) => P.bottom - ((P.bottom - P.top) * (t + 5)) / 40;
  const step = (P.right - P.left) / 12;
  const x = (i: number) => P.left + step * i + step / 2;
  return (
    <svg viewBox={`0 0 ${VIEW_W} 392`} className="w-full h-auto text-text-primary" role="img" aria-labelledby="svg-r-m6-01" data-testid="svg-R-M6-01">
      <title id="svg-r-m6-01">R-M6-01: Toshkent yaqinidagi katak, oylik yog‘in va harorat, 1991–2020</title>
      <text x={VIEW_W / 2} y={20} textAnchor="middle" fontSize={16} fontWeight={700} fill="currentColor">Toshkent yaqinidagi katak, 1991–2020</text>
      <text x={VIEW_W / 2} y={39} textAnchor="middle" fontSize={14} fill="currentColor">41,30° sh.k.; 69,24° sh.u.</text>
      <rect x={P.left} y={52} width={13} height={13} fill={RAIN} />
      <text x={P.left + 18} y={63} fontSize={14} fill="currentColor">Ustun — yog‘in, mm (chap o‘q)</text>
      <line x1={P.left} y1={78} x2={P.left + 13} y2={78} stroke={TEMP} strokeWidth={3} />
      <text x={P.left + 18} y={83} fontSize={14} fill="currentColor">Chiziq — harorat, °C (o‘ng o‘q)</text>
      <text x={P.left - 6} y={P.top - 18} textAnchor="end" fontSize={14} fontWeight={700} fill="currentColor">mm</text>
      <text x={P.right + 6} y={P.top - 18} fontSize={14} fontWeight={700} fill={TEMP}>°C</text>
      {[0, 20, 40, 60, 80].map((mm) => (
        <g key={mm}>
          <line x1={P.left} x2={P.right} y1={yMm(mm)} y2={yMm(mm)} stroke="currentColor" strokeOpacity={0.12} />
          <text x={P.left - 6} y={yMm(mm) + 4} textAnchor="end" fontSize={14} fill="currentColor">{mm}</text>
        </g>
      ))}
      {[0, 10, 20, 30].map((t) => (
        <text key={t} x={P.right + 6} y={yT(t) + 4} fontSize={14} fill={TEMP}>{t}</text>
      ))}
      {data.climate.map((r, i) => (
        <rect key={r.month} x={x(i) - step * 0.36} width={step * 0.72} y={yMm(r.precip_mm)} height={P.bottom - yMm(r.precip_mm)} fill={RAIN} fillOpacity={0.85} />
      ))}
      <polyline points={data.climate.map((r, i) => `${x(i)},${yT(r.temperature_c)}`).join(' ')} fill="none" stroke={TEMP} strokeWidth={2.5} />
      {data.climate.map((r, i) => (
        <circle key={r.month} cx={x(i)} cy={yT(r.temperature_c)} r={3.5} fill={TEMP} />
      ))}
      <line x1={P.left} x2={P.right} y1={P.bottom} y2={P.bottom} stroke="currentColor" />
      {data.climate.map((r, i) => (
        <text key={r.month} x={x(i)} y={P.bottom + 18} textAnchor="middle" fontSize={14} fill="currentColor">{r.month}</text>
      ))}
      <text x={VIEW_W / 2} y={P.bottom + 38} textAnchor="middle" fontSize={14} fill="currentColor">Oy</text>
    </svg>
  );
}

export function SeasonalSvg() {
  const data = getCourseData();
  const top = 74, bottom = 250, left = 44, right = 320;
  const step = (right - left) / data.seasonal.length;
  const y = (mm: number) => bottom - ((bottom - top) * mm) / 160;
  return (
    <svg viewBox={`0 0 ${VIEW_W} 280`} className="w-full h-auto text-text-primary" role="img" aria-labelledby="svg-r-m6-02" data-testid="svg-R-M6-02">
      <title id="svg-r-m6-02">R-M6-02: mavsumiy yog‘in, mm, Toshkent yaqinidagi katak, 1991–2020</title>
      <text x={VIEW_W / 2} y={20} textAnchor="middle" fontSize={16} fontWeight={700} fill="currentColor">Mavsumiy yog‘in, mm</text>
      <text x={VIEW_W / 2} y={39} textAnchor="middle" fontSize={14} fill="currentColor">Toshkent yaqinidagi katak, 1991–2020</text>
      {[0, 40, 80, 120, 160].map((mm) => (
        <g key={mm}>
          <line x1={left} x2={right} y1={y(mm)} y2={y(mm)} stroke="currentColor" strokeOpacity={0.12} />
          <text x={left - 6} y={y(mm) + 4} textAnchor="end" fontSize={14} fill="currentColor">{mm}</text>
        </g>
      ))}
      {data.seasonal.map((s, i) => {
        const cx = left + step * i + step / 2;
        return (
          <g key={s.season}>
            <rect x={cx - step * 0.34} width={step * 0.68} y={y(s.precip_mm)} height={bottom - y(s.precip_mm)} fill={RAIN} fillOpacity={0.85} />
            <text x={cx} y={y(s.precip_mm) - 6} textAnchor="middle" fontSize={14} fontWeight={700} fill="currentColor">{fmt(s.precip_mm, 1)}</text>
            <text x={cx} y={bottom + 18} textAnchor="middle" fontSize={14} fill="currentColor">{s.season}</text>
          </g>
        );
      })}
      <line x1={left} x2={right} y1={bottom} y2={bottom} stroke="currentColor" />
    </svg>
  );
}

export function ProfileSvg() {
  const data = getCourseData();
  const P = { left: 52, right: 326, top: 56, bottom: 250 };
  const pts = data.profile;
  const maxKm = pts[pts.length - 1].km;
  const lo = 1100, hi = 1900;
  const x = (km: number) => P.left + ((P.right - P.left) * km) / maxKm;
  const y = (m: number) => P.bottom - ((P.bottom - P.top) * (m - lo)) / (hi - lo);
  const line = pts.map((p) => `${x(p.km)},${y(p.m)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${VIEW_W} 300`} className="w-full h-auto text-text-primary" role="img" aria-labelledby="svg-r-m6-03" data-testid="svg-R-M6-03">
      <title id="svg-r-m6-03">R-M6-03: Chimyon atrofi, A dan B gacha relyef profili</title>
      <text x={VIEW_W / 2} y={20} textAnchor="middle" fontSize={16} fontWeight={700} fill="currentColor">Relyef profili A → B</text>
      <text x={VIEW_W / 2} y={39} textAnchor="middle" fontSize={14} fill="currentColor">Vertikal shkala bo‘rttirilgan</text>
      <text x={P.left - 6} y={P.top - 6} textAnchor="end" fontSize={14} fontWeight={700} fill="currentColor">m</text>
      {[1100, 1300, 1500, 1700, 1900].map((m) => (
        <g key={m}>
          <line x1={P.left} x2={P.right} y1={y(m)} y2={y(m)} stroke="currentColor" strokeOpacity={0.12} />
          <text x={P.left - 6} y={y(m) + 4} textAnchor="end" fontSize={14} fill="currentColor">{m}</text>
        </g>
      ))}
      <polygon points={`${P.left},${P.bottom} ${line} ${P.right},${P.bottom}`} fill={RELIEF} fillOpacity={0.18} />
      <polyline points={line} fill="none" stroke={RELIEF} strokeWidth={2.5} />
      <line x1={P.left} x2={P.right} y1={P.bottom} y2={P.bottom} stroke="currentColor" />
      {[0, 2, 4, 6, 8].map((km) => (
        <text key={km} x={x(km)} y={P.bottom + 18} textAnchor="middle" fontSize={14} fill="currentColor">{km}</text>
      ))}
      <text x={VIEW_W / 2} y={P.bottom + 40} textAnchor="middle" fontSize={14} fill="currentColor">A dan masofa, km</text>
      <text x={P.left + 4} y={y(pts[0].m) - 10} fontSize={14} fontWeight={700} fill="currentColor">A</text>
      <text x={P.right - 4} y={y(pts[pts.length - 1].m) - 10} textAnchor="end" fontSize={14} fontWeight={700} fill="currentColor">B</text>
    </svg>
  );
}

export const PHONE_CHARTS: Record<string, () => unknown> = {
  'R-M6-01': ClimographSvg,
  'R-M6-02': SeasonalSvg,
  'R-M6-03': ProfileSvg,
};

export function ClimateTable() {
  const data = getCourseData();
  return (
    <table className="w-full text-sm tabular-nums" data-testid="climate-table">
      <caption className="text-left text-xs font-bold text-text-secondary pb-2">
        R-M6-01 jadvali: oylik qiymatlar (NASA POWER, 1991–2020)
      </caption>
      <thead>
        <tr className="text-xs text-text-secondary border-b border-border-card">
          <th scope="col" className="text-left py-1.5 font-semibold">Oy</th>
          <th scope="col" className="text-right py-1.5 font-semibold">Harorat, °C</th>
          <th scope="col" className="text-right py-1.5 font-semibold">mm/kun</th>
          <th scope="col" className="text-right py-1.5 font-semibold">Yog‘in, mm</th>
        </tr>
      </thead>
      <tbody>
        {data.climate.map((r) => (
          <tr key={r.month} className="border-b border-border-card/60 last:border-0">
            <th scope="row" className="text-left py-1 font-medium">{r.month}</th>
            <td className="text-right py-1">{fmt(r.temperature_c)}</td>
            <td className="text-right py-1">{fmt(r.precip_mm_per_day)}</td>
            <td className="text-right py-1">{fmt(r.precip_mm)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
