import { Download, X, FileText, Printer } from 'lucide-react';
import { deliveryStatusMeta, paymentStatusMeta } from '@/modules/store/data/companyProfile';

/**
 * Visor de factura electrónica (venta o compra) con su estado de entrega.
 */
export default function InvoiceModal({ tx, onClose }) {
  if (!tx) return null;
  const isSale = tx.kind === 'venta';
  const del = deliveryStatusMeta(tx.status);
  const pay = paymentStatusMeta(tx.payment);

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 p-4 animate-fade-in" onClick={onClose}>
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-stone-100 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isSale ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-stone-900">
                Factura {tx.invoice}
              </h3>
              <p className="truncate text-xs text-stone-500">
                {isSale ? 'Venta' : 'Compra'} a {tx.counterparty} · {tx.dateLabel}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-stone-700" aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-stone-100 bg-stone-50/60 px-5 py-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-stone-500">
            Entrega: <b className="text-stone-700">{del.label}</b>
          </span>
          <span className="inline-flex items-center gap-1.5 text-stone-500">
            Pago: <b className="text-stone-700">{pay.label}</b>
          </span>
          <span className="inline-flex items-center gap-1.5 text-stone-500">
            Total: <b className="text-stone-700">${tx.total.toLocaleString('es-CO')}</b>
          </span>
        </div>

        <div className="flex-1 overflow-y-auto bg-stone-100 p-4 sm:p-6">
          <img
            src={tx.invoiceUrl}
            alt={`Factura ${tx.invoice}`}
            className="mx-auto w-full max-w-lg rounded-xl border border-stone-200 bg-white shadow-lg"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 px-5 py-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-stone-400">
            <Printer className="h-3.5 w-3.5" /> Documento de prueba sin validez fiscal · CUFE {tx.cufe.slice(0, 12)}…
          </span>
          <a
            href={tx.invoiceUrl}
            download={`factura-${tx.invoice}.svg`}
            className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-green-900/20 transition hover:bg-green-600 active:scale-95"
          >
            <Download className="h-4 w-4" /> Descargar factura
          </a>
        </div>
      </div>
    </div>
  );
}
