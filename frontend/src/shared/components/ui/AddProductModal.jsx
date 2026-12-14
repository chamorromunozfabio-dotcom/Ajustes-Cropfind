import { useMemo, useState } from 'react';
import { X, Plus, Pencil, ImageIcon, Check, Trash2, Upload, Star, Award, Camera } from 'lucide-react';
import { categories } from '@/shared/data/mockData';
import { useTimeout } from '@/shared/hooks/useTimeout';
import FieldHint from '@/shared/components/ui/FieldHint';
import { onlyDigits } from '@/shared/utils/validators';

// Unidades coherentes según el tipo de producto: evita publicar café "por litros".
const unitsByCategory = {
  cafe: ['Kg', 'Libra (500 g)', 'Arroba (12,5 kg)', 'Saco (70 kg)', 'Caja (50 kg)', 'Canastilla'],
  cacao: ['Kg', 'Arroba (12,5 kg)', 'Bulto (50 kg)', 'Saco (70 kg)', 'Caja', 'Canastilla'],
  frutas: ['Kg', 'Caja', 'Canastilla', 'Bulto', 'Docena', 'Unidad'],
  hortalizas: ['Kg', 'Libra (500 g)', 'Atado / manojo', 'Canastilla', 'Caja', 'Bulto'],
  lacteos: ['Litro', 'Galón', 'Botella', 'Kg', 'Unidad'],
  insumos: ['Kg', 'Litro', 'Galón', 'Saco (50 kg)', 'Bulto', 'Frasco', 'Bolsa'],
  maquinaria: ['Unidad', 'Equipo', 'Kit', 'Juego'],
};
const DEFAULT_UNITS = ['Kg', 'Unidad', 'Litro'];

const certificationsSuggestions = [
  '100% colombiano', 'Origen único', 'Orgánico', 'Comercio justo',
  'Rainforest Alliance', 'Alta fermentación', 'Grano especial', 'De exportación',
];

const MAX_PHOTOS = 5;
const MIN_SALE_QTY = 100;
const MAX_DISCOUNT = 90;

const readFileAsDataURL = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

const toInt = (value) => Math.floor(Number(value));

// Estado inicial único para alta y edición: evita duplicar ~30 campos.
const buildInitialForm = (product) => ({
  name: product?.name || '',
  category: categories.find((c) => c.label === product?.category)?.id || categories[1]?.id || 'frutas',
  subcategory: product?.subcategory || '',
  price: product?.price != null ? String(product.price) : '',
  unit: product?.unit || 'Kg',
  availability: product?.availability || 'Disponible',
  availableQty: product?.availableQty != null ? String(product.availableQty) : '',
  minOrder: product?.minOrder != null ? String(product.minOrder) : String(MIN_SALE_QTY),
  maxOrder: product?.maxOrder != null ? String(product.maxOrder) : '',
  negotiable: product?.negotiable ?? true,
  variety: product?.variety || '',
  presentation: product?.presentation || '',
  origin: product?.origin || '',
  deliveryMethod: product?.deliveryMethod || '',
  dispatchTime: product?.dispatchTime || '',
  cover: product?.cover || '',
  photos: Array.isArray(product?.photos) ? product.photos : [],
  certifications: Array.isArray(product?.certifications) ? product.certifications : [],
  description: product?.description || '',
  discountEnabled: Number(product?.discount) > 0,
  discountPercent: Number(product?.discount) > 0 ? String(product.discount) : '',
  discountStart: product?.discountStart || '',
  discountEnd: product?.discountEnd || '',
});

