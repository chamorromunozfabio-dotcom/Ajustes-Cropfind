import { useState } from 'react';
import { X, Check, Award, MapPin, Truck, Store, ShieldCheck, ArrowRight, ShoppingCart } from 'lucide-react';
import { companies } from '@/shared/data/mockData';
import { useAuth } from '@/modules/auth/context/AuthContext';
import { useCart } from '@/modules/cart/context/CartContext';
import SafeImage from './SafeImage';
import { useNavigate } from 'react-router-dom';
import { useTimeout } from '@/shared/hooks/useTimeout';

import { formatCOP as formatPrice } from '@/shared/utils/formatters';

const isImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http') || v.startsWith('https'));

const availabilityColor = {
  'Disponible': 'text-green-700 bg-green-50 border-green-200',
  'Bajo Pedido': 'text-amber-700 bg-amber-50 border-amber-200',
  'Temporada': 'text-blue-700 bg-blue-50 border-blue-200',
  'Agotado': 'text-red-700 bg-red-50 border-red-200',
  'Sin stock': 'text-red-700 bg-red-50 border-red-200',
  'Próximamente': 'text-purple-700 bg-purple-50 border-purple-200',
};

// Todas las empresas que comercializan el producto: quien lo publica + quienes lo
// tienen en stock. Ordenadas por calificación.
const collectSellers = (product) => {
  const ids = [product.companyId, ...(product.stockCompanies || [])];
  const seen = new Set();
  return ids
    .map((id) => companies.find((c) => c.id === id))
    .filter((c) => c && !seen.has(c.id) && seen.add(c.id))
    .sort((a, b) => (b.stats?.rating || 0) - (a.stats?.rating || 0));
};

