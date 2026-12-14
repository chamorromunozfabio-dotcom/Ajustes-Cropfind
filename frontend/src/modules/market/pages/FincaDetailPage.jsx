import { Award, MapPin, MessageCircle, Sprout, Trophy } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import SafeImage from '@/shared/components/ui/SafeImage';
import { useInventory } from '@/modules/inventory/context/InventoryContext';
import { findFincaBySlug } from '@/modules/market/data/fincas';
import { products as marketProducts } from '@/shared/data/mockData';
import { buildWhatsAppLink } from '@/shared/utils/whatsapp';

const numberFormatter = new Intl.NumberFormat('es-CO');
const isImage = (value) =>
  typeof value === 'string' &&
  (value.startsWith('data:image') || value.startsWith('http://') || value.startsWith('https://'));

function ProductCard({ product, secondary = false, onView }) {
  const isOutOfStock =
    product.availability === 'Agotado' ||
    product.inventoryStatus === 'out' ||
    Number(product.availableQty) <= 0;

  return (
    <article
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E7DECD] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div
        className={`relative w-full flex-shrink-0 overflow-hidden bg-[#F3ECDD] ${
          secondary ? 'aspect-[4/3]' : 'aspect-[16/10]'
        }`}
      >
        {isImage(product.image) ? (
          <SafeImage
            src={product.image}
            alt={product.name}
            width={secondary ? 320 : 640}
            height={secondary ? 240 : 400}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
            fallback="Cultivo"
          />
        ) : (
          <span
            className="flex h-full items-center justify-center text-4xl"
            style={{ backgroundColor: product.imageBg }}
            aria-hidden="true"
          >
            {product.image || '🌿'}
          </span>
        )}
        {!secondary && product.featured && (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2.5 py-1 text-[10px] font-bold text-amber-950 shadow-sm">
            <Trophy className="h-3 w-3" />
            Destacado
          </span>
        )}
      </div>

      <div className={`flex flex-1 flex-col ${secondary ? 'p-3' : 'p-4 sm:p-5'}`}>
        <p className="text-[10px] font-black uppercase tracking-wider text-[#8D6E63]">
          {product.category || 'Producción'}
        </p>
        <h3
          className={`mt-1 font-display font-extrabold leading-snug text-[#3E2723] ${
            secondary ? 'line-clamp-2 min-h-9 text-xs' : 'text-base sm:text-lg'
          }`}
        >
          {product.name}
        </h3>

        <p className={`mt-2 text-[10px] ${isOutOfStock ? 'text-rose-700' : 'text-[#6D4C41]'}`}>
          {isOutOfStock
            ? 'Sin disponibilidad actual'
            : `${numberFormatter.format(product.availableQty)} ${product.unit} disponibles`}
        </p>

        <button
          type="button"
          onClick={() => onView(product)}
          className="mt-auto w-full rounded-lg border border-[#87998D] px-3 py-2 text-xs font-bold text-[#294E2F] transition hover:bg-[#EAF2E4]"
        >
          {secondary ? 'Ver disponibilidad' : 'Ver detalles'}
        </button>
      </div>
    </article>
  );
}

/** --- COMPONENTS REUTILIZABLES --- */