// Una sola fuente de verdad para validar y pintar errores.
const getFormValidation = (form) => {
  const availableQtyNum = toInt(form.availableQty);
  const minOrderNum = toInt(form.minOrder);
  const discountNum = toInt(form.discountPercent);
  const hasPhoto = !!form.cover || form.photos.length > 0;
  const hasValidQty = Number.isFinite(availableQtyNum) && availableQtyNum >= MIN_SALE_QTY;
  const hasValidMinOrder = Number.isFinite(minOrderNum)
    && minOrderNum >= MIN_SALE_QTY
    && (!hasValidQty || minOrderNum <= availableQtyNum);
  const hasValidDiscount = !form.discountEnabled || (
    Number.isFinite(discountNum)
    && discountNum > 0
    && discountNum <= MAX_DISCOUNT
    && !!form.discountStart
    && !!form.discountEnd
    && form.discountStart <= form.discountEnd
  );

  return { availableQtyNum, minOrderNum, discountNum, hasPhoto, hasValidQty, hasValidMinOrder, hasValidDiscount };
};

const normalizeStock = (value) => Math.max(MIN_SALE_QTY, toInt(value) || MIN_SALE_QTY);
const normalizeMinOrder = (value, stock) => Math.min(stock, Math.max(MIN_SALE_QTY, toInt(value) || MIN_SALE_QTY));
const normalizeDiscount = (value) => Math.min(MAX_DISCOUNT, Math.max(1, toInt(value) || 0));

const buildProductPayload = ({ product, form, companyId, companyName }) => {
  const activeCategory = categories.find((c) => c.id === form.category);
  const stock = normalizeStock(form.availableQty);
  const minOrder = normalizeMinOrder(form.minOrder, stock);
  const discount = form.discountEnabled ? normalizeDiscount(form.discountPercent) : 0;

  return {
    ...product,
    id: product?.id || Date.now(),
    name: form.name.trim(),
    category: activeCategory?.label || categories[1]?.label || form.category,
    subcategory: form.subcategory.trim(),
    price: Number(form.price),
    unit: form.unit,
    availability: form.availability,
    availableQty: stock,
    minOrder,
    maxOrder: Math.max(minOrder, toInt(form.maxOrder) || stock),
    negotiable: form.negotiable,
    variety: form.variety.trim(),
    presentation: form.presentation.trim(),
    origin: form.origin.trim(),
    deliveryMethod: form.deliveryMethod,
    dispatchTime: form.dispatchTime.trim(),
    cover: form.cover || null,
    photos: [...form.photos],
    certifications: [...form.certifications],
    image: form.cover || form.photos[0] || '',
    imageBg: '#f4f1ea',
    companyId,
    companyName,
    companyVerified: product?.companyVerified || false,
    description: form.description.trim() || `${form.name.trim()} de ${companyName}, listo para cotizar.`,
    tags: [form.availability],
    featured: product?.featured || false,
    discount,
    discountStart: discount > 0 ? form.discountStart : '',
    discountEnd: discount > 0 ? form.discountEnd : '',
  };
};

const fieldClass = 'w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2 transition-all';
const validFieldClass = `${fieldClass} border-stone-200 focus:border-green-500 focus:ring-green-500/20`;
const invalidFieldClass = `${fieldClass} border-red-300 focus:border-red-400 focus:ring-red-500/15`;

