import { Star, Clock, PackageCheck, Repeat, ShieldCheck, BadgeCheck } from 'lucide-react';

function Stars({ value, className = 'h-4 w-4' }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} de 5 estrellas`}>
      {[...Array(5)].map((_, i) => (
        <Star key={i} className={`${className} ${i < Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-stone-300'}`} />
      ))}
    </span>
  );
}

function StarsInput({ value }) {
  return <Stars value={value} className="h-3.5 w-3.5" />;
}

/**
 * Módulo 5 — Reputación, Métricas y Reseñas.
 */
export default function ReputationPanel({ reputation }) {
  if (!reputation) return null;
  const { rating, totalReviews, breakdown, responseTimeHours, deliveryCompliance, repeatBuyerRate, disputeRate, reviews = [] } = reputation;

  const metrics = [
    { icon: Clock, label: 'Tiempo de respuesta', value: `< ${responseTimeHours} h`, note: 'Promedio a cotizaciones' },
    { icon: PackageCheck, label: 'Cumplimiento de entregas', value: `${deliveryCompliance}%`, note: 'Despachos a tiempo' },
    { icon: Repeat, label: 'Compradores recurrentes', value: `${repeatBuyerRate}%`, note: 'Repiten compra' },
    { icon: ShieldCheck, label: 'Tasa de disputas', value: `${disputeRate}%`, note: 'Muy por debajo del promedio' },
  ];

  return (
    <section className="space-y-5">
      {/* Resumen de calificación */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-gradient-to-br from-green-700 to-green-900 p-6 text-white shadow-lg">
          <div className="font-display text-5xl font-black leading-none">{rating.toFixed(1)}</div>
          <div className="mt-2">
            <Stars value={rating} className="h-4.5 w-4.5" />
          </div>
          <p className="mt-2 text-sm text-green-100/80">{totalReviews} reseñas de compradores verificados</p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h4 className="mb-3 text-sm font-bold text-stone-700">Desglose de reseñas</h4>
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((n) => {
              const count = breakdown[n] || 0;
              const pct = totalReviews ? Math.round((count / totalReviews) * 100) : 0;
              return (
                <div key={n} className="flex items-center gap-3">
                  <span className="inline-flex w-10 shrink-0 items-center gap-1 text-xs font-semibold text-stone-500">
                    {n} <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100">
                    <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-10 shrink-0 text-right text-[11px] font-medium text-stone-400">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Métricas de rendimiento */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map(({ icon: Icon, label, value, note }) => (
          <div key={label} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <Icon className="h-4.5 w-4.5" />
            </div>
            <div className="mt-2.5 font-display text-xl font-black text-stone-900">{value}</div>
            <div className="text-xs font-semibold text-stone-700">{label}</div>
            <div className="text-[10px] text-stone-400">{note}</div>
          </div>
        ))}
      </div>

      {/* Reseñas */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h4 className="mb-4 text-sm font-bold text-stone-700">Reseñas de compradores</h4>
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-stone-100 bg-stone-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-stone-800">{r.buyer}</span>
                  {r.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-bold text-green-700">
                      <BadgeCheck className="h-3 w-3" /> Compra verificada
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-stone-400">Hace {r.daysAgo} días</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <StarsInput value={r.rating} />
                <span className="text-[11px] text-stone-400">Lote de {r.volume}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
