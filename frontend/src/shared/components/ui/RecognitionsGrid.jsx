import { Trophy } from 'lucide-react';
import { RECOG_ICONS } from '@/shared/utils/recognitions';

export default function RecognitionsGrid({ items, hiddenKinds = [], onToggle }) {
  if (!items || items.length === 0) {
    return (
      <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-stone-200">
        <div className="w-14 h-14 rounded-2xl bg-stone-100 flex items-center justify-center mx-auto mb-3">
          <Trophy className="w-6 h-6 text-stone-400" />
        </div>
        <h4 className="font-semibold text-stone-700 text-sm mb-1">Aún no hay reconocimientos</h4>
        <p className="text-stone-400 text-xs max-w-sm mx-auto">
          Cuando tu empresa gane distinciones por ventas o logros, aparecerán aquí.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {items.map((it, i) => {
        const Icon = RECOG_ICONS[it.kind] || RECOG_ICONS.sales;
        const isHidden = hiddenKinds.includes(it.kind);
        return (
          <div
            key={i}
            className={`flex flex-col p-4 rounded-2xl border shadow-sm transition-all duration-200 ${
              isHidden
                ? 'bg-stone-50 border-stone-200 opacity-60'
                : 'bg-white border-stone-100 hover:shadow-md hover:border-amber-200 hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${it.accent} flex items-center justify-center shadow-md flex-shrink-0 ${isHidden ? 'grayscale' : ''}`}
              >
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-stone-800 text-sm leading-tight">{it.label}</div>
                <div className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">{it.desc}</div>
              </div>
            </div>
            {it.reason && (
              <div className="mt-2 pt-2 border-t border-stone-100 text-[10px] text-stone-400 leading-relaxed">
                <span className="font-semibold text-stone-500">Criterio:</span> {it.reason}
              </div>
            )}
            {onToggle && (
              <div className="mt-3 flex items-center justify-between">
                <span className={`text-[10px] font-semibold ${isHidden ? 'text-stone-400' : 'text-green-600'}`}>
                  {isHidden ? 'Oculto en tu perfil' : 'Visible en tu perfil'}
                </span>
                <button
                  onClick={() => onToggle(it.kind)}
                  className={`relative w-9 h-5 rounded-full transition-colors flex-shrink-0 ${isHidden ? 'bg-stone-300' : 'bg-green-600'}`}
                  aria-label={`Alternar visibilidad de ${it.label}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${isHidden ? '' : 'translate-x-4'}`} />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