function QuantityAndMinimumFields({ form, set, validation }) {
  const { hasValidQty, hasValidMinOrder } = validation;

  return (
    <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-stone-800">Cantidad y mínimo de venta</h3>
          <p className="mt-1 text-[11px] text-stone-500">
            Para publicar, la cantidad disponible debe ser de <span className="font-semibold text-stone-700">{MIN_SALE_QTY} en adelante</span>.
          </p>
        </div>
        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
          Mín. {MIN_SALE_QTY}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-500">Cantidad disponible ({form.unit})</label>
          <input
            type="number"
            min={MIN_SALE_QTY}
            step="1"
            value={form.availableQty}
            onChange={set('availableQty')}
            placeholder={`Ej: ${MIN_SALE_QTY}`}
            className={form.availableQty && !hasValidQty ? invalidFieldClass : validFieldClass}
          />
          {form.availableQty && !hasValidQty && (
            <p className="mt-1 text-[11px] text-red-600">La cantidad mínima para publicar es {MIN_SALE_QTY}.</p>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-500">Mínimo de venta ({form.unit})</label>
          <input
            type="number"
            min={MIN_SALE_QTY}
            step="1"
            value={form.minOrder}
            onChange={set('minOrder')}
            placeholder={`Ej: ${MIN_SALE_QTY}`}
            className={form.minOrder && !hasValidMinOrder ? invalidFieldClass : validFieldClass}
          />
          {form.minOrder && !hasValidMinOrder && (
            <p className="mt-1 text-[11px] text-red-600">
              El mínimo debe ser {MIN_SALE_QTY} o más y no mayor a la cantidad disponible.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function DiscountFields({ form, set, setForm, validation }) {
  const { hasValidDiscount, discountNum } = validation;
  const price = Number(form.price) || 0;
  const discountedPrice = Math.round(price * (1 - discountNum / 100));

  const toggleDiscount = () => setForm((current) => ({
    ...current,
    discountEnabled: !current.discountEnabled,
    discountPercent: !current.discountEnabled ? current.discountPercent : '',
    discountStart: !current.discountEnabled ? current.discountStart : '',
    discountEnd: !current.discountEnabled ? current.discountEnd : '',
  }));

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-stone-800">Descuento</h3>
          <p className="mt-1 text-[11px] text-stone-500">Opcional. Define porcentaje y vigencia para mostrar una oferta en tu vitrina.</p>
        </div>
        <button
          type="button"
          onClick={toggleDiscount}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${form.discountEnabled ? 'bg-emerald-600' : 'bg-stone-300'}`}
          aria-pressed={form.discountEnabled}
          aria-label="Activar descuento"
        >
          <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${form.discountEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
      </div>

      {form.discountEnabled && (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-500">Descuento (%)</label>
            <input
              type="number"
              min="1"
              max={MAX_DISCOUNT}
              value={form.discountPercent}
              onChange={set('discountPercent')}
              placeholder="Ej: 10"
              className={validFieldClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-500">Fecha inicio</label>
            <input
              type="date"
              value={form.discountStart}
              onChange={set('discountStart')}
              className={validFieldClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-500">Fecha fin</label>
            <input
              type="date"
              value={form.discountEnd}
              min={form.discountStart || undefined}
              onChange={set('discountEnd')}
              className={validFieldClass}
            />
          </div>

          {!hasValidDiscount && (
            <p className="text-[11px] text-red-600 sm:col-span-3">
              Para activar el descuento indica un porcentaje (1-{MAX_DISCOUNT}) y un rango de fechas válido.
            </p>
          )}
          {hasValidDiscount && discountNum > 0 && price > 0 && (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800 sm:col-span-3">
              Precio con descuento: <span className="font-bold">${discountedPrice.toLocaleString('es-CO')}</span> por {form.unit}.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function AddProductModal({ onClose, onSave, onDelete, companyName, companyId, product }) {
  const isEditing = !!product;
  const schedule = useTimeout();
  const initialFormSnapshot = useMemo(() => JSON.stringify(buildInitialForm(product)), [product]);
  const [form, setForm] = useState(() => buildInitialForm(product));
  const [touched, setTouched] = useState({ name: false, price: false });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [newCert, setNewCert] = useState('');
  const [reading, setReading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const touch = (key) => setTouched((t) => ({ ...t, [key]: true }));
  const hasChanges = !isEditing || JSON.stringify(form) !== initialFormSnapshot;

  const nameError = !form.name.trim()
    ? 'Escribe el nombre del producto.'
    : form.name.trim().length < 2
      ? 'Mínimo 2 caracteres.'
      : '';
  const priceError = !String(form.price ?? '').trim()
    ? 'Ingresa el precio.'
    : Number(form.price) <= 0
      ? 'El precio debe ser mayor a 0.'
      : '';

  const unitOptions = (() => {
    const opts = unitsByCategory[form.category] || DEFAULT_UNITS;
    return opts.includes(form.unit) ? opts : [form.unit, ...opts];
  })();

  const validation = getFormValidation(form);
  const { hasPhoto, hasValidQty } = validation;
  const canSubmit = !nameError
    && !priceError
    && unitOptions.length > 0
    && hasPhoto
    && hasValidQty
    && validation.hasValidMinOrder
    && validation.hasValidDiscount;

  const handleCoverFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReading(true);
    try {
      const url = await readFileAsDataURL(file);
      setForm((f) => ({ ...f, cover: url }));
    } finally {
      setReading(false);
    }
  };

  const handlePhotosFile = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, MAX_PHOTOS - form.photos.length);
    e.target.value = '';
    if (!files.length) return;
    setReading(true);
    try {
      const urls = await Promise.all(files.map(readFileAsDataURL));
      setForm((f) => ({ ...f, photos: [...f.photos, ...urls].slice(0, MAX_PHOTOS) }));
    } finally {
      setReading(false);
    }
  };

  const addCert = () => {
    if (!newCert.trim()) return;
    setForm((f) => ({ ...f, certifications: [...f.certifications, newCert.trim()] }));
    setNewCert('');
  };

  const removeCert = (cert) => setForm((f) => ({ ...f, certifications: f.certifications.filter((c) => c !== cert) }));

  const handleSubmit = async () => {
    setTouched({ name: true, price: true });
    if (!canSubmit || saving || (isEditing && !hasChanges)) return;
    setSaving(true);
    try {
      await onSave(buildProductPayload({ product, form, companyId, companyName }));
      setSaved(true);
      schedule(() => setSaved(false), 900);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!confirmingDelete) { setConfirmingDelete(true); return; }
    if (onDelete) onDelete(product.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto animate-scale-in" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={`sticky top-0 z-10 px-5 py-4 flex items-center justify-between ${isEditing ? 'bg-stone-800' : 'bg-green-700'}`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              {isEditing ? <Pencil className="w-4.5 h-4.5 text-white" /> : <ImageIcon className="w-4.5 h-4.5 text-white" />}
            </div>
            <div>
              <h2 className="text-white font-bold text-base" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                {isEditing ? 'Editar producto' : 'Nuevo producto'}
              </h2>
              <p className="text-white/80 text-xs truncate max-w-[220px]">{isEditing ? form.name.trim() || product.name : `Para ${companyName}`}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {/* Fotos del producto */}
          <div className="space-y-4 mb-6">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-stone-500">Fotos del producto</label>
              <span className={`text-[11px] font-semibold ${form.photos.length >= MAX_PHOTOS ? 'text-red-500' : 'text-stone-400'}`}>
                {form.photos.length}/{MAX_PHOTOS}
              </span>
            </div>

            {/* Foto principal (opcional, recomendada) */}
            <div className={`rounded-2xl border-2 border-dashed overflow-hidden ${form.cover ? 'border-green-300' : 'border-stone-200'} ${reading ? 'opacity-70' : ''}`}>
              {form.cover ? (
                <div className="relative h-36 sm:h-40">
                  <img src={form.cover} alt="Foto principal" width={800} height={450} decoding="async" className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 p-2 flex gap-2 justify-end">
                    <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/50 backdrop-blur text-white text-[11px] font-semibold cursor-pointer hover:bg-black/60 transition-colors">
                      <Camera className="w-3 h-3" />
                      Cambiar
                      <input type="file" accept="image/*" className="hidden" onChange={handleCoverFile} />
                    </label>
                    <button
                      onClick={() => setForm((f) => ({ ...f, cover: '' }))}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/50 backdrop-blur text-white text-[11px] font-semibold hover:bg-red-600/80 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      Quitar
                    </button>
                  </div>
                </div>
              ) : (
                <label className="block h-28 sm:h-32 cursor-pointer hover:bg-green-50/60 transition-colors flex flex-col items-center justify-center gap-1.5">
                  <Star className="w-6 h-6 text-amber-400" />
                  <span className="text-xs font-semibold text-stone-600">Foto principal (opcional, recomendada)</span>
                  <span className="text-[10px] text-stone-400">Se muestra primero en tu vitrina y en el Marketplace</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleCoverFile} />
                </label>
              )}
            </div>

            {/* Galería (máx. 10) */}
            <div className="grid grid-cols-5 gap-2">
              {form.photos.map((photo, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-stone-200 group">
                  <img src={photo} alt={`Foto ${i + 1}`} width={200} height={200} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  <button
                    onClick={() => setForm((f) => ({ ...f, photos: f.photos.filter((_, idx) => idx !== i) }))}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label={`Quitar foto ${i + 1}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {form.photos.length < MAX_PHOTOS && (
                <label className="aspect-square rounded-xl border-2 border-dashed border-stone-200 hover:border-green-400 hover:bg-green-50/50 cursor-pointer flex flex-col items-center justify-center gap-1 transition-colors">
                  <Upload className="w-5 h-5 text-green-600" />
                  <span className="text-[10px] font-semibold text-stone-500">Subir</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotosFile} />
                </label>
              )}
            </div>
            <p className="text-[11px] text-stone-400">
              Fotos reales del producto (sin logos ni emojis). Mínimo 1 foto para publicar. Hasta {MAX_PHOTOS} fotos + una principal.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1.5">Nombre del producto <span className="text-red-500">*</span></label>
              <input
                value={form.name}
                onChange={set('name')}
                onBlur={() => touch('name')}
                maxLength={60}
                placeholder="Ej: Cacao Fino de Aroma 58%"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  touched.name && nameError
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-stone-200 focus:border-green-500 focus:ring-green-500/20'
                }`}
              />
              <FieldHint touched={touched.name} error={nameError} hint="Mínimo 2 caracteres" />
            </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1.5">Categoría</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => {
                    const opts = unitsByCategory[e.target.value] || DEFAULT_UNITS;
                    return { ...f, category: e.target.value, unit: opts.includes(f.unit) ? f.unit : opts[0] };
                  })}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                >
                  {categories.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1.5">Unidad</label>
                <select
                  value={form.unit}
                  onChange={set('unit')}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                >
                  {unitOptions.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
                <p className="text-[10px] text-stone-400 mt-1">Unidades según la categoría</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1.5">Precio por {form.unit} (COP) <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: onlyDigits(e.target.value, 10) }))}
                  onBlur={() => touch('price')}
                  placeholder="250000"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                    touched.price && priceError
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-stone-200 focus:border-green-500 focus:ring-green-500/20'
                  }`}
                />
                <FieldHint touched={touched.price} error={priceError} hint="Solo números · mayor a 0 COP" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1.5">Subcategoría</label>
                <input
                  value={form.subcategory}
                  onChange={set('subcategory')}
                  maxLength={60}
                  placeholder="Ej: Café especial"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                />
              </div>
            </div>

            <QuantityAndMinimumFields form={form} set={set} validation={validation} />

            <DiscountFields form={form} set={set} setForm={setForm} validation={validation} />

            {/* Reconocimientos del producto (ilimitados) */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 mb-1.5">
                <Award className="w-3.5 h-3.5 text-amber-500" />
                Reconocimientos del producto <span className="font-normal text-stone-400">(ilimitados)</span>
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {(form.certifications.length === 0 ? [] : form.certifications).map((cert) => (
                  <span key={cert} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-medium border border-amber-200">
                    <Award className="w-3 h-3" />
                    {cert}
                    <button onClick={() => removeCert(cert)} className="text-amber-400 hover:text-red-500 transition-colors" aria-label={`Quitar ${cert}`}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={newCert}
                  onChange={(e) => setNewCert(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCert(); } }}
                  placeholder="Ej: Café 100% colombiano"
                  maxLength={60}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                />
                <button
                  onClick={addCert}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold transition-all"
                  aria-label="Agregar reconocimiento"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {(certificationsSuggestions.length > 0) && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {certificationsSuggestions
                    .filter((s) => !form.certifications.includes(s))
                    .slice(0, 4)
                    .map((s) => (
                      <button
                        key={s}
                        onClick={() => setForm((f) => ({ ...f, certifications: [...f.certifications, s] }))}
                        className="px-2.5 py-1 rounded-full border border-stone-200 text-[11px] text-stone-500 hover:border-amber-300 hover:text-amber-700 hover:bg-amber-50 transition-all"
                      >
                        + {s}
                      </button>
                    ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1.5">Descripción</label>
              <textarea
                value={form.description}
                onChange={set('description')}
                rows={3}
                maxLength={200}
                placeholder="Origen, calidad, presentación, condiciones de venta..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all resize-none"
              />
            </div>

            <div className="border-t border-stone-100 pt-5">
              <h3 className="text-sm font-bold text-stone-800">Ficha técnica y calidad</h3>
              <p className="mt-1 text-[11px] text-stone-400">Ayuda a los compradores B2B a entender exactamente qué ofreces.</p>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-500 mb-1.5">Variedad o tipo específico</label>
                  <input value={form.variety} onChange={set('variety')} maxLength={80} placeholder="Ej. Arábica Castillo" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-500 mb-1.5">Estado o presentación</label>
                  <input value={form.presentation} onChange={set('presentation')} maxLength={80} placeholder="Ej. Fresco, seco, envasado" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-500 mb-1.5">Ubicación de origen / despacho</label>
                  <input value={form.origin} onChange={set('origin')} maxLength={100} placeholder="Ej. Bucaramanga, Santander" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500" />
                </div>
              </div>
            </div>

            <div className="border-t border-stone-100 pt-5">
              <h3 className="text-sm font-bold text-stone-800">Logística y envío</h3>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-500 mb-1.5">Método de entrega</label>
                  <select value={form.deliveryMethod} onChange={set('deliveryMethod')} className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500">
                    <option value="">Selecciona una opción</option>
                    <option value="Retiro en sede / bodega del vendedor">Retiro en sede / bodega</option>
                    <option value="Envío a cargo del vendedor">Envío a cargo del vendedor</option>
                    <option value="Flete a convenir con el comprador">Flete a convenir</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-500 mb-1.5">Tiempo estimado de despacho</label>
                  <input value={form.dispatchTime} onChange={set('dispatchTime')} maxLength={60} placeholder="Ej. 1 a 3 días hábiles" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500" />
                </div>
              </div>
            </div>

            {!hasPhoto && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-600 font-medium">
                Sube al menos una foto real del producto para publicarlo.
              </div>
            )}

            {(form.availableQty && !hasValidQty) && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-600 font-medium">
                La cantidad disponible y el mínimo de venta deben ser de 100 en adelante.
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={!canSubmit || reading || saving || (isEditing && !hasChanges)}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold text-sm transition-all duration-200 active:scale-95 shadow-lg ${
                saved
                  ? 'bg-green-600'
                  : !canSubmit || reading || saving || (isEditing && !hasChanges)
                    ? 'bg-stone-200 text-stone-400 shadow-none cursor-not-allowed'
                    : 'bg-green-700 hover:bg-green-600 shadow-green-900/20'
              }`}
            >
              {saving ? (
                <>
                  <Check className="w-4 h-4 animate-pulse" />
                  Guardando...
                </>
              ) : saved ? (
                <>
                  <Check className="w-4 h-4" />
                  ¡Guardado!
                </>
              ) : reading ? (
                <>
                  <ImageIcon className="w-4 h-4 animate-pulse" />
                  Procesando fotos...
                </>
              ) : isEditing ? (
                <>
                  <Check className="w-4 h-4" />
                  Guardar cambios
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Publicar producto
                </>
              )}
            </button>

            {isEditing && onDelete && (
              <button
                onClick={handleDelete}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border font-bold text-sm transition-all duration-200 active:scale-95 ${
                  confirmingDelete
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'border-red-200 bg-red-50/60 text-red-600 hover:bg-red-100'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                {confirmingDelete ? '¿Eliminar producto? Haz clic otra vez' : 'Eliminar producto'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}