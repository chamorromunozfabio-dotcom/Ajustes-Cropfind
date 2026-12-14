import { useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  Images,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  ShoppingBasket,
} from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import SafeImage from '@/shared/components/ui/SafeImage';
import { useInventory } from '@/modules/inventory/context/InventoryContext';
import { companies, products as marketProducts } from '@/shared/data/mockData';
import { findFincaBySlug } from '@/modules/market/data/fincas';
import { buildWhatsAppLink } from '@/shared/utils/whatsapp';

const MINIMUM_KG = 100;
const KG_STEP = 10;

const numberFormatter = new Intl.NumberFormat('es-CO');
const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const isImage = (value) =>
  typeof value === 'string' &&
  (value.startsWith('data:image') ||
    value.startsWith('http://') ||
    value.startsWith('https://'));

function getPhotos(product) {
  return [
    product.cover,
    ...(Array.isArray(product.photos) ? product.photos : []),
    product.image,
  ]
    .filter(isImage)
    .filter((photo, index, photos) => photos.indexOf(photo) === index)
    .slice(0, 5);
}

function formatHarvestDate(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function ProductGallery({ product }) {
  const photos = getPhotos(product);
  const [activePhoto, setActivePhoto] = useState(0);

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E7DECD] bg-white shadow-sm">
      <div className="relative aspect-[4/3] bg-[#F3ECDD] sm:aspect-[16/10]">
        {photos.length > 0 ? (
          <SafeImage
            src={photos[activePhoto]}
            alt={`${product.name}, foto ${activePhoto + 1}`}
            width={1000}
            height={700}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover"
            fallback="Producto"
          />
        ) : (
          <div
            className="flex h-full items-center justify-center text-7xl"
            style={{ backgroundColor: product.imageBg }}
            aria-label={`Imagen no disponible para ${product.name}`}
          >
            {product.image || '🌿'}
          </div>
        )}
        {photos.length > 0 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-bold text-white">
            {activePhoto + 1}/{photos.length}
          </span>
        )}
      </div>

      {photos.length > 1 && (
        <div className="grid grid-cols-5 gap-2 p-3 sm:p-4">
          {photos.map((photo, index) => (
            <button
              key={photo}
              type="button"
              onClick={() => setActivePhoto(index)}
              aria-label={`Ver foto ${index + 1} de ${product.name}`}
              aria-pressed={activePhoto === index}
              className={`overflow-hidden rounded-xl border-2 transition ${
                activePhoto === index
                  ? 'border-green-800'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <SafeImage
                src={photo}
                alt=""
                width={160}
                height={120}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
                fallback="Foto"
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function FarmProductCard({ fincaSlug, product }) {
  const stock = Math.max(0, Number(product.availableQty) || 0);
  const image = getPhotos(product)[0];
  const isOutOfStock =
    product.availability === 'Agotado' ||
    product.inventoryStatus === 'out' ||
    stock <= 0;

  return (
    <Link
      to={`/fincas/${fincaSlug}/detail/productos/${product.id}`}
      className="group overflow-hidden rounded-xl border border-[#E7DECD] bg-white transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="aspect-[4/3] overflow-hidden bg-[#F3ECDD]">
        {image ? (
          <SafeImage
            src={image}
            alt={product.name}
            width={320}
            height={240}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition group-hover:scale-[1.02]"
            fallback="Cultivo"
          />
        ) : (
          <div
            className="flex h-full items-center justify-center text-4xl"
            style={{ backgroundColor: product.imageBg }}
            aria-hidden="true"
          >
            {product.image || '🌿'}
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="line-clamp-2 min-h-9 text-xs font-bold leading-snug text-[#3E2723]">
          {product.name}
        </p>
        <p className={`mt-1 text-[10px] ${isOutOfStock ? 'text-rose-700' : 'text-[#6D4C41]'}`}>
          {isOutOfStock
            ? 'Sin disponibilidad actual'
            : `${numberFormatter.format(stock)} ${product.unit || 'unidades'} disponibles`}
        </p>
        <span className="mt-2 inline-block text-[10px] font-bold text-green-800 group-hover:underline">
          Ver disponibilidad
        </span>
      </div>
    </Link>
  );
}

export default function FarmProductDetailPage() {
  const { slug, productId } = useParams();
  const { resolveProduct } = useInventory();
  const [selection, setSelection] = useState(null);
  const finca = findFincaBySlug(slug);
  const originalProduct = marketProducts.find(
    (item) => item.id === Number(productId) && item.companyId === finca?.id,
  );
  const product = resolveProduct(originalProduct);
  const isKilogramProduct = product?.unit?.toLowerCase() === 'kg';
  const minimum = isKilogramProduct ? MINIMUM_KG : 1;
  const step = isKilogramProduct ? KG_STEP : 1;
  const availableQuantity = Math.max(0, Number(product?.availableQty) || 0);
  const maxQuantity = Math.floor(availableQuantity / step) * step;
  const quantity =
    selection?.productId === product?.id ? selection.quantity : minimum;
  const customQuantity =
    selection?.productId === product?.id
      ? selection.customQuantity
      : String(minimum);
  const unit = product?.unit || 'unidad';
  const unitPrice = Math.max(0, Number(product?.price) || 0);
  const totalPrice = unitPrice * quantity;
  const photos = product ? getPhotos(product) : [];
  const company = product
    ? companies.find((item) => item.id === product.companyId)
    : null;
  const otherProducts = product
    ? marketProducts
        .filter(
          (item) =>
            item.companyId === finca?.id && item.id !== product.id,
        )
        .map(resolveProduct)
    : [];
  const isOutOfStock =
    product?.availability === 'Agotado' ||
    product?.inventoryStatus === 'out' ||
    maxQuantity < minimum;
  const harvests = Array.isArray(product?.futureHarvests)
    ? product.futureHarvests
    : [];
  const orderMessage = product
    ? `Hola ${finca?.farmer || finca?.name}, quisiera solicitar una cotización por ${numberFormatter.format(quantity)} ${unit} de ${product.name}. Precio estimado en CropFind: ${unitPrice > 0 ? currencyFormatter.format(totalPrice) : 'por cotizar'}.`
    : '';
  const orderUrl = buildWhatsAppLink(finca?.whatsapp, orderMessage);
  const contactUrl = buildWhatsAppLink(
    finca?.whatsapp,
    `Hola ${finca?.farmer || finca?.name}, quisiera consultar sobre ${product?.name || 'sus productos'}.`,
  );

  if (!finca || !product) {
    return <Navigate to={finca ? `/fincas/${finca.slug}/detail` : '/fincas'} replace />;
  }

  const updateQuantity = (value) => {
    if (maxQuantity < minimum) return;
    const next = Math.min(
      maxQuantity,
      Math.max(minimum, Math.ceil(Number(value) / step) * step),
    );
    setSelection({
      productId: product.id,
      quantity: next,
      customQuantity: String(next),
    });
  };

  const handleCustomQuantity = (value) => {
    const numericValue = Number(value);
    if (!value || !Number.isFinite(numericValue) || numericValue < minimum) {
      setSelection((previous) => ({
        productId: product.id,
        quantity: previous?.productId === product.id ? previous.quantity : minimum,
        customQuantity: value,
      }));
    } else {
      const next = Math.min(
        maxQuantity,
        Math.ceil(numericValue / step) * step,
      );
      setSelection({
        productId: product.id,
        quantity: next,
        customQuantity: String(next),
      });
    }
  };

  const quickQuantities = isKilogramProduct
    ? [100, 200, 500, 1000]
    : [1, 2, 5, 10];
  const upcomingQuickQuantities = quickQuantities.filter(
    (value) => value <= maxQuantity,
  );

  return (
    <main className="min-h-screen bg-[#FBF8F1]">
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <nav aria-label="Ruta de navegación" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-[#6D4C41]">
          <Link to="/empresas" className="hover:text-green-800">Mercado</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/fincas" className="hover:text-green-800">Fincas</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            to={`/fincas/${finca.slug}/detail`}
            className="max-w-40 truncate hover:text-green-800 sm:max-w-none"
          >
            {finca.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-[#3E2723]">{product.name}</span>
        </nav>

        <Link
          to={`/fincas/${finca.slug}/detail`}
          className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#5D4037] hover:text-green-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a {finca.name}
        </Link>

        <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="min-w-0 space-y-4">
            <Link
              to={`/fincas/${finca.slug}/detail`}
              className="flex items-center gap-3 rounded-xl border border-[#E7DECD] bg-white p-3 shadow-sm transition hover:shadow-md"
            >
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F3ECDD]">
                {isImage(finca.logo) ? (
                  <SafeImage
                    src={finca.logo}
                    alt={`Logo de ${finca.name}`}
                    width={48}
                    height={48}
                    className="h-full w-full object-cover"
                    fallback="Finca"
                  />
                ) : (
                  <span aria-hidden="true">🌱</span>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#3E2723]">{finca.name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-[#6D4C41]">
                  <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                  {finca.location}
                </p>
              </div>
            </Link>

            <ProductGallery key={product.id} product={product} />

            {photos.length > 0 && (
              <p className="flex items-center gap-1.5 text-[11px] text-[#8D6E63]">
                <Images className="h-3.5 w-3.5" />
                {photos.length} de máximo 5 fotos
              </p>
            )}
          </div>

          <div className="min-w-0 space-y-4">
            <header className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-[#8D6E63]">
                  {product.featured ? 'Variedad principal' : product.category || 'Producto'}
                  {company ? ` · ${company.name}` : ''}
                </p>
                <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-[#3E2723] sm:text-3xl">
                  {product.name}
                </h1>
              </div>
              <span className="flex-shrink-0 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900">
                {product.availability || 'Disponible'}
              </span>
            </header>

            {product.description && (
              <p className="text-sm leading-relaxed text-[#6D4C41]">{product.description}</p>
            )}

            <section className="rounded-xl border border-[#E7DECD] bg-white p-4 shadow-sm sm:p-5">
              <h2 className="text-xs font-black uppercase tracking-wide text-[#3E2723]">
                Disponibilidad actual
              </h2>
              <div className="mt-2 rounded-lg border border-[#E7DECD] bg-[#FBF8F1] p-3">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <strong className="text-2xl font-extrabold tabular-nums text-[#3E2723]">
                    {numberFormatter.format(availableQuantity)} {unit}
                  </strong>
                  <span className="text-sm text-[#5D4037]">
                    disponibles en finca para entrega inmediata
                  </span>
                </div>
                {isOutOfStock && (
                  <p className="mt-1 text-xs font-semibold text-rose-700">
                    No alcanza el mínimo de pedido de {minimum} {unit}.
                  </p>
                )}
              </div>

              <div className="mt-5">
                <h3 className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-[#3E2723]">
                  <CalendarDays className="h-4 w-4 text-green-800" />
                  Calendario de futuras cosechas
                </h3>
                {harvests.length > 0 ? (
                  <ol className="mt-3 space-y-3">
                    {harvests.map((harvest, index) => (
                      <li
                        key={`${harvest.date}-${index}`}
                        className="grid gap-1 border-l-2 border-[#D8E5D2] pl-3 sm:grid-cols-[minmax(0,1fr)_auto]"
                      >
                        <div>
                          <p className="text-xs font-bold text-[#3E2723]">
                            {formatHarvestDate(harvest.date)}
                          </p>
                          {harvest.status && (
                            <p className="mt-0.5 text-[11px] text-[#6D4C41]">
                              Estado: {harvest.status}
                            </p>
                          )}
                        </div>
                        {harvest.quantity != null && (
                          <p className="text-xs font-semibold text-[#5D4037]">
                            ~{numberFormatter.format(harvest.quantity)} {unit}
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-2 text-xs leading-relaxed text-[#6D4C41]">
                    No hay información de futuras cosechas disponible para este producto.
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-xl border border-[#E7DECD] bg-white p-4 shadow-sm sm:p-5">
              <h2 className="text-xs font-black uppercase tracking-wide text-[#3E2723]">
                Calculadora de pedido por volumen ({isKilogramProduct ? 'kilogramos' : unit})
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6D4C41]">
                Pedido mínimo: {minimum} {unit}. La cantidad aumenta de {step} en {step} {unit}.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateQuantity(quantity - step)}
                  disabled={isOutOfStock || quantity <= minimum}
                  aria-label={`Reducir ${step} ${unit}`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8CDBB] text-[#5D4037] transition hover:bg-[#FBF8F1] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <output className="min-w-24 text-center text-base font-extrabold tabular-nums text-[#3E2723]">
                  {numberFormatter.format(quantity)} {unit}
                </output>
                <button
                  type="button"
                  onClick={() => updateQuantity(quantity + step)}
                  disabled={isOutOfStock || quantity + step > maxQuantity}
                  aria-label={`Aumentar ${step} ${unit}`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8CDBB] text-[#5D4037] transition hover:bg-[#FBF8F1] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <span className="text-xs text-[#6D4C41]">Incrementos de +{step} {unit}</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {upcomingQuickQuantities.map((quickQuantity) => (
                  <button
                    key={quickQuantity}
                    type="button"
                    onClick={() => updateQuantity(quickQuantity)}
                    aria-pressed={quantity === quickQuantity}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      quantity === quickQuantity
                        ? 'border-green-800 bg-[#EAF2E4] text-green-900'
                        : 'border-[#D8CDBB] bg-white text-[#5D4037] hover:bg-[#FBF8F1]'
                    }`}
                  >
                    {numberFormatter.format(quickQuantity)} {unit}
                    {quickQuantity === minimum ? ' (Mínimo)' : ''}
                  </button>
                ))}
                <label className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1">
                  <span className="text-xs font-semibold text-amber-950">Cantidad personalizada:</span>
                  <input
                    type="number"
                    min={minimum}
                    max={maxQuantity}
                    step={step}
                    value={customQuantity}
                    onChange={(event) => handleCustomQuantity(event.target.value)}
                    onBlur={() =>
                      setSelection({
                        productId: product.id,
                        quantity,
                        customQuantity: String(quantity),
                      })
                    }
                    disabled={isOutOfStock}
                    aria-label={`Cantidad personalizada en ${unit}`}
                    className="w-20 bg-transparent text-xs font-bold text-amber-950 outline-none disabled:opacity-50"
                  />
                  <span className="text-xs text-amber-950">{unit}</span>
                </label>
              </div>

              <div className="mt-4 rounded-lg border border-[#E7DECD] bg-[#FBF8F1] p-3">
                {unitPrice > 0 ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#3E2723]">
                        Precio calculado para {numberFormatter.format(quantity)} {unit}:
                      </p>
                      <strong className="text-lg font-extrabold text-[#3E2723]">
                        {currencyFormatter.format(totalPrice)} COP
                      </strong>
                    </div>
                    <p className="mt-1 text-[11px] text-[#6D4C41]">
                      {currencyFormatter.format(unitPrice)} COP por {unit} × {numberFormatter.format(quantity)} {unit}
                    </p>
                  </>
                ) : (
                  <p className="text-sm font-semibold text-[#3E2723]">
                    Precio por cotizar con la finca.
                  </p>
                )}
              </div>
              <p className="mt-2 text-[10px] text-[#8D6E63]">
                El pedido mínimo es de {minimum} {unit}; el transporte se acuerda con la finca.
              </p>
            </section>

            <div className="grid gap-2 sm:grid-cols-2">
              <a
                href={orderUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={isOutOfStock}
                onClick={(event) => {
                  if (isOutOfStock) event.preventDefault();
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-center text-sm font-bold text-white transition ${
                  isOutOfStock
                    ? 'cursor-not-allowed bg-stone-400'
                    : 'bg-[#507457] hover:bg-[#3F6347]'
                }`}
              >
                {isOutOfStock ? <PackageCheck className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                Solicitar pedido / cotización
              </a>
              <a
                href={contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#87998D] bg-white px-4 py-3 text-center text-sm font-bold text-[#294E2F] transition hover:bg-[#EAF2E4]"
              >
                <ShoppingBasket className="h-4 w-4" />
                Contactar con la finca
              </a>
            </div>
          </div>
        </div>

        <section className="mt-9 border-t border-[#E7DECD] pt-6">
          <h2 className="font-display text-lg font-extrabold text-[#3E2723] sm:text-xl">
            Otras variedades y productos de la finca
          </h2>
          {otherProducts.length > 0 ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
              {otherProducts.map((otherProduct) => (
                <FarmProductCard
                  key={otherProduct.id}
                  fincaSlug={finca.slug}
                  product={otherProduct}
                />
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#6D4C41]">
              No hay otros productos publicados por esta finca.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
