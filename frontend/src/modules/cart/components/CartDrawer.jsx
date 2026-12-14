import { ShoppingCart, X, Plus, Minus, Trash2 } from 'lucide-react';
import { BadgeCheck, Store, Tag, Package } from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '@/modules/cart/context/CartContext';
import { useNavigate } from 'react-router-dom';
import SafeImage from '@/shared/components/ui/SafeImage';

import { formatCOP as formatPrice } from '@/shared/utils/formatters';
import { USE_API } from '@/shared/services/apiClient';

const isImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http') || v.startsWith('https'));

export default function CartDrawer({ open, onClose }) {
  const navigate = useNavigate();
  const { items, count, subtotal, removeFromCart, setQty, clearCart, submitOrder } = useCart();

  if (!open) return null;

  const handleCheckout = async () => {
    if (!USE_API) {
      toast.info('Modo demo', {
        description: 'La facturación se activará próximamente. Tu carrito es de prueba.',
        duration: 3500,
      });
      return;
    }
    const result = await submitOrder();
    if (result.ok) {
      toast.success('Pedido enviado', {
        description: result.order?.id
          ? `Pedido #${result.order.id} registrado correctamente.`
          : 'Tu pedido fue registrado correctamente.',
        duration: 3500,
      });
      onClose();
    } else {
      toast.error('No se pudo procesar el pedido', {
        description: result.error || 'Inicia sesión o verifica el stock disponible.',
        duration: 4000,
      });
    }
  };

  const handleClear = () => {
    clearCart();
    toast.info('Carrito vaciado', {
      description: 'Se eliminaron todos los productos del pedido.',
      duration: 2500,
    });
  };

  const goToMarket = () => {
    onClose();
    navigate('/empresas');
  };

  return (
    <div className="fixed inset-0 z-[200]">
      <div
        className="absolute inset-0 bg-black/50 animate-fade-in"
        onClick={onClose}
      />
      <aside className="absolute top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center shadow-md">
              <ShoppingCart className="h-[18px] w-[18px] text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Tu carrito
              </h2>
              <p className="text-[10px] text-stone-400">
                {count} {count === 1 ? 'producto' : 'productos'} · demo
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-600 transition-colors"
            aria-label="Cerrar carrito"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          /* ── Vacío ── */
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-stone-50 flex items-center justify-center mb-4">
              <ShoppingCart className="h-7 w-7 text-stone-300" strokeWidth={1.5} />
            </div>
            <h3 className="text-base font-bold text-stone-700">Tu carrito está vacío</h3>
            <p className="text-sm text-stone-400 mt-1 mb-6">
              Explora el Mercado y añade productos para armar tu pedido de prueba.
            </p>
            <button
              onClick={goToMarket}
              className="px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-600 text-white text-sm font-semibold transition-all active:scale-95"
            >
              Ir al Mercado
            </button>
          </div>
        ) : (
          <>
            {/* ── Items ── */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {items.map(({ product, qty }) => {
                const img = product.cover || product.photos?.[0] || product.image;
                return (
                  <div key={product.id} className="rounded-2xl border border-stone-100 bg-stone-50/50 overflow-hidden">
                    <div className="flex gap-3 p-3">
                      <div
                        className="w-16 h-16 rounded-xl overflow-hidden flex items-center justify-center flex-shrink-0"
                        style={isImage(img) ? { backgroundColor: '#f4f1ea' } : { backgroundColor: product.imageBg }}
                      >
                        {isImage(img) ? (
                          <SafeImage
                            src={img}
                            alt={product.name}
                            width={64}
                            height={64}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                            fallback="Producto"
                          />
                        ) : (
                          <span className="text-2xl">{img}</span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-stone-800 leading-snug line-clamp-2">{product.name}</p>
                          <button
                            onClick={() => removeFromCart(product.id)}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
                            aria-label={`Eliminar ${product.name} del carrito`}
                            title="Eliminar del carrito"
                          >
                            <Trash2 className="h-[15px] w-[15px]" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          {product.category && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-stone-500 bg-white border border-stone-200 rounded-full px-2 py-0.5 capitalize">
                              <Tag size={10} /> {product.category}
                            </span>
                          )}
                          {product.availability && (
                            <span className="text-[10px] font-medium text-green-700 bg-green-50 rounded-full px-2 py-0.5">
                              {product.availability}
                            </span>
                          )}
                        </div>

                        {product.companyName && (
                          <p className="flex items-center gap-1 text-[10px] text-stone-500 mt-1.5">
                            <Store size={11} className="text-stone-400" />
                            <span className="truncate">{product.companyName}</span>
                            {product.companyVerified && <BadgeCheck size={11} className="text-green-600 flex-shrink-0" />}
                          </p>
                        )}
                      </div>
                    </div>

                    {product.description && (
                      <p className="px-3 text-[11px] text-stone-500 leading-relaxed line-clamp-3">{product.description}</p>
                    )}

                    {Array.isArray(product.tags) && product.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 px-3 mt-2">
                        {product.tags.map((tag) => (
                          <span key={tag} className="text-[9px] font-medium text-stone-500 bg-white border border-stone-200 rounded-full px-1.5 py-0.5">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2 px-3 mt-2.5">
                      <div className="rounded-lg bg-white border border-stone-100 py-1.5 text-center">
                        <p className="text-[9px] text-stone-400 uppercase tracking-wide">Precio</p>
                        <p className="text-[11px] font-semibold text-stone-700">{formatPrice(product.price)}</p>
                      </div>
                      <div className="rounded-lg bg-white border border-stone-100 py-1.5 text-center">
                        <p className="text-[9px] text-stone-400 uppercase tracking-wide">Unidad</p>
                        <p className="text-[11px] font-semibold text-stone-700 truncate">{product.unit || '—'}</p>
                      </div>
                      <div className="rounded-lg bg-white border border-stone-100 py-1.5 text-center">
                        <p className="text-[9px] text-stone-400 uppercase tracking-wide">Disponible</p>
                        <p className="text-[11px] font-semibold text-stone-700 truncate">
                          {product.availableQty != null ? Number(product.availableQty).toLocaleString('es-CO') : '—'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-3 py-3 mt-2.5 border-t border-stone-100">
                      <div className="flex items-center rounded-lg border border-stone-200 bg-white overflow-hidden">
                        <button
                          onClick={() => (qty === 1 ? removeFromCart(product.id) : setQty(product.id, qty - 1))}
                          className="w-7 h-7 flex items-center justify-center text-stone-500 hover:bg-stone-100 hover:text-green-700 transition-colors"
                          aria-label="Reducir cantidad"
                        >
                          <Minus className="h-[13px] w-[13px]" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-stone-800">{qty}</span>
                        <button
                          onClick={() => setQty(product.id, qty + 1)}
                          className="w-7 h-7 flex items-center justify-center text-stone-500 hover:bg-stone-100 hover:text-green-700 transition-colors"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="h-[13px] w-[13px]" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-stone-400 uppercase tracking-wide">Subtotal</p>
                        <p className="text-sm font-bold text-stone-800">{formatPrice(product.price * qty)}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Footer ── */}
            <div className="px-5 py-4 border-t border-stone-100 bg-white">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-stone-500">
                  Subtotal ({count} {count === 1 ? 'producto' : 'productos'})
                </span>
                <span className="text-sm font-semibold text-stone-700">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-stone-400 mb-2">
                <span className="flex items-center gap-1.5">
                  <Package size={13} /> Envío
                </span>
                <span>Por acordar con el vendedor</span>
              </div>
              <div className="flex items-center justify-between border-t border-stone-100 pt-3 mb-4">
                <span className="text-sm font-bold text-stone-800">Total estimado</span>
                <span className="text-lg font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {formatPrice(subtotal)}
                </span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-green-700 hover:bg-green-600 text-white text-sm font-bold transition-all active:scale-95 shadow-lg shadow-green-900/10"
              >
                <ShoppingCart className="h-[17px] w-[17px]" strokeWidth={1.75} />
                {USE_API ? 'Confirmar pedido' : 'Proceder al pago (demo)'}
              </button>
              <button
                onClick={handleClear}
                className="w-full mt-2.5 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-stone-200 text-stone-500 text-sm font-semibold transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-95"
              >
                <Trash2 className="h-[15px] w-[15px]" />
                Vaciar carrito
              </button>
              <p className="text-[10px] text-stone-400 text-center mt-2.5">
                Carrito de demostración. La facturación llegará en una próxima versión.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}