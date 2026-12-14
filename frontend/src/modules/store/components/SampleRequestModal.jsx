import { useState } from 'react';
import { X, Package, Truck, CreditCard, MapPin, FileText, Check, Gift } from 'lucide-react';

import { formatCOP } from '@/shared/utils/formatters';

/**
 * Módulo 4 — Modal "Solicitar Muestra de Producto".
 * El comprador elige tipo (gratuita/paga), producto, dirección y motivo.
 */
export default function SampleRequestModal({ company, products = [], samples, onSubmit, onClose }) {
  const [type, setType] = useState(samples?.free ? 'gratuita' : 'paga');
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [qty, setQty] = useState('1');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [department, setDepartment] = useState('');
  const [purpose, setPurpose] = useState('');
  const [error, setError] = useState('');

  const product = products.find((p) => String(p.id) === String(productId)) || products[0];
  const paidEnabled = !!samples?.paid;
  const freeEnabled = !!samples?.free;
  const activeType = type === 'paga' && !paidEnabled ? 'gratuita' : type;
  const cost = activeType === 'paga' ? (samples?.paidPrice || 0) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!product) { setError('Selecciona un producto del catálogo.'); return; }
    if (!address.trim()) { setError('Ingresa la dirección de envío.'); return; }
    if (!purpose.trim()) { setError('Cuéntanos el motivo de la prueba.'); return; }
    onSubmit?.({
      product: product.name,
      productId: product.id,
      companySlug: company.slug,
      companyName: company.name,
      type: activeType,
      qty: activeType === 'paga' ? `${qty} ${samples?.paidLabel || product.unit || 'kg'} · ${formatCOP(cost)}` : `${qty} ${product.unit || 'kg'}`,
      cost,
      purpose: purpose.trim(),
      address: `${address.trim()}${city ? `, ${city.trim()}` : ''}${department ? `, ${department.trim()}` : ''}`,
      buyer: 'Tú',
    });
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 p-4 animate-fade-in" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-stone-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">Solicitar Muestra de Producto</h3>
              <p className="text-xs text-stone-500">{company.name} · Compradores mayoristas</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-stone-700" aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Tipo de muestra */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-stone-500">Tipo de muestra</label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={!freeEnabled}
                onClick={() => setType('gratuita')}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${
                  activeType === 'gratuita' ? 'border-green-600 bg-green-50/60' : 'border-stone-200 hover:border-stone-300'
                } ${!freeEnabled ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white">
                  <Gift className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-stone-800">
                    Gratuita
                    {activeType === 'gratuita' && <Check className="h-3.5 w-3.5 text-green-700" />}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500">El comprador asume el costo del flete.</p>
                </div>
              </button>

              <button
                type="button"
                disabled={!paidEnabled}
                onClick={() => setType('paga')}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${
                  activeType === 'paga' ? 'border-green-600 bg-green-50/60' : 'border-stone-200 hover:border-stone-300'
                } ${!paidEnabled ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
                  <CreditCard className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-stone-800">
                    Paga
                    {activeType === 'paga' && <Check className="h-3.5 w-3.5 text-green-700" />}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500">
                    Lote de prueba de {samples?.paidLabel || '1 kg'} · {formatCOP(samples?.paidPrice)}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Producto + cantidad */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_140px]">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-stone-500">Producto del catálogo</label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm font-semibold text-stone-700 outline-none transition focus:border-green-600 focus:bg-white"
              >
                {products.length === 0 && <option value="">Sin productos disponibles</option>}
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-stone-500">Cantidad</label>
              <div className="flex items-center rounded-xl border border-stone-200 bg-stone-50">
                <input
                  type="number"
                  min="1"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="w-full rounded-xl bg-transparent px-3.5 py-2.5 text-sm font-semibold text-stone-700 outline-none"
                />
                <span className="pr-3 text-xs font-semibold text-stone-400">{product?.unit || 'kg'}</span>
              </div>
            </div>
          </div>

          {/* Dirección */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
              <MapPin className="h-3.5 w-3.5" /> Dirección de envío
            </label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Calle, carrera, bodega o punto de entrega"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-green-600 focus:bg-white"
            />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ciudad"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-green-600 focus:bg-white"
              />
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Departamento"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-green-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Motivo */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
              <FileText className="h-3.5 w-3.5" /> Motivo de la prueba
            </label>
            <textarea
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              rows={3}
              placeholder="Ej: Evaluación para lote de 10 Toneladas"
              className="w-full resize-none rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-green-600 focus:bg-white"
            />
          </div>

          {error && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">{error}</p>}
        </div>

        {/* Resumen + acción */}
        <div className="border-t border-stone-100 bg-stone-50 px-5 py-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-stone-500">
              <Truck className="h-3.5 w-3.5 text-green-600" /> Tiempo estimado de envío: <b className="text-stone-700">{samples?.leadTimeDays || 5} días</b>
            </span>
            <span className="inline-flex items-center gap-1.5 text-stone-500">
              Costo muestra: <b className="text-stone-700">{cost > 0 ? formatCOP(cost) : 'Gratis'}</b>
              <span className="text-stone-400">· {samples?.shipping || 'comprador asume flete'}</span>
            </span>
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 py-3 text-sm font-bold text-white shadow-lg shadow-green-900/20 transition hover:bg-green-600 active:scale-[0.98]"
          >
            <Package className="h-4 w-4" /> Enviar solicitud de muestra
          </button>
        </div>
      </form>
    </div>
  );
}
