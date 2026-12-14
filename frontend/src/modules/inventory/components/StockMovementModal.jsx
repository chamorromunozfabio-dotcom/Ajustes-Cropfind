import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Gauge,
  Package,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useInventory } from '@/modules/inventory/context/InventoryContext';
import { getStockStatus, STOCK_STATUS } from '@/modules/inventory/utils/inventory';
import FieldHint from '@/shared/components/ui/FieldHint';
import { onlyDigits } from '@/shared/utils/validators';

const MOVEMENTS = [
  {
    id: 'entrada',
    label: 'Entrada',
    hint: 'Suma unidades al stock actual.',
    icon: ArrowDownToLine,
  },
  {
    id: 'salida',
    label: 'Salida',
    hint: 'Descuenta unidades por venta o merma.',
    icon: ArrowUpFromLine,
  },
  {
    id: 'ajuste',
    label: 'Ajuste',
    hint: 'Fija el stock exacto que tienes hoy.',
    icon: SlidersHorizontal,
  },
  {
    id: 'umbral',
    label: 'Umbral',
    hint: 'Define cuándo el agente debe avisarte.',
    icon: Gauge,
  },
];

const TONE = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function StockMovementModal({ item, onClose }) {
  const { restock, consume, setStock, setThreshold } = useInventory();
  const [movement, setMovement] = useState('entrada');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [touchedQty, setTouchedQty] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!item) return null;
  const status = STOCK_STATUS[getStockStatus(item)] || STOCK_STATUS.ok;
  const activeMovement = MOVEMENTS.find((entry) => entry.id === movement) || MOVEMENTS[0];

  const getQtyError = () => {
    const rawQty = String(quantity ?? '').trim();
    if (!rawQty) return 'Ingresa una cantidad obligatoria.';
    const value = Math.floor(Number(rawQty));
    if (!Number.isFinite(value)) return 'Ingresa un número válido.';
    if (movement === 'ajuste' ? value < 0 : value < 1) {
      return movement === 'ajuste' ? 'No puede ser negativo.' : 'La cantidad mínima es 1.';
    }
    if (movement === 'salida' && value > item.stock) {
      return `No puede superar el stock actual (${item.stock} ${item.unit}).`;
    }
    return '';
  };

  const qtyError = getQtyError();

  const handleSubmit = (event) => {
    event.preventDefault();
    setTouchedQty(true);
    if (qtyError || submitting) return;

    const value = Math.floor(Number(String(quantity).trim()));
    setSubmitting(true);

    let result;
    if (movement === 'entrada') {
      result = restock(item.productId, value, {
        note: note.trim() || 'Entrada manual desde el gestor',
      });
    } else if (movement === 'salida') {
      result = consume(item.productId, value, {
        note: note.trim() || 'Salida manual desde el gestor',
      });
    } else if (movement === 'ajuste') {
      result = setStock(
        item.productId,
        value,
        note.trim() || 'Ajuste manual desde el gestor',
      );
    } else {
      result = setThreshold(item.productId, value);
    }

    if (!result?.ok) {
      setSubmitting(false);
      toast.error(result?.error || 'No se pudo actualizar el inventario');
      return;
    }
    setSubmitting(false);

    if (movement === 'umbral') {
      toast.success('Umbral actualizado', {
        description: `El agente avisará cuando queden ${value} ${item.unit} o menos.`,
      });
    } else {
      toast.success('Inventario actualizado', {
        description: `«${item.name}» ahora tiene ${result.item?.stock ?? 0} ${item.unit}.`,
      });
    }
    onClose();
  };

  return createPortal(
    <div
      className='fixed inset-0 z-[220] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in'
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
        className='w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl animate-scale-in'
        role='dialog'
        aria-modal='true'
        aria-label={`Ajustar inventario de ${item.name}`}
      >
        <header className='flex items-start justify-between gap-3 bg-gradient-to-r from-green-950 to-emerald-900 px-5 py-4 text-white'>
          <div className='flex min-w-0 items-center gap-3'>
            <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10'>
              <Package className='h-5 w-5' />
            </span>
            <div className='min-w-0'>
              <h2 className='truncate text-sm font-bold'>Ajustar inventario</h2>
              <p className='truncate text-[11px] text-emerald-100/75'>{item.name}</p>
            </div>
          </div>
          <button
            type='button'
            onClick={onClose}
            className='rounded-full p-2 text-white/75 transition hover:bg-white/10 hover:text-white'
            aria-label='Cerrar'
          >
            <X className='h-4 w-4' />
          </button>
        </header>

        <div className='space-y-5 p-5 sm:p-6'>
          <div className='grid grid-cols-2 gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-3.5 text-sm sm:grid-cols-3'>
            <div>
              <p className='text-[10px] font-bold uppercase tracking-wide text-stone-400'>Stock actual</p>
              <p className='mt-0.5 text-lg font-black text-stone-800'>
                {item.stock} <span className='text-xs font-medium text-stone-500'>{item.unit}</span>
              </p>
            </div>
            <div>
              <p className='text-[10px] font-bold uppercase tracking-wide text-stone-400'>Umbral</p>
              <p className='mt-0.5 text-lg font-black text-stone-800'>
                {item.threshold} <span className='text-xs font-medium text-stone-500'>{item.unit}</span>
              </p>
            </div>
            <div className='col-span-2 sm:col-span-1'>
              <p className='text-[10px] font-bold uppercase tracking-wide text-stone-400'>Estado</p>
              <span className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${TONE[status.tone]}`}>
                {status.label}
              </span>
            </div>
          </div>

          <div className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
            {MOVEMENTS.map((entry) => {
              const Icon = entry.icon;
              const active = movement === entry.id;
              return (
                <button
                  key={entry.id}
                  type='button'
                  onClick={() => {
                    setMovement(entry.id);
                    setTouchedQty(false);
                    setQuantity(
                      entry.id === 'ajuste'
                        ? String(item.stock)
                        : entry.id === 'umbral'
                          ? String(item.threshold)
                          : '',
                    );
                  }}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 text-[11px] font-bold transition ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                      : 'border-stone-200 bg-white text-stone-600 hover:border-emerald-300 hover:bg-emerald-50/50'
                  }`}
                >
                  <Icon className='h-4 w-4' />
                  {entry.label}
                </button>
              );
            })}
          </div>

          <p className='rounded-xl bg-stone-50 px-3.5 py-2.5 text-xs text-stone-500'>
            {activeMovement.hint}
          </p>

          <label className='block text-xs font-bold text-stone-700'>
            {movement === 'umbral' ? 'Nuevo umbral mínimo' : 'Cantidad'} ({item.unit}) <span className='text-red-500'>*</span>
            <input
              autoFocus
              type='text'
              inputMode='numeric'
              required
              maxLength={9}
              value={quantity}
              onChange={(event) => setQuantity(onlyDigits(event.target.value, 9))}
              onBlur={() => setTouchedQty(true)}
              className={`mt-1.5 w-full rounded-xl border bg-stone-50 px-3.5 py-3 text-sm text-stone-900 outline-none transition focus:bg-white focus:ring-2 ${
                touchedQty && qtyError
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                  : 'border-stone-200 focus:border-emerald-600 focus:ring-emerald-600/15'
              }`}
              placeholder={movement === 'entrada' ? 'Ej. 500' : movement === 'salida' ? 'Ej. 50' : '0'}
            />
            <FieldHint
              touched={touchedQty}
              error={qtyError}
              hint={movement === 'ajuste' ? 'Solo números enteros (0 o más)' : 'Solo números enteros (mínimo 1)'}
            />
          </label>

          {movement !== 'umbral' && (
            <label className='block text-xs font-bold text-stone-700'>
              Nota <span className='font-normal text-stone-400'>(opcional)</span>
              <input
                type='text'
                maxLength={140}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className='mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15'
                placeholder='Ej. Compra a proveedor, venta mayorista, merma...'
              />
            </label>
          )}
        </div>

        <footer className='flex gap-2 border-t border-stone-100 bg-stone-50/60 px-5 py-3.5'>
          <button
            type='button'
            onClick={onClose}
            className='flex-1 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-stone-600 transition hover:bg-stone-50'
          >
            Cancelar
          </button>
          <button
            type='submit'
            disabled={Boolean(qtyError) || submitting}
            className='flex-1 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400 disabled:shadow-none'
          >
            {submitting ? 'Guardando...' : 'Guardar movimiento'}
          </button>
        </footer>
      </form>
    </div>,
    document.body,
  );
}
