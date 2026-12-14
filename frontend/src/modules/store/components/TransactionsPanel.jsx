import { useState } from 'react';
import {
  Receipt, ArrowUpRight, ArrowDownLeft, Truck, PackageCheck, ClipboardList,
  FileText, BadgeCheck, TrendingUp,
} from 'lucide-react';
import { deliveryStatusMeta, DELIVERY_FLOW, paymentStatusMeta } from '@/modules/store/data/companyProfile';
import InvoiceModal from './InvoiceModal';

const TONES = {
  amber: { chip: 'bg-amber-100 text-amber-700', dot: 'bg-amber-400', solid: 'bg-amber-400' },
  blue: { chip: 'bg-blue-100 text-blue-700', dot: 'bg-blue-400', solid: 'bg-blue-500' },
  green: { chip: 'bg-green-100 text-green-700', dot: 'bg-green-500', solid: 'bg-green-500' },
  red: { chip: 'bg-red-100 text-red-700', dot: 'bg-red-400', solid: 'bg-red-500' },
};

const DELIVERY_ICONS = { package: ClipboardList, truck: Truck, check: PackageCheck };

const FILTERS = [
  { id: 'all', label: 'Todas' },
  { id: 'proceso', label: 'En despacho' },
  { id: 'camino', label: 'En camino' },
  { id: 'entregado', label: 'Entregadas' },
];

function money(n) {
  return `$${Math.round(n).toLocaleString('es-CO')}`;
}

function StatusChip({ meta }) {
  const tone = TONES[meta.tone] || TONES.amber;
  const Icon = DELIVERY_ICONS[meta.icon] || ClipboardList;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${tone.chip}`}>
      <Icon className="h-3.5 w-3.5" /> {meta.short}
    </span>
  );
}

function DeliveryTrack({ status }) {
  const current = DELIVERY_FLOW.indexOf(status);
  return (
    <div className="flex items-center gap-1" title={deliveryStatusMeta(status).label}>
      {DELIVERY_FLOW.map((id, i) => (
        <span
          key={id}
          className={`h-1.5 rounded-full transition-all ${
            i <= current ? TONES[deliveryStatusMeta(id).tone].solid : 'bg-stone-200'
          } ${i === current ? 'w-5' : 'w-2.5'}`}
        />
      ))}
    </div>
  );
}

/**
 * Módulo — Últimas compras y ventas con factura y estado de entrega.
 */
export default function TransactionsPanel({ transactions }) {
  const [view, setView] = useState('sales');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const list = view === 'sales' ? transactions?.sales || [] : transactions?.purchases || [];

  const total = list.reduce((sum, t) => sum + t.total, 0);
  const deliveredCount = list.filter((t) => t.status === 'entregado').length;
  const inTransitCount = list.filter((t) => t.status !== 'entregado').length;
  const pendingAmount = list.filter((t) => t.payment !== 'pagada').reduce((sum, t) => sum + t.total, 0);
  const stats = { total, count: list.length, deliveredCount, inTransitCount, pendingAmount };

  const filtered = filter === 'all' ? list : list.filter((t) => t.status === filter);

  const isSales = view === 'sales';

  const cards = [
    { label: isSales ? 'Total facturado' : 'Total comprado', value: money(stats.total), icon: TrendingUp, accent: 'text-green-700 bg-green-50' },
    { label: 'En tránsito', value: `${stats.inTransitCount} pedidos`, icon: Truck, accent: 'text-blue-700 bg-blue-50' },
    { label: isSales ? 'Entregadas' : 'Recibidas', value: `${stats.deliveredCount} pedidos`, icon: PackageCheck, accent: 'text-emerald-700 bg-emerald-50' },
    { label: isSales ? 'Por cobrar' : 'Por pagar', value: money(stats.pendingAmount), icon: Receipt, accent: 'text-amber-700 bg-amber-50' },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <Receipt className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-stone-800">Últimas compras y ventas</h3>
            <p className="text-xs text-stone-400">Consulta facturas y el estado de entrega de cada operación.</p>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-stone-200 bg-white p-0.5 shadow-sm">
          {[
            { id: 'sales', label: 'Ventas', icon: ArrowUpRight },
            { id: 'purchases', label: 'Compras', icon: ArrowDownLeft },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setView(id); setFilter('all'); }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                view === id ? 'bg-green-700 text-white' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${accent}`}>
              <Icon className="h-4 w-4" />
            </div>
            <p className="mt-2.5 text-[11px] font-medium text-stone-400">{label}</p>
            <p className="text-sm font-bold text-stone-800">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
              filter === f.id
                ? 'border-green-700 bg-green-700 text-white'
                : 'border-stone-200 bg-white text-stone-500 hover:border-green-300 hover:text-stone-700'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-200 p-10 text-center">
          <Receipt className="mx-auto h-9 w-9 text-stone-300" />
          <p className="mt-2 text-sm font-bold text-stone-700">Sin operaciones en este filtro</p>
          <p className="mt-0.5 text-xs text-stone-400">Prueba con otro estado de entrega.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((tx) => {
            const del = deliveryStatusMeta(tx.status);
            const pay = paymentStatusMeta(tx.payment);
            const sale = tx.kind === 'venta';
            return (
              <div key={tx.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-green-200 hover:shadow-md">
                <div className="flex flex-wrap items-start gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${sale ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                    {sale ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownLeft className="h-5 w-5" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-stone-900">{tx.invoice}</span>
                      <span className="text-[11px] text-stone-400">{tx.dateLabel}</span>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${TONES[pay.tone].chip}`}>
                        {pay.label}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-stone-500">
                      <span>{sale ? 'Cliente' : 'Proveedor'}:</span>
                      <b className="font-semibold text-stone-700">{tx.counterparty}</b>
                      {tx.counterpartyVerified && <BadgeCheck className="h-3.5 w-3.5 text-green-600" />}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500">
                      <span className="font-medium text-stone-600">{tx.product}</span>
                      <span>· {tx.qtyLabel}</span>
                      <span className="inline-flex items-center gap-1">· <Truck className="h-3 w-3 text-stone-400" /> {tx.carrier}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-sm font-bold text-stone-900">{money(tx.total)}</span>
                    <StatusChip meta={del} />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3">
                  <div className="flex items-center gap-3">
                    <DeliveryTrack status={tx.status} />
                    <span className="text-[11px] font-medium text-stone-500">{tx.eta}</span>
                  </div>
                  <button
                    onClick={() => setSelected(tx)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-green-200 px-3 py-1.5 text-xs font-bold text-green-700 transition hover:bg-green-50 active:scale-95"
                  >
                    <FileText className="h-3.5 w-3.5" /> Ver factura
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && <InvoiceModal tx={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
