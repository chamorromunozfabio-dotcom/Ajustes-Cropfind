import { Sprout, Package, Calendar, Users, Truck, Globe } from 'lucide-react';

const ICONS = { sprout: Sprout, package: Package, calendar: Calendar, users: Users, truck: Truck, globe: Globe };

/**
 * Módulo 1 (parte) — Capacidad operativa de la finca / empresa.
 * Grilla de métricas clave: área, almacenamiento, cosecha, etc.
 */
export default function OperationalCapacity({ metrics = [] }) {
  if (!metrics.length) return null;

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
          <Sprout className="h-4.5 w-4.5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-stone-800">Capacidad Operativa</h3>
          <p className="text-xs text-stone-400">Infraestructura y volumen de producción declarados.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map(({ label, value, unit, icon }) => {
          const Icon = ICONS[icon] || Sprout;
          return (
            <div key={label} className="rounded-xl border border-stone-100 bg-stone-50/60 p-4">
              <Icon className="h-4.5 w-4.5 text-green-600" />
              <div className="mt-2.5 flex items-baseline gap-1">
                <span className="font-display text-xl font-black text-stone-900">{value}</span>
                {unit && <span className="text-[11px] font-semibold text-stone-400">{unit}</span>}
              </div>
              <div className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-stone-500">{label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