export default function ProductDetailModal({ product, onClose }) {
  const { user, openAuth } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const schedule = useTimeout();
  const [added, setAdded] = useState(false);
  const photos = product?.cover || product?.photos?.length
    ? [product?.cover, ...(product?.photos?.filter(Boolean) || [])].filter(Boolean)
    : [];
  const [activePhoto, setActivePhoto] = useState(0);
  const mainImage = isImage(product?.cover)
    ? product.cover
    : isImage(product?.photos?.[0])
      ? product.photos[0]
      : product?.image;
  const isOutOfStock =
    product?.availability === 'Agotado' || product?.inventoryStatus === 'out';
  const availabilityLabel = isOutOfStock
    ? product?.availability === 'Agotado'
      ? 'Agotado'
      : 'Sin stock'
    : product?.availability;

  if (!product) return null;

  const company = companies.find((c) => c.id === product.companyId);
  const sellers = collectSellers(product);
  const sellerSlug = company?.slug;
  const origin = product.origin || company?.location;
  const delivery = product.dispatchTime || product.deliveryMethod || 'Entrega estimada en 2 a 5 días hábiles';

  const goToStore = (slug) => {
    if (!slug) return;
    onClose();
    navigate(`/empresa/${slug}`);
  };

  const handleContact = () => {
    if (!user) { openAuth('login'); return; }
    goToStore(sellerSlug);
  };

  const handleAdd = () => {
    if (isOutOfStock) return;
    addToCart(product, 1);
    setAdded(true);
    schedule(() => setAdded(false), 1600);
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 animate-fade-in" onClick={onClose}>
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-hidden rounded-3xl bg-white shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="max-h-[92vh] overflow-y-auto overscroll-contain">
          {/* ── IMAGEN + NAV INTEGRADO ── */}
        <div className="relative h-48 sm:h-56 bg-stone-100 overflow-hidden rounded-t-3xl">
          {isImage(mainImage) ? (
            <SafeImage src={photos[activePhoto] || mainImage} alt={product.name} width={800} height={600} loading="lazy" decoding="async" className="w-full h-full object-cover" fallback="Producto" />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: product.imageBg }}>
              <span className="text-7xl drop-shadow-sm">{mainImage}</span>
            </div>
          )}

          {/* Nav integrado en la imagen - gradiente suave */}
          <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent px-4 pt-3 pb-8">
            <div className="flex items-center justify-between">
              <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors" aria-label="Cerrar">
                <X className="w-4 h-4" />
              </button>
              <span className="flex-1 text-center text-white text-xs font-semibold drop-shadow-lg">
                {product.category}
              </span>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border ${availabilityColor[availabilityLabel] || 'text-stone-600 bg-white/80 border-stone-200'}`}>
                {availabilityLabel}
              </span>
            </div>
          </div>

          {/* Fotos paginación */}
          {photos.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {photos.map((photo, i) => (
                <button key={i} onClick={() => setActivePhoto(i)}
                  className={`w-2 h-2 rounded-full border transition-all ${i === activePhoto ? 'bg-white border-white scale-110' : 'bg-white/40 border-white/50'}`} />
              ))}
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap gap-1.5 mb-2">
            {(product.tags || []).filter((t) => t !== product.availability).map((t) => (
              <span key={t} className="px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-semibold border border-green-100">{t}</span>
            ))}
          </div>
          <span className="text-[10px] font-semibold text-green-600 uppercase tracking-wider">{product.category}</span>
          <h2 className="text-xl font-bold text-stone-900 mb-2" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{product.name}</h2>

          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-2xl font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{formatPrice(product.price)}</span>
            <span className="text-stone-400 text-sm">/ {product.unit}</span>
            {product.negotiable && <span className="ml-auto rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">Precio negociable</span>}
          </div>

          {/* Descripción */}
          <div className="mb-4">
            <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Descripción</h3>
            <p className="text-stone-600 text-sm leading-relaxed">{product.description}</p>
          </div>

          {/* Ficha técnica y logística */}
          <div className="mb-5 rounded-2xl border border-stone-200 bg-stone-50 p-4">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-500">Ficha técnica y logística</h3>
            <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              {product.subcategory && <div><span className="text-stone-400">Subcategoría: </span><strong className="text-stone-700">{product.subcategory}</strong></div>}
              {product.variety && <div><span className="text-stone-400">Variedad: </span><strong className="text-stone-700">{product.variety}</strong></div>}
              {product.presentation && <div><span className="text-stone-400">Presentación: </span><strong className="text-stone-700">{product.presentation}</strong></div>}
              <div><span className="text-stone-400">Origen: </span><strong className="text-stone-700">{origin || 'Colombia'}</strong></div>
              <div><span className="text-stone-400">Entrega: </span><strong className="text-stone-700">{delivery}</strong></div>
              {product.inventoryTracked && (
                <div><span className="text-stone-400">Stock: </span><strong className="text-stone-700">{product.availableQty} {product.unit}</strong></div>
              )}
            </div>
          </div>

          {/* Reconocimientos del producto */}
          {product.certifications?.length > 0 && (
            <div className="mb-5">
              <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Reconocimientos</h3>
              <div className="flex flex-wrap gap-1.5">
                {product.certifications.map((cert) => (
                  <span key={cert} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold border border-amber-200">
                    <Award className="w-3 h-3" /> {cert}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ── TIENDA QUE LO VENDE ── */}
          {company && (
            <div className="mb-5 rounded-2xl border border-green-200 bg-green-50/60 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-green-700">Vendido por</span>
              <div className="mt-2 flex items-start gap-3">
                <div
                  className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm"
                  style={{ border: `2px solid ${company.logoColor}` }}
                >
                  {isImage(company.logo) ? (
                    <SafeImage src={company.logo} alt={company.name} width={48} height={48} className="h-full w-full object-cover" fallback="Empresa" />
                  ) : (
                    <span className="text-2xl">{company.logo}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h4 className="truncate text-sm font-bold text-stone-800">{company.name}</h4>
                    {company.verified && <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-green-600" />}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-stone-500">
                    {origin && (
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3 text-green-600" /> {origin}</span>
                    )}
                    <span className="inline-flex items-center gap-1"><Truck className="h-3 w-3 text-green-600" /> {delivery}</span>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-green-100 pt-3">
                <span className="text-lg font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {formatPrice(product.price)}
                  <span className="ml-1 text-xs font-normal text-stone-400">/ {product.unit}</span>
                </span>
                <button
                  onClick={handleContact}
                  className="flex items-center gap-1.5 rounded-xl bg-green-700 px-4 py-2 text-xs font-bold text-white shadow-md shadow-green-900/20 transition hover:bg-green-600 active:scale-95"
                >
                  Contactar <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Acción principal */}
          <button
            onClick={handleAdd}
            disabled={isOutOfStock}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all duration-200 active:scale-95 ${
              isOutOfStock
                ? 'cursor-not-allowed bg-stone-400 shadow-none'
                : added
                  ? 'bg-emerald-600 shadow-emerald-900/20'
                  : 'bg-green-700 hover:bg-green-600 shadow-green-900/20'
            }`}
          >
            {isOutOfStock ? (
              <><X className="h-4 w-4" /> Producto agotado</>
            ) : added ? (
              <><Check className="h-4 w-4" /> Añadido al carrito</>
            ) : (
              <><ShoppingCart className="h-4 w-4" strokeWidth={2} /> Añadir al carrito</>
            )}
          </button>

          {/* ── EMPRESAS QUE VENDEN ESTE PRODUCTO ── */}
          {sellers.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-500">
                <Store className="h-3.5 w-3.5" />
                Empresas que venden este producto ({sellers.length})
              </h3>
              <div className="space-y-2">
                {sellers.map((s) => (
                  <div key={s.id} className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3">
                    <div
                      className="flex h-11 w-11 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm"
                      style={{ border: `2px solid ${s.logoColor}` }}
                    >
                      {isImage(s.logo) ? (
                        <SafeImage src={s.logo} alt={s.name} width={44} height={44} className="h-full w-full object-cover" fallback="Empresa" />
                      ) : (
                        <span className="text-xl">{s.logo}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-stone-800">{s.name}</p>
                        {s.verified && <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-green-600" />}
                      </div>
                      <p className="truncate text-[11px] text-stone-500">
                        {s.sector} · {s.location} · ⭐ {s.stats?.rating}
                      </p>
                    </div>
                    <button
                      onClick={() => goToStore(s.slug)}
                      className="flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-green-200 px-3 py-2 text-xs font-bold text-green-700 transition hover:bg-green-50 hover:border-green-300 active:scale-95"
                    >
                      <Store className="h-3.5 w-3.5" />
                      Visitar tienda
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