/** Sidebar izquierdo: ficha completa de la finca */
function FarmSidebar({ finca }) {
  const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(finca.location)}&output=embed`;

  return (
    <aside className="min-w-0 sm:w-[320px] sm:flex-shrink-0">
      <div className="space-y-4 sm:sticky sm:top-24">
        {/* Banner superior marrón con ícono de brote */}
        <section className="rounded-3xl border border-[#E7DECD] bg-white shadow-sm sm:rounded-2xl sm:shadow-md">
          <div className="relative h-24 overflow-hidden rounded-t-3xl bg-gradient-to-br from-[#5D4037] to-[#3E2723] sm:h-28 sm:rounded-t-2xl">
            <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent" />
            <Sprout
              className="absolute left-4 top-1/2 h-9 w-9 -translate-y-1/2 text-white/50"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 -mt-12 flex items-end gap-3 px-4 pb-4 sm:px-3 lg:px-5">
            <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border-4 border-white bg-[#F3ECDD] shadow-md sm:h-16 sm:w-16 lg:h-24 lg:w-24">
              {isImage(finca.logo) ? (
                <SafeImage
                  src={finca.logo}
                  alt={`Logo de ${finca.name}`}
                  width={200}
                  height={200}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                  fallback="Finca"
                />
              ) : (
                <span className="flex h-full items-center justify-center text-4xl" aria-hidden="true">
                  🌱
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <h1 className="font-display text-xl font-extrabold leading-tight text-[#3E2723] sm:text-sm lg:text-xl">
                {finca.name}
              </h1>
              <p className="mt-1 flex items-start gap-1 text-xs leading-snug text-[#6D4C41] sm:text-[10px] lg:text-xs">
                <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" strokeWidth={2} />
                {finca.location}
              </p>
            </div>
          </div>

          {finca.featured && (
            <div className="px-4 pb-4 sm:px-3 lg:px-5">
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-amber-900">
                Finca destacada
              </span>
            </div>
          )}
        </section>

        {/* Tarjeta INFORMACIÓN DE LA FINCA */}
        <section className="rounded-3xl border border-[#E7DECD] bg-white p-4 sm:p-3 lg:p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-wider text-[#8D6E63]">
            Información de la finca
          </p>
          <div className="rounded-2xl border border-[#E7DECD] bg-[#FBF8F1] p-4">
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#EAF2E4]">
              <Sprout className="h-5 w-5 text-green-800" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-wider text-[#8D6E63]">
                Productor
              </p>
              <p className="mt-0.5 font-bold text-[#3E2723]">
                {finca.farmer || finca.name}
              </p>
              <p className="mt-1 text-xs text-[#8D6E63]">{finca.sector}</p>
            </div>
          </div>
          {finca.tagline && (
            <blockquote className="mt-4 border-t border-[#E7DECD] pt-4 text-sm leading-relaxed text-[#3E2723]">
              “{finca.tagline}”
            </blockquote>
          )}
          {(finca.story || finca.description) && (
            <p className="mt-3 text-xs leading-relaxed text-[#6D4C41]">
              {finca.story || finca.description}
            </p>
          )}
        </section>

        {/* Tarjeta RECONOCIMIENTOS */}
        <section className="rounded-3xl border border-[#E7DECD] bg-white p-4 shadow-sm sm:p-3 lg:p-5">
          <p className="text-[10px] font-black uppercase tracking-wider text-[#8D6E63]">
            Reconocimientos
          </p>
          <h2 className="mt-1 font-display text-lg font-extrabold text-[#3E2723]">
            Reconocimientos de la finca
          </h2>
          {finca.certifications && finca.certifications.length > 0 ? (
            <div className="mt-3 grid gap-2 xl:grid-cols-2">
              {finca.certifications.map((certification) => (
                <div
                  key={certification}
                  className="flex min-w-0 items-start gap-2 rounded-xl border border-[#E7DECD] bg-[#FBF8F1] p-3"
                >
                  <Award className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-800" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-snug text-[#3E2723]">{certification}</p>
                    <p className="mt-0.5 text-[10px] leading-snug text-[#8D6E63]">Certificación registrada en el perfil</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-xl bg-[#FBF8F1] p-3 text-xs text-[#8D6E63]">
              No hay reconocimientos registrados.
            </p>
          )}
        </section>

        {/* Tarjeta MAPA */}
        <section className="rounded-3xl border border-[#E7DECD] bg-white p-4 shadow-sm sm:p-3 lg:p-5">
          <p className="text-[10px] font-black uppercase tracking-wider text-[#8D6E63]">
            Mapa
          </p>
          <h2 className="mt-1 mb-3 font-display text-lg font-extrabold text-[#3E2723]">
            Ubicación
          </h2>
          <div className="overflow-hidden rounded-2xl border border-[#D8E5D2] bg-[#E8F1E4]">
            <iframe
              title={`Mapa de ${finca.location}`}
              src={mapUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-44 w-full border-0"
            />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-[#6D4C41]">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-green-800" />
            {finca.location}
          </p>
        </section>

        {/* Acciones CTA */}
        <a
          href={buildWhatsAppLink(finca.whatsapp, `Hola ${finca.farmer || finca.name}, vi tu finca ${finca.name} en CropFind y me gustaría conversar sobre nuestros productos.`) }
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-black text-[#064e2b] shadow-sm transition hover:bg-[#1ebe5d] active:scale-[0.98]"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={2.25} />
          Contactar con la finca
        </a>
      </div>
    </aside>
  );
}

/** Sección superior derecha: Productos Principales destacados */
function FeaturedProductsSection({ products, onView }) {
  return (
    <section className="mb-8">
      <header className="mb-4">
        <h2 className="font-display text-xl font-extrabold uppercase text-[#3E2723] sm:text-2xl">
          Productos principales
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#6D4C41]">
          Productos destacados cosechados directamente en la finca
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onView={onView} />
        ))}
      </div>
    </section>
  );
}

/** Sección inferior derecha: Otros productos */
function SecondaryProductsSection({ products, onView }) {
  return (
    <section className="mt-9 border-t border-[#E7DECD] pt-7">
      <header className="mb-4">
        <h2 className="font-display text-xl font-extrabold uppercase text-[#3E2723] sm:text-2xl">
          Otros productos que también venden las fincas
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#6D4C41]">
          Variedad complementaria de temporada disponible para pedidos
        </p>
      </header>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} secondary onView={onView} />
          ))}
        </div>
      ) : (
        <p className="mt-3 rounded-xl bg-[#FBF8F1] p-3 text-xs text-[#8D6E63]">
          No hay otros productos registrados.
        </p>
      )}
    </section>
  );
}

export default function FincaDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { resolveProduct } = useInventory();
  const finca = findFincaBySlug(slug);

  if (!finca) return <Navigate to="/fincas" replace />;

  const farmProducts = marketProducts
    .filter((product) => product.companyId === finca.id)
    .map(resolveProduct);
  const featuredProducts = farmProducts.filter((product) => product.featured);
  const primaryProducts = featuredProducts.length ? featuredProducts : farmProducts.slice(0, 3);
  const primaryProductIds = new Set(primaryProducts.map((product) => product.id));
  const secondaryProducts = farmProducts.filter((product) => !primaryProductIds.has(product.id));
  const openProduct = (product) =>
    navigate(`/fincas/${finca.slug}/detail/productos/${product.id}`);

  return (
    <main className="min-h-screen bg-[#F7F5EF]">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Link
          to="/fincas"
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E7DECD] bg-white px-4 py-2 text-sm font-bold text-[#5D4037] shadow-sm transition hover:border-green-700/30 hover:text-green-800"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            fill="none"
          >
            <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth={2} fill="none" />
          </svg>
          Volver a fincas
        </Link>

        {/* Layout principal: sidebar izq + contenido der */}
        <div className="grid items-start gap-6 sm:grid-cols-[minmax(320px,320px)_minmax(0,1.6fr)] sm:gap-4 lg:gap-8">
          <FarmSidebar finca={finca} />

          <section className="min-w-0">
            <FeaturedProductsSection products={primaryProducts} onView={openProduct} />
            <SecondaryProductsSection products={secondaryProducts} onView={openProduct} />
          </section>
        </div>
      </div>
    </main>
  );
}