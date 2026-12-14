import { Package, Gift, CreditCard, Plus, ChevronRight, Check, Store, User } from 'lucide-react';
import { SAMPLE_STATUS_FLOW, sampleStatusMeta } from '@/modules/store/data/companyProfile';

const TONES = {
  amber: { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-400', ring: 'text-amber-500' },
  blue: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-400', ring: 'text-blue-500' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-400', ring: 'text-purple-500' },
  green: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500', ring: 'text-green-600' },
};

function StatusStepper({ status }) {
  const currentIndex = SAMPLE_STATUS_FLOW.findIndex((s) => s.id === status);
  return (
    <div className="mt-3 flex items-center">
      {SAMPLE_STATUS_FLOW.map((s, i) => {
        const done = i <= currentIndex;
        const tone = TONES[s.tone];
        const isCurrent = i === currentIndex;
        return (
          <div key={s.id} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-white ${
                  done ? tone.dot : 'bg-stone-200'
                } ${isCurrent ? 'ring-2 ring-offset-1 ring-stone-300' : ''}`}
              >
                {done && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
              <span className={`mt-1 hidden text-center text-[9px] font-semibold leading-tight sm:block ${done ? 'text-stone-600' : 'text-stone-400'}`}>
                {s.label}
              </span>
            </div>
            {i < SAMPLE_STATUS_FLOW.length - 1 && (
              <span className={`mx-1 h-0.5 flex-1 rounded ${i < currentIndex ? TONES[SAMPLE_STATUS_FLOW[i].tone].dot : 'bg-stone-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Módulo 4 (parte) — Estado de las solicitudes de muestra.
 * Vista de comprador y de vendedor.
 */
export default function SampleRequestsPanel({ requests = [], view = 'comprador', onViewChange, onAdvance, onRequest, canRequest }) {
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <Package className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-stone-800">Solicitudes de muestra</h3>
            <p className="text-xs text-stone-400">Sigue el estado de cada prueba solicitada.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-0.5 shadow-sm">
            {[
              { id: 'comprador', label: 'Comprador', icon: User },
              { id: 'vendedor', label: 'Vendedor', icon: Store },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onViewChange?.(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  view === id ? 'bg-green-700 text-white' : 'text-stone-500 hover:text-stone-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </button>
            ))}
          </div>
          {canRequest && (
            <button
              onClick={onRequest}
              className="inline-flex items-center gap-1.5 rounded-xl bg-green-700 px-4 py-2 text-xs font-bold text-white shadow-md shadow-green-900/20 transition hover:bg-green-600 active:scale-95"
            >
              <Plus className="h-4 w-4" /> Solicitar muestra
            </button>
          )}
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-200 p-10 text-center">
          <Package className="mx-auto h-9 w-9 text-stone-300" />
          <p className="mt-2 text-sm font-bold text-stone-700">Aún no hay solicitudes</p>
          <p className="mt-0.5 text-xs text-stone-400">Las solicitudes de muestra aparecerán aquí con su estado.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => {
            const meta = sampleStatusMeta(r.status);
            const tone = TONES[meta.tone];
            const isLast = r.status === 'aprobada';
            return (
              <div key={r.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-stone-900">{r.product}</h4>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${tone.bg} ${tone.text}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" /> {meta.label}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        {r.type === 'paga' ? <CreditCard className="h-3.5 w-3.5 text-amber-500" /> : <Gift className="h-3.5 w-3.5 text-green-600" />}
                        Muestra {r.type === 'paga' ? 'paga' : 'gratuita'}
                      </span>
                      <span>· {r.qty}</span>
                      <span>· {r.date}</span>
                      <span className="inline-flex items-center gap-1">
                        · {view === 'vendedor' ? <><User className="h-3 w-3" /> {r.buyer}</> : (r.companyName || 'Empresa')}
                      </span>
                    </div>
                    {r.purpose && <p className="mt-1.5 text-xs text-stone-500"><b className="font-semibold text-stone-600">Motivo:</b> {r.purpose}</p>}
                  </div>

                  {view === 'vendedor' && !isLast && onAdvance && (
                    <button
                      onClick={() => onAdvance(r.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-green-200 px-3 py-2 text-xs font-bold text-green-700 transition hover:bg-green-50 active:scale-95"
                    >
                      Avanzar estado <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <StatusStepper status={r.status} />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
