import { memo } from 'react';
import { ShieldCheck, Eye, Star, Pencil, ShoppingCart } from 'lucide-react';
import SafeImage from '@/shared/components/ui/SafeImage';
import { useCart } from '@/modules/cart/context/CartContext';

// Config y formatters a nivel de módulo: antes se re-creaban (objeto de colores,
// función isImage y UN `Intl.NumberFormat` completo) en cada render de cada tarjeta.
const AVAILABILITY_COLOR = {
  'Disponible': 'text-green-600 bg-green-50',
  'Bajo Pedido': 'text-amber-600 bg-amber-50',
  'Temporada': 'text-blue-600 bg-blue-50',
  'Agotado': 'text-red-600 bg-red-50',
  'Próximamente': 'text-purple-600 bg-purple-50',
};

const isImage = (v) =>
  typeof v === 'string' &&
  (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));

import { formatCOP } from '@/shared/utils/formatters';

function ProductCardBase({ product, onSelect, onEdit, isFeatured = false }) {
  const { addToCart } = useCart();

  const mainImage = product.cover || product.photos?.[0] || product.image;
  const chips = product.certifications?.length ? product.certifications : (product.tags || []);
  const extraCerts = Math.max(0, (product.certifications?.length || 0) - 2);

  return (
    <div
      className={`bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-xl hover:border-green-200 transition-all duration-300 overflow-hidden card-hover group h-full ${onSelect ? 'cursor-pointer' : ''}`}
      onClick={() => onSelect?.(product)}
    >
      {/* Image area */}
      <div
        className="h-36 relative overflow-hidden"
        style={isImage(mainImage) ? { backgroundColor: '#f4f1ea' } : { backgroundColor: product.imageBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {isImage(mainImage) ? (
          <SafeImage src={mainImage} alt={product.name} width={800} height={600} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" fallback="Producto" />
        ) : (
          <span className="text-5xl group-hover:scale-110 transition-transform duration-300 drop-shadow-sm">{mainImage}</span>
        )}
        {/* Reconocimientos / etiquetas */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1 max-w-[70%]">
          {isFeatured && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400 text-amber-900 text-[10px] font-bold shadow-sm">
              <Star className="w-2.5 h-2.5 fill-current" />
              Destacado
            </span>
          )}
          {chips.slice(0, 2).map((tag) => (
            <span key={tag} className="px-2 py-0.5 rounded-full bg-white/85 backdrop-blur-sm text-[10px] font-semibold text-amber-700 border border-amber-200/70">
              {tag}
            </span>
          ))}
          {extraCerts > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-stone-900/70 backdrop-blur-sm text-[10px] font-semibold text-white">
              +{extraCerts}
            </span>
          )}
        </div>
        {/* Availability */}
        <span className={`absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-semibold ${AVAILABILITY_COLOR[product.availability] || 'text-stone-500 bg-stone-50'}`}>
          {product.availability}
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        <span className="text-[10px] font-semibold text-green-600 uppercase tracking-wider">{product.category}</span>
<h3 className="font-semibold text-stone-800 text-sm leading-snug mt-0.5 mb-1 group-hover:text-green-700 transition-colors line-clamp-2">{product.name}</h3>
        <p className="text-[11px] text-stone-500 leading-relaxed line-clamp-1 mb-2">{product.description}</p>
        {/* Precio */}
        <div className="mb-3">
          <span className="text-lg font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {formatCOP(product.price)}
          </span>
          <span className="text-stone-400 text-xs ml-1">/ {product.unit}</span>
        </div>
        {/* Empresa + Botones */}
        <div className="flex flex-col gap-2 border-t border-stone-100 pt-3">
          <div className="flex items-center justify-between text-[11px] text-stone-500">
            <span className="flex items-center gap-1 min-w-0">
              {product.companyVerified && <ShieldCheck className="w-3 h-3 text-green-500 flex-shrink-0" />}
              <span className="truncate">{product.companyName}</span>
            </span>
          </div>
          <div className="flex gap-2">
            {onEdit ? (
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(product); }}
                className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-green-700 text-white text-[11px] font-semibold hover:bg-green-600 transition"
              >
                <Pencil className="w-3 h-3" /> Editar
              </button>
            ) : (
              <>
                {onSelect && (
                  <>
                    <button
                      onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                      className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-green-700 text-white text-[11px] font-semibold hover:bg-green-600 transition"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" strokeWidth={1.75} /> Añadir al carrito
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onSelect(product); }}
                      className="w-9 flex items-center justify-center rounded-lg bg-green-50 text-green-700 border border-green-200 hover:bg-green-700 hover:text-white hover:border-green-700 transition"
                      title="Ver detalles"
                      aria-label={`Ver detalles de ${product.name}`}
                    >
                      <Eye size={15} />
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// memo: evita re-render de las tarjetas cuando el padre (FeaturedProducts o
// StoreManagementPage) cambia estado que no afecta a esta tarjeta.
const ProductCard = memo(ProductCardBase);

export { ProductCard };
