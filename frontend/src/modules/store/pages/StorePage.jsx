import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin, Package, ShieldCheck, Phone, Search, Mail, Star, Users,
  Globe, Calendar, Building2, Tag, Eye,
  X, Clock, Trophy,
  ArrowRight, Truck, CheckCircle2, Handshake,
  ChevronRight, ChevronLeft, FlaskConical, TrendingUp, Megaphone,
} from 'lucide-react';
import { useFollow } from '@/modules/following/context/FollowContext';
import { useAuth } from '@/modules/auth/context/AuthContext';
import { useInventory } from '@/modules/inventory/context/InventoryContext';
import { companies, products } from '@/shared/data/mockData';
import VerificationBadge from '@/shared/components/ui/VerificationBadge';
import FeaturedBadge from '@/shared/components/ui/FeaturedBadge';
import RecognitionsGrid from '@/shared/components/ui/RecognitionsGrid';
import OperationalCapacity from '@/modules/store/components/OperationalCapacity';
import CertificationsPanel from '@/modules/store/components/CertificationsPanel';
import PriceTransparencyPanel from '@/modules/store/components/PriceTransparencyPanel';
import ReputationPanel from '@/modules/store/components/ReputationPanel';
import LogisticsPanel from '@/modules/store/components/LogisticsPanel';
import SampleRequestModal from '@/modules/store/components/SampleRequestModal';
import SampleRequestsPanel from '@/modules/store/components/SampleRequestsPanel';
import { buildRecognitions, getShowRecognitions } from '@/shared/utils/recognitions';
import { buildMonthlyRanking, buildProductMonthlyRanking } from '@/shared/utils/monthlyRanking';
import { buildCompanyProfile, buildSeedSampleRequests, SAMPLE_STATUS_FLOW } from '@/modules/store/data/companyProfile';
import ProductDetailModal from '@/shared/components/ui/ProductDetailModal';
import SafeImage from '@/shared/components/ui/SafeImage';
import { CompanyProfileSidebar, MobileCompanyMenu } from '@/modules/store/components/CompanyProfileSidebar';
import { buildWhatsAppLink } from '@/shared/utils/whatsapp';
import { apiRequest, USE_API } from '@/shared/services/apiClient';

const isRealImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));
const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const priceFormatter = new Intl.NumberFormat('es-CO');

const availabilityLabel = (product) => {
  if (!product) return '';
  if (product.inventoryStatus !== 'out') return product.availability;
  return product.availability === 'Agotado' ? 'Agotado' : 'Sin stock';
};

const tabs = [
  { id: 'catalog', label: 'Productos' },
  { id: 'about', label: 'Nosotros' },
  { id: 'certifications', label: 'Certificaciones' },
  { id: 'transparency', label: 'Transparencia' },
  { id: 'samples', label: 'Muestras' },
  { id: 'reputation', label: 'Reputación' },
  { id: 'logistics', label: 'Logística' },
  { id: 'recognitions', label: 'Reconocimientos' },
];

const TAB_ICONS = {
  catalog: Package,
  about: Building2,
  certifications: ShieldCheck,
  transparency: TrendingUp,
  samples: FlaskConical,
  reputation: Star,
  logistics: Truck,
  recognitions: Trophy,
};

function SectionTitle({ icon: Icon, title, subtitle }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
        <Icon className="h-4.5 w-4.5" />
      </div>
      <div>
        <h3 className="text-base font-bold text-stone-800">{title}</h3>
        {subtitle && <p className="text-xs text-stone-400">{subtitle}</p>}
      </div>
    </div>
  );
}

// ── ABOUT TAB ──────────────────────────────────────────────
function AboutTab({ company, profile }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main description */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-stone-100 p-6 shadow-sm">
            <SectionTitle icon={Building2} title="Sobre Nosotros" subtitle="Historia y quiénes somos." />
            <p className="text-stone-600 text-sm leading-relaxed">{company.about}</p>
            <p className="mt-3 text-stone-500 text-sm leading-relaxed">{company.description}</p>
          </div>

          {/* Key info grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { icon: Handshake, label: 'Representante legal', value: profile.representative },
              { icon: Calendar, label: 'Fundada en', value: company.founded },
              { icon: Trophy, label: 'Antigüedad', value: `${profile.yearsActive} años` },
              { icon: MapPin, label: 'Ubicación', value: `${profile.city}${profile.department ? `, ${profile.department}` : ''}` },
              { icon: Users, label: 'Empleados', value: company.employees },
              { icon: Tag, label: 'Sector', value: company.sector },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-white rounded-xl border border-stone-100 p-4 shadow-sm flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4.5 h-4.5 text-green-600" />
                </div>
                <div className="min-w-0">
                  <div className="text-stone-400 text-[10px] uppercase tracking-wide font-medium">{label}</div>
                  <div className="text-stone-800 font-semibold text-sm truncate">{value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats sidebar */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-green-700 to-green-900 rounded-2xl p-5 text-white shadow-lg">
            <h4 className="font-semibold text-green-100 text-sm mb-4">Estadísticas del Local</h4>
            <div className="space-y-4">
              <div>
                <div className="text-3xl font-bold" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{company.stats.rating}</div>
                <div className="flex items-center gap-1 mt-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(company.stats.rating) ? 'text-amber-300 fill-amber-300' : 'text-green-600'}`} />
                  ))}
                  <span className="text-green-300 text-xs ml-1">Calificación</span>
                </div>
              </div>
              <div className="border-t border-green-600/40 pt-4 grid grid-cols-2 gap-4">
                <div>
                  <div className="text-2xl font-bold">{company.stats.products}</div>
                  <div className="text-green-300 text-xs">Productos</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{company.stats.sales}</div>
                  <div className="text-green-300 text-xs">Ventas</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Módulo 1: Capacidad Operativa */}
      <OperationalCapacity metrics={profile.capacity} />
    </div>
  );
}

// ── AUTOPLAY CAROUSEL EXCLUSIVO DE LA EMPRESA ────────────────
function CompanyExclusiveCarousel({ products = [], onSelect }) {
  const items = Array.isArray(products) ? products.slice(0, 8) : [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (items.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [items.length, isPaused]);

  if (!items.length) return null;

  const safeIndex = currentIndex < items.length ? currentIndex : 0;
  const current = items[safeIndex] || items[0];
  if (!current) return null;

  const getImage = (product) => product?.cover || product?.photos?.[0] || product?.image;

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-900 via-stone-900 to-emerald-950 p-6 text-white shadow-xl sm:p-8"
    >
      {/* Luces volumétricas */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-green-500/10 blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id || safeIndex}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="mt-4"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                {current.category || 'Agro'}
              </span>
              <h3 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {current.name || 'Producto Agroindustrial'}
              </h3>
              <p className="mt-2 text-sm text-stone-300 line-clamp-2 leading-relaxed">
                {current.description || 'Lote de alta pureza seleccionado directamente en origen, listo para despacho mayorista.'}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-xs text-stone-400 block">Precio Mayorista</span>
                  <span className="text-2xl font-black text-emerald-300">
                    ${new Intl.NumberFormat('es-CO').format(current.price || 0)}{' '}
                    <span className="text-xs font-normal text-stone-300">/ {current.unit || 'kg'}</span>
                  </span>
                </div>
                {current.availableQty != null && (
                  <div className="border-l border-stone-700 pl-4">
                    <span className="text-xs text-stone-400 block">Disponibilidad</span>
                    <span className="text-sm font-bold text-white">{current.availableQty} {current.unit || 'kg'}</span>
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center gap-3">
                <button
                  onClick={() => onSelect && onSelect(current)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:from-emerald-500 hover:to-green-500"
                >
                  <Eye className="h-4 w-4" /> Ver Ficha Técnica
                </button>
                <span className="text-[11px] text-stone-400 italic">
                  *Auto-rotando ({safeIndex + 1} de {items.length})
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Preview Visual */}
        <div className="w-full md:w-72 shrink-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id || safeIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35 }}
              className="relative aspect-square overflow-hidden rounded-2xl border border-stone-700 bg-stone-800 shadow-2xl group cursor-pointer"
              onClick={() => onSelect && onSelect(current)}
            >
              {getImage(current) ? (
                <img
                  src={getImage(current)}
                  alt={current.name || 'Producto'}
                  width={800}
                  height={800}
                  decoding="async"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-5xl bg-stone-800">
                  📦
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold backdrop-blur-sm ${current.inventoryStatus === 'out' ? 'bg-rose-600/90' : 'bg-emerald-600/90'}`}>
                  {availabilityLabel(current) || 'Lote Disponible'}
                </span>
                <span className="font-bold">{current.category || 'Agro'}</span>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Indicadores de carrusel */}
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {items.map((it, idx) => (
              <button
                key={it.id || idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Ir al producto ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === safeIndex ? 'w-6 bg-emerald-400' : 'w-1.5 bg-stone-700 hover:bg-stone-500'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── DESCUENTOS Y OFERTAS DE LA SEMANA ────────────────────────
function WeeklyDiscountsSection({ products = [], onSelect }) {
  const discounted = useMemo(() => {
    if (!Array.isArray(products) || !products.length) return [];
    const list = products.filter((p) => p && p.discount && p.discount > 0);
    return list.length > 0 ? list : products.slice(0, 3).map((p, i) => ({ ...p, discount: [10, 15, 20][i % 3] }));
  }, [products]);

  if (!discounted.length) return null;

  const getImage = (product) => product?.cover || product?.photos?.[0] || product?.image;

  return (
    <section className="rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-orange-50/40 to-stone-50 p-6 shadow-sm sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h3 className="font-display text-xl font-bold text-stone-900 sm:text-2xl">
            Precios Especiales por Lote y Cosecha
          </h3>
          <p className="mt-0.5 text-xs text-stone-600">
            Oportunidades de compra directa con precios reducidos por volumen.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-amber-200 px-3.5 py-2 text-xs font-semibold text-amber-900 shadow-sm shrink-0">
          <Clock className="h-4 w-4 text-amber-600 animate-pulse" />
          <span>Ofertas activas esta semana</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {discounted.slice(0, 3).map((product, idx) => {
          if (!product) return null;
          const discountPct = product.discount || 15;
          const priceNum = typeof product.price === 'number' ? product.price : parseFloat(product.price) || 10000;
          const originalPrice = Math.round(priceNum * (1 + discountPct / 100));

          return (
            <motion.div
              key={product.id || idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              onClick={() => onSelect && onSelect(product)}
              className="group relative cursor-pointer overflow-hidden rounded-2xl border border-amber-200/90 bg-white p-4 shadow-sm transition hover:border-amber-400 hover:shadow-lg"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-stone-100">
                {getImage(product) ? (
                  <img
                    src={getImage(product)}
                    alt={product.name || 'Producto'}
                    width={800}
                    height={500}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-4xl">📦</div>
                )}
                <span className="absolute top-2 left-2 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-black text-white shadow-md">
                  -{discountPct}% OFF
                </span>
              </div>

              <div className="mt-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  {product.category || 'Agro'}
                </span>
                <h4 className="font-bold text-sm text-stone-900 truncate group-hover:text-emerald-800 transition-colors">
                  {product.name || 'Lote disponible'}
                </h4>

                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className="text-base font-black text-emerald-800">
                    ${new Intl.NumberFormat('es-CO').format(priceNum)}
                  </span>
                  <span className="text-xs text-stone-400 line-through">
                    ${new Intl.NumberFormat('es-CO').format(originalPrice)}
                  </span>
                  <span className="text-[10px] text-stone-500">/ {product.unit || 'kg'}</span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs">
                  <span className="text-[11px] text-stone-500">
                    Stock: <b>{product.availableQty ?? '500 kg'}</b>
                  </span>
                  <span className="font-bold text-emerald-700 group-hover:underline inline-flex items-center gap-0.5">
                    Cotizar <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

// ── CATALOG TAB PRINCIPAL ──────────────────────────────────
// ── BARRA DE NAVEGACIÓN DE LA EMPRESA ───────────────────────
function SectionNav({ items, activeTab, onTabChange }) {
  return (
    <nav
      aria-label="Secciones de la empresa"
      className="sticky top-[calc(var(--header-h)_+_0.5rem)] z-20 mb-5 overflow-hidden rounded-2xl border border-stone-200 bg-white/95 shadow-sm backdrop-blur"
    >
      <div className="flex gap-1 overflow-x-auto p-1.5 no-scrollbar">
        {items.map((tab) => {
          const Icon = TAB_ICONS[tab.id] || Package;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-emerald-700 text-white shadow-sm shadow-emerald-900/20'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-emerald-100' : 'text-stone-400'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// ── BANNER COMERCIAL / PUBLICIDAD ───────────────────────────
function CatalogPromoBanner({ company }) {
  const waLink = buildWhatsAppLink(
    company.whatsapp,
    `Hola ${company.name}, vi su empresa en CropFind y me gustaría recibir una cotización.`,
  );

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#294E2F] via-[#1F3D25] to-[#0F2415] p-5 text-white shadow-xl sm:p-7">
      <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-amber-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-52 w-52 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/95 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-amber-950">
            <Megaphone className="h-3 w-3" strokeWidth={2.5} />
            Publicidad · Promoción B2B
          </span>
          <h3 className="mt-3 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
            Compra directa a {company.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-white/80">
            Precios por volumen, muestras de calidad y despacho nacional con trazabilidad.
            Cotiza hoy y recibe respuesta comercial directa.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Envío nacional', 'Muestras disponibles', 'Facturación DIAN', 'Atención directa'].map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/90"
              >
                <CheckCircle2 className="h-3 w-3 text-amber-300" strokeWidth={2.5} />
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-black text-amber-950 shadow-lg transition hover:bg-amber-300 active:scale-[0.98]"
          >
            <Handshake className="h-4 w-4" strokeWidth={2.25} />
            Hablar con ventas
          </a>
          <span className="text-center text-[10px] text-white/60">Respuesta comercial en horario hábil</span>
        </div>
      </div>
    </section>
  );
}

// ── CARRUSEL HORIZONTAL DE PRODUCTOS ────────────────────────
function ProductCarousel({ eyebrow, title, subtitle, products: items = [], onSelect }) {
  const scrollerRef = useRef(null);

  if (!items.length) return null;

  const scroll = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(el.clientWidth * 0.8, 240), behavior: 'smooth' });
  };

  const getImage = (product) => product?.cover || product?.photos?.[0] || product?.image;

  return (
    <section className="rounded-3xl border border-[#E7DECD] bg-[#FBF8F1] p-4 shadow-sm sm:p-6">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#8D6E63]">{eyebrow}</p>
          )}
          <h3 className="mt-1 font-display text-xl font-extrabold text-[#3E2723]">{title}</h3>
          {subtitle && <p className="mt-1 text-xs leading-relaxed text-[#6D4C41]">{subtitle}</p>}
        </div>
        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Productos anteriores"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DECD] bg-white text-[#5D4037] transition hover:border-[#294E2F] hover:text-[#294E2F]"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Más productos"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DECD] bg-white text-[#5D4037] transition hover:border-[#294E2F] hover:text-[#294E2F]"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      </header>

      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((product) => {
          const image = getImage(product);
          const isOut = product.availability === 'Agotado' || product.inventoryStatus === 'out' || Number(product.availableQty) <= 0;
          return (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelect?.(product)}
              className="group w-[210px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#E7DECD] bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#294E2F]/40 hover:shadow-md sm:w-[230px]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#F3ECDD]">
                {isRealImage(image) ? (
                  <SafeImage
                    src={image}
                    alt={product.name}
                    width={400}
                    height={300}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallback="Producto"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-4xl" aria-hidden="true">
                    {image || '🌿'}
                  </span>
                )}
                <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#5D4037]">
                  {product.category || 'Agro'}
                </span>
                {product.discount > 0 && (
                  <span className="absolute right-2 top-2 rounded-full bg-rose-600 px-2 py-0.5 text-[9px] font-black text-white">
                    -{product.discount}%
                  </span>
                )}
              </div>
              <div className="p-3">
                <h4 className="line-clamp-2 min-h-8 text-xs font-bold leading-snug text-[#3E2723] transition-colors group-hover:text-[#294E2F]">
                  {product.name}
                </h4>
                <p className={`mt-1 text-[10px] ${isOut ? 'text-rose-700' : 'text-[#8D6E63]'}`}>
                  {isOut
                    ? 'Sin disponibilidad actual'
                    : `${priceFormatter.format(product.availableQty ?? 0)} ${product.unit} disponibles`}
                </p>
                <div className="mt-2 flex items-end justify-between gap-2">
                  <span className="text-sm font-black text-[#294E2F]">
                    ${priceFormatter.format(Number(product.price) || 0)}
                    <span className="text-[9px] font-normal text-[#8D6E63]"> /{product.unit}</span>
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#294E2F]">
                    Ver
                    <ChevronRight className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function CatalogTab({ company, companyProducts, recommendedProducts = [] }) {
  const [selected, setSelected] = useState(null);
  const [activeCategory, setActiveCategory] = useState('Todo');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('relevant');

  const categories = ['Todo', ...Array.from(new Set(companyProducts.map((product) => product.category)))];

  const filteredProducts = useMemo(() => {
    let list = companyProducts.filter((product) => {
      const matchesCategory = activeCategory === 'Todo' || product.category === activeCategory;
      const term = normalize(search);
      const matchesSearch = !term || normalize(product.name).includes(term) || normalize(product.category).includes(term);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-low') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [companyProducts, activeCategory, search, sortBy]);

  const getImage = (product) => product.cover || product.photos?.[0] || product.image;

  const featuredForCarousel = useMemo(() => {
    if (!companyProducts.length) return [];
    const featured = companyProducts.filter((product) => product.featured);
    return (featured.length ? featured : companyProducts).slice(0, 10);
  }, [companyProducts]);

  return (
    <div className="space-y-8">
      {/* 1. Carrusel Exclusivo de la Empresa */}
      <CompanyExclusiveCarousel products={companyProducts} onSelect={setSelected} />

      {/* 2. Publicidad / promoción comercial */}
      <CatalogPromoBanner company={company} />

      {/* 3. Carruseles comerciales */}
      <ProductCarousel
        eyebrow="Selección de la empresa"
        title="Productos destacados"
        subtitle="Lo más representativo del catálogo, listo para cotizar."
        products={featuredForCarousel}
        onSelect={setSelected}
      />
      <ProductCarousel
        eyebrow="Marketplace CropFind"
        title="También te puede interesar"
        subtitle="Productos de otras empresas del mercado que complementan tu compra."
        products={recommendedProducts}
        onSelect={setSelected}
      />

      {/* 4. Descuentos de la Semana */}
      <WeeklyDiscountsSection products={companyProducts} onSelect={setSelected} />

      {/* 3. Garantías y Condiciones B2B */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Truck, title: 'Despacho Nacional', text: 'Rutas terrestres y marítimas' },
          { icon: ShieldCheck, title: 'Calidad Certificada', text: 'Trazabilidad fitosanitaria' },
          { icon: Package, title: 'Venta por Lotes', text: 'Precios escalonados B2B' },
          { icon: CheckCircle2, title: 'Facturación DIAN', text: 'Documentos formales' },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Icon className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-stone-900 truncate">{title}</h4>
              <p className="text-[10px] text-stone-500 truncate">{text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Buscador, Filtros y Catálogo Principal */}
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-stone-100 pb-6">
          <div>
            <h3 className="font-display text-2xl font-bold text-stone-900">
              Catálogo de Productos
            </h3>
            <p className="mt-1 text-xs text-stone-500">
              Explora todos los lotes disponibles para compra directa o cotización mayorista.
            </p>
          </div>

          {/* Ordenar */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-stone-500">Ordenar por:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-700 outline-none focus:border-emerald-600"
            >
              <option value="relevant">Más relevantes</option>
              <option value="price-low">Menor precio</option>
              <option value="price-high">Mayor precio</option>
            </select>
          </div>
        </div>

        {/* Barra de búsqueda y categorías */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar en el catálogo de esta empresa..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 pl-10 pr-4 py-2.5 text-xs text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-emerald-600 focus:bg-white"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  activeCategory === cat
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid de Productos */}
        <div className="mt-8">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-200 p-12 text-center">
              <Package className="mx-auto h-10 w-10 text-stone-300" />
              <p className="mt-3 text-sm font-bold text-stone-700">No se encontraron productos</p>
              <p className="mt-1 text-xs text-stone-400">Intenta con otra búsqueda o categoría.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const image = getImage(product);
                return (
                  <motion.article
                    key={product.id}
                    whileHover={{ y: -4 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    onClick={() => setSelected(product)}
                    className="group flex flex-col cursor-pointer overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:border-emerald-300 hover:shadow-xl"
                  >
                    <div className="relative aspect-[16/11] overflow-hidden bg-stone-100">
                      {isRealImage(image) ? (
                        <img
                          src={image}
                          alt={product.name}
                          width={800}
                          height={550}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-4xl bg-stone-100">
                          {image || '📦'}
                        </div>
                      )}
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-stone-900/80 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
                        {product.category}
                      </span>
                      {product.discount > 0 && (
                        <span className="absolute top-2.5 right-2.5 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-black text-white">
                          -{product.discount}%
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <div className={`flex items-center justify-between text-[11px] font-semibold ${product.inventoryStatus === 'out' ? 'text-rose-600' : 'text-emerald-700'}`}>
                        <span>{availabilityLabel(product) || 'Lote Disponible'}</span>
                        {product.availableQty != null && <span className="text-stone-400">{product.availableQty} {product.unit}</span>}
                      </div>

                      <h4 className="mt-1.5 font-bold text-stone-900 group-hover:text-emerald-800 transition-colors line-clamp-2">
                        {product.name}
                      </h4>
                      <p className="mt-1 text-xs text-stone-500 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>

                      <div className="mt-auto pt-4 flex items-end justify-between border-t border-stone-100">
                        <div>
                          <span className="text-[10px] text-stone-400 block">Precio</span>
                          <span className="font-display text-lg font-black text-stone-900">
                            ${new Intl.NumberFormat('es-CO').format(product.price)}{' '}
                            <span className="text-[10px] font-normal text-stone-500">/ {product.unit}</span>
                          </span>
                        </div>

                        <button className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-600">
                          Ver Ficha
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} storeView />
    </div>
  );
}

// ── CERTIFICATIONS TAB ─────────────────────────────────────
function CertificationsTab({ company, profile }) {
  return (
    <div className="space-y-6">
      {/* Módulo 2: Certificaciones e Inocuidad */}
      <CertificationsPanel companyName={company.name} certifications={profile.certifications} />

      {/* Contact info */}
      <div className="bg-white rounded-2xl border border-stone-100 p-6 shadow-sm">
        <SectionTitle icon={Phone} title="Información de Contacto" subtitle="Canales comerciales de la empresa." />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <Mail className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">Email comercial</div>
              <div className="text-stone-700 text-sm font-medium">{company.contactEmail}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <Phone className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">WhatsApp empresarial</div>
              <div className="text-stone-700 text-sm font-medium">{company.whatsapp}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <Globe className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">Sitio web</div>
              <div className="text-stone-700 text-sm font-medium">{company.website}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <MapPin className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">Ubicación</div>
              <div className="text-stone-700 text-sm font-medium">{company.location}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── RECOGNITIONS TAB ───────────────────────────────────────
function RecognitionsTab({ company }) {
  const topIds = useMemo(() => new Set(buildMonthlyRanking(companies).slice(0, 6).map((r) => r.company.id)), []);
  const items = useMemo(() => buildRecognitions(company, topIds), [company, topIds]);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
          <Trophy className="w-4.5 h-4.5 text-amber-600" />
        </div>
        <div>
          <h3 className="font-bold text-stone-800 text-base">Reconocimientos</h3>
          <p className="text-stone-400 text-xs">Trofeos y logros ganados dentro de CropFind.</p>
        </div>
        <span className="ml-auto px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
          {items.length} logros
        </span>
      </div>
      <RecognitionsGrid items={items} />
    </div>
  );
}

// ── STORE PAGE ─────────────────────────────────────────────
export default function StorePage() {
  const { slug } = useParams();
  const { isFollowing, toggleFollow } = useFollow();
  const { user, openAuth } = useAuth();
  const { resolveProduct } = useInventory();

  const mockCompany = useMemo(
    () => companies.find((c) => c.slug === slug || String(c.id) === slug),
    [slug],
  );
  const [apiCompany, setApiCompany] = useState(null);
  const [apiProducts, setApiProducts] = useState([]);

  useEffect(() => {
    if (!USE_API || !slug) {
      setApiCompany(null);
      return undefined;
    }
    let cancelled = false;
    apiRequest(`/companies/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (cancelled || !res?.company) return;
        const c = res.company;
        setApiCompany({
          id: c.id,
          name: c.empresa,
          slug: c.slug,
          sector: c.sector || 'Agro',
          location: c.location || 'Colombia',
          verified: Boolean(c.verified),
          description: c.description || '',
          employees: c.employees || '',
          capacity: c.capacity || '',
          logo: c.empresa?.[0] || '🌱',
          logoColor: '#166534',
        });
      })
      .catch(() => {
        if (!cancelled) setApiCompany(null);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const company = useMemo(() => {
    if (mockCompany && apiCompany) return { ...mockCompany, ...apiCompany };
    return mockCompany || apiCompany || null;
  }, [mockCompany, apiCompany]);

  useEffect(() => {
    if (!USE_API || !company?.id) {
      setApiProducts([]);
      return undefined;
    }
    let cancelled = false;
    apiRequest(`/products?ownerId=${encodeURIComponent(company.id)}&limit=50`)
      .then((res) => {
        if (cancelled || !Array.isArray(res?.items)) return;
        setApiProducts(
          res.items.map((p) => ({
            ...p,
            companyId: p.ownerId,
            companyName: p.owner?.empresa || company.name,
            companyVerified: Boolean(p.owner?.verified ?? company.verified),
            image: p.cover || '',
            imageBg: '#f4f1ea',
          })),
        );
      })
      .catch(() => {
        if (!cancelled) setApiProducts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [company?.id, company?.name, company?.verified]);

  const companyProducts = useMemo(() => {
    const mockList = company ? products.filter((p) => p.companyId === company.id) : [];
    const merged = [...apiProducts, ...mockList.filter((m) => !apiProducts.some((a) => a.id === m.id))];
    return merged.map(resolveProduct);
  }, [company, apiProducts, resolveProduct]);
  const recommendedProducts = useMemo(
    () => (company
      ? products.filter((p) => p.companyId !== company.id).slice(0, 12).map(resolveProduct)
      : []),
    [company, resolveProduct],
  );
  const profile = useMemo(() => buildCompanyProfile(company, companyProducts), [company, companyProducts]);

  const [activeTab, setActiveTab] = useState('catalog');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sampleOpen, setSampleOpen] = useState(false);
  const [sampleView, setSampleView] = useState('comprador');
  const [sampleRequests, setSampleRequests] = useState(() => (company ? buildSeedSampleRequests(company, companyProducts) : []));

  // Empresas entre las mejores del mes → insignia "Destacada del mes".
  const topIds = useMemo(() => new Set(buildMonthlyRanking(companies).slice(0, 6).map((r) => r.company.id)), []);

  // Ranking mensual de productos: todas las empresas compiten cada mes.
  const productRanking = useMemo(() => buildProductMonthlyRanking(products, new Date(), companies), []);

  // Productos de esta empresa que ganaron el ranking mensual → "destacados del mes".
  const featuredCompanyProducts = useMemo(
    () => (company ? productRanking.filter((r) => r.product.companyId === company.id).map((r) => r.product) : []),
    [productRanking, company],
  );
  const featuredProductIds = useMemo(() => new Set(featuredCompanyProducts.map((p) => p.id)), [featuredCompanyProducts]);
  const hasFeaturedProducts = featuredProductIds.size > 0;

  // localStorage se lee una sola vez por slug; sin memo se re-leía en cada render.
  const showRecognitions = useMemo(
    () => (company ? getShowRecognitions(company.slug) : false),
    [company],
  );
  const visibleTabs = useMemo(
    () => (showRecognitions ? tabs : tabs.filter((t) => t.id !== 'recognitions')),
    [showRecognitions],
  );
  const activeTabMeta = visibleTabs.find((tab) => tab.id === activeTab) || visibleTabs[0];

  const handleTabChange = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const handleSampleSubmit = (req) => {
    setSampleRequests((prev) => [{ id: `req-${Date.now()}`, status: 'pendiente', date: 'Ahora', ...req }, ...prev]);
    setSampleView('comprador');
    setActiveTab('samples');
  };

  const advanceSample = (id) => {
    setSampleRequests((prev) => prev.map((r) => {
      if (r.id !== id) return r;
      const idx = SAMPLE_STATUS_FLOW.findIndex((s) => s.id === r.status);
      const next = SAMPLE_STATUS_FLOW[Math.min(idx + 1, SAMPLE_STATUS_FLOW.length - 1)];
      return { ...r, status: next.id };
    }));
  };

  const openSample = () => {
    if (!user) { openAuth('login'); return; }
    setSampleOpen(true);
  };

  const handleContact = () => {
    setMobileMenuOpen(false);
    if (!user) { openAuth('login'); }
  };

  const handleSampleAction = () => {
    setMobileMenuOpen(false);
    openSample();
  };

  if (!company) {
    return (
      <main className="pt-[calc(var(--header-h)_+_3rem)] text-center text-stone-500 min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4">
        <Package className="w-12 h-12 text-stone-300 mb-3" />
        <h2 className="text-xl font-bold text-stone-800">Empresa no encontrada</h2>
        <p className="text-stone-500 text-sm mt-1 max-w-sm">No pudimos encontrar el perfil solicitado. Es posible que la empresa no exista o haya cambiado su dirección.</p>
      </main>
    );
  }

  const isFeatured = topIds.has(company.id);

  return (
    <main className="min-h-screen bg-[#F7F5EF] pb-16 pt-[calc(var(--header-h)_+_1rem)]">
      <div className="mx-auto mb-4 flex max-w-[1500px] items-center gap-2 px-4 sm:px-6 lg:px-8">
        <Link
          to="/empresas?tab=empresas"
          className="inline-flex items-center gap-2 rounded-full border border-[#E7DECD] bg-white px-4 py-2 text-xs font-bold text-[#5D4037] shadow-sm transition hover:border-[#294E2F]/40 hover:text-[#294E2F]"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2} />
          Volver al mercado
        </Link>
        <span className="hidden text-[11px] font-semibold uppercase tracking-wider text-[#8D6E63] sm:inline">
          {company.sector}
          {company.market === 'internacional' ? ' · Internacional' : ''}
        </span>
      </div>
      <div className="mx-auto flex max-w-[1500px] items-start gap-6 px-4 sm:px-6 lg:px-8">
        <CompanyProfileSidebar
          company={company}
          profile={profile}
          tabs={visibleTabs}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          open={sidebarOpen}
          onToggle={() => setSidebarOpen((prev) => !prev)}
          isFollowing={isFollowing(company.slug)}
          onToggleFollow={() => toggleFollow(company.name, company.slug)}
          isFeatured={isFeatured}
          hasFeaturedProducts={hasFeaturedProducts}
          onContact={handleContact}
          onSample={handleSampleAction}
        />

        <div className="min-w-0 flex-1">
          <div className="mb-5 lg:hidden">
            <div className={`relative h-36 overflow-hidden rounded-3xl bg-gradient-to-br ${company.coverColor} shadow-lg`}>
              <div
                className="absolute inset-0 opacity-15"
                style={{
                  backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.35) 1px, transparent 1px)',
                  backgroundSize: '18px 18px',
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/30 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-black/50"
              >
                <ChevronRight className="h-4 w-4" />
                Menú
              </button>
            </div>
            <div className="relative -mt-8 mx-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-lg">
              <div className="relative z-10 -mt-12">
                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 bg-white shadow-md"
                  style={{ borderColor: company.logoColor }}
                >
                  {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
                    <SafeImage src={company.logo} alt={company.name} width={160} height={160} loading="lazy" decoding="async" className="h-full w-full object-cover" fallback="Empresa" />
                  ) : (
                    <span className="text-3xl">{company.logo}</span>
                  )}
                </div>
              </div>
              <div className="mt-3 min-w-0">
                <h1 className="font-display text-lg font-extrabold leading-tight text-stone-900">{company.name}</h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-1">
                  <VerificationBadge status={company.verified ? 'verified' : 'unverified'} size="xs" />
                  {isFeatured && <FeaturedBadge />}
                </div>
              </div>
              <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-stone-500">{company.description}</p>
            </div>
          </div>

          <SectionNav items={visibleTabs} activeTab={activeTab} onTabChange={handleTabChange} />

          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700">{company.name}</p>
              <h2 className="font-display text-2xl font-extrabold text-stone-900">{activeTabMeta.label}</h2>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-700 shadow-sm lg:hidden"
            >
              <ChevronRight className="h-4 w-4" />
              Menú
            </button>
          </div>

          {activeTab === 'about' && <AboutTab company={company} profile={profile} />}
          {activeTab === 'catalog' && (
            <CatalogTab
              company={company}
              companyProducts={companyProducts}
              recommendedProducts={recommendedProducts}
            />
          )}
          {activeTab === 'certifications' && <CertificationsTab company={company} profile={profile} />}
          {activeTab === 'transparency' && <PriceTransparencyPanel transparency={profile.transparency} />}
          {activeTab === 'samples' && (
            <SampleRequestsPanel
              requests={sampleRequests}
              view={sampleView}
              onViewChange={setSampleView}
              onAdvance={advanceSample}
              onRequest={openSample}
              canRequest
            />
          )}
          {activeTab === 'reputation' && <ReputationPanel reputation={profile.reputation} />}
          {activeTab === 'logistics' && <LogisticsPanel logistics={profile.logistics} />}
          {activeTab === 'recognitions' && showRecognitions && <RecognitionsTab company={company} />}
        </div>
      </div>

      <MobileCompanyMenu
        open={mobileMenuOpen}
        onToggle={() => setMobileMenuOpen(false)}
        company={company}
        profile={profile}
        tabs={visibleTabs}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        isFollowing={isFollowing(company.slug)}
        onToggleFollow={() => toggleFollow(company.name, company.slug)}
        isFeatured={isFeatured}
        hasFeaturedProducts={hasFeaturedProducts}
        onContact={handleContact}
        onSample={handleSampleAction}
      />

      {sampleOpen && (
        <SampleRequestModal
          company={company}
          products={companyProducts}
          samples={profile.samples}
          onSubmit={handleSampleSubmit}
          onClose={() => setSampleOpen(false)}
        />
      )}
    </main>
  );
}
