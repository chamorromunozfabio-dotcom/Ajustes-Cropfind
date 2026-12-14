import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Minus, Info, Activity } from 'lucide-react';

function toneFor(align) {
  if (align > 5) {
    return { key: 'up', color: '#a56316', bg: '#faedd0', label: 'Precios por encima de la media nacional', Icon: TrendingUp };
  }
  if (align < -5) {
    return { key: 'down', color: '#2f4b41', bg: '#d8e7e0', label: 'Precios por debajo de la media nacional', Icon: TrendingDown };
  }
  return { key: 'fair', color: '#294e2f', bg: '#e0ede1', label: 'Precios Justos de Mercado', Icon: Minus };
}

/**
 * Módulo 3 — Índice de Transparencia de Precios.
 * Compara las ofertas del vendedor contra el índice de referencia nacional.
 */
export default function PriceTransparencyPanel({ transparency }) {
  const { reference, indexLabel, alignmentPercent, monthlySeries = [] } = transparency || {};

  const chart = useMemo(() => {
    if (!monthlySeries.length) return null;
    const W = 620;
    const H = 220;
    const padX = 34;
    const padY = 28;
    const values = monthlySeries.flatMap((d) => [d.seller, d.national]);
    const min = Math.min(...values) - 2;
    const max = Math.max(...values) + 2;
    const span = max - min || 1;
    const stepX = (W - padX * 2) / (monthlySeries.length - 1 || 1);
    const x = (i) => padX + i * stepX;
    const y = (v) => padY + (1 - (v - min) / span) * (H - padY * 2);
    const line = (key) => monthlySeries.map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(d[key]).toFixed(1)}`).join(' ');
    const area = `${line('seller')} L ${x(monthlySeries.length - 1).toFixed(1)} ${H - padY} L ${x(0).toFixed(1)} ${H - padY} Z`;
    return { W, H, padX, padY, x, y, line, area, min, max, span };
  }, [monthlySeries]);

  if (!transparency) return null;

  const tone = toneFor(alignmentPercent);
  const ToneIcon = tone.Icon;
  const sign = alignmentPercent > 0 ? '+' : '';
  const relation = alignmentPercent === 0 ? 'en línea con' : alignmentPercent > 0 ? 'por encima de' : 'por debajo de';

  return (
    <section className="space-y-4">
      {/* Insignia de confianza */}
      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="flex items-start gap-4 p-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl" style={{ backgroundColor: tone.bg, color: tone.color }}>
            <ToneIcon className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold" style={{ backgroundColor: tone.bg, color: tone.color }}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tone.color }} />
                {tone.label}
              </span>
              <span className="text-[11px] font-medium text-stone-400">Referencia: {reference}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              El promedio de sus publicaciones está{' '}
              <b style={{ color: tone.color }}>{sign}{alignmentPercent}%</b> {relation} la media nacional{indexLabel ? ` (${indexLabel})` : ''}.
            </p>
          </div>
        </div>

        {/* Serie comparativa */}
        {chart && (
          <div className="border-t border-stone-100 px-4 pb-5 pt-4 sm:px-6">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
                <Activity className="h-4 w-4 text-green-600" /> Tendencia últimos 6 meses
              </span>
              <div className="flex items-center gap-4 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5 text-green-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-green-600" /> Esta empresa
                </span>
                <span className="inline-flex items-center gap-1.5 text-stone-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-stone-300" /> Índice nacional
                </span>
              </div>
            </div>

            <svg viewBox={`0 0 ${chart.W} ${chart.H}`} className="h-48 w-full" role="img" aria-label="Comparación de precios frente al índice nacional">
              <defs>
                <linearGradient id="sellerArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#326038" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#326038" stopOpacity="0" />
                </linearGradient>
              </defs>

              {[0, 0.5, 1].map((t) => (
                <line
                  key={t}
                  x1={chart.padX}
                  x2={chart.W - chart.padX}
                  y1={chart.padY + t * (chart.H - chart.padY * 2)}
                  y2={chart.padY + t * (chart.H - chart.padY * 2)}
                  stroke="#e4e1d6"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              ))}

              <path d={chart.area} fill="url(#sellerArea)" />
              <path d={chart.line('national')} fill="none" stroke="#cfcbbd" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round" />
              <path d={chart.line('seller')} fill="none" stroke="#326038" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

              {monthlySeries.map((d, i) => (
                <g key={d.month}>
                  <circle cx={chart.x(i)} cy={chart.y(d.seller)} r="4" fill="#326038" stroke="#fff" strokeWidth="2" />
                  <text x={chart.x(i)} y={chart.H - 6} textAnchor="middle" fontSize="11" fontWeight="600" fill="#aaa596">
                    {d.month}
                  </text>
                </g>
              ))}
            </svg>

            <p className="mt-1 flex items-start gap-1.5 text-[11px] leading-relaxed text-stone-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Cálculo demostrativo: compara el precio promedio ponderado de las publicaciones con la referencia nacional del mes. La empresa ajusta sus precios a la baja para mantenerse competitiva.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
