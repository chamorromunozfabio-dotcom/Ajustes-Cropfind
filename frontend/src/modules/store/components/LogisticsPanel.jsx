import { CreditCard, Truck, PackageSearch, Clock, Boxes, Compass, Check } from 'lucide-react';

/**
 * Módulo 6 — Logística y Condiciones Comerciales.
 */
export default function LogisticsPanel({ logistics }) {
  if (!logistics) return null;
  const { paymentMethods = [], deliveryTerms = [], moq, dispatchTime, packaging, incoterms = [] } = logistics;

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Métodos de pago */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <CreditCard className="h-4.5 w-4.5" />
            </div>
            <h3 className="text-base font-bold text-stone-800">Métodos de pago aceptados</h3>
          </div>
          <ul className="space-y-2.5">
            {paymentMethods.map((m) => (
              <li key={m} className="flex items-start gap-2.5 text-sm text-stone-600">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                {m}
              </li>
            ))}
          </ul>
        </div>

        {/* Condiciones de entrega */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Truck className="h-4.5 w-4.5" />
            </div>
            <h3 className="text-base font-bold text-stone-800">Condiciones de entrega</h3>
          </div>
          <ul className="space-y-2.5">
            {deliveryTerms.map((t) => (
              <li key={t} className="flex items-start gap-2.5 text-sm text-stone-600">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
          {incoterms.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-stone-100 pt-4">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                <Compass className="h-3.5 w-3.5" /> Incoterms
              </span>
              {incoterms.map((c) => (
                <span key={c} className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-stone-600">{c}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Ficha logística */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { icon: PackageSearch, label: 'Pedido mínimo (MOQ)', value: moq },
          { icon: Clock, label: 'Tiempo de despacho', value: dispatchTime },
          { icon: Boxes, label: 'Empaque y presentación', value: packaging },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 text-stone-600">
              <Icon className="h-4.5 w-4.5" />
            </div>
            <div className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-stone-400">{label}</div>
            <div className="mt-0.5 text-sm font-bold text-stone-800">{value}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
