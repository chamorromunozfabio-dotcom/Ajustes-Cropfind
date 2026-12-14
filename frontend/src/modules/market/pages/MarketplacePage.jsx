import { useMemo, useState, useEffect, memo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  X, MapPin, ShieldCheck, Trophy, Star,
  ChevronRight, Store, Building2, ListOrdered,
  Crown, Medal, Award, Tag,
  Grid3X3, List,
  Sprout, Search,
} from 'lucide-react';
import { companies } from '@/shared/data/mockData';
import { fincas, findFincaByProductionId } from '@/modules/market/data/fincas';
import VerificationBadge from '@/shared/components/ui/VerificationBadge';
import Reveal from '@/shared/components/ui/Reveal';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { buildMonthlyRanking } from '@/shared/utils/monthlyRanking';
import FincaMarketSection from '@/modules/market/components/FincaMarketSection';
import CartButton from '@/modules/cart/components/CartButton';
import FloatingFilterMenuWrapper from '@/modules/market/components/FloatingFilterMenu';
import { useAuth } from '@/modules/auth/context/AuthContext';
import SellSection from '@/modules/market/components/SellSection';
import ThemeToggle from '@/shared/components/ui/ThemeToggle';
import { ProductCard } from '@/shared/components/ui/ProductCard';
import ProductDetailModal from '@/shared/components/ui/ProductDetailModal';
import { apiRequest, USE_API } from '@/shared/services/apiClient';

// ─── Helpers ────────────────────────────────────────────────────────────────

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const COLOMBIAN_CITIES = [
  'Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena',
  'Bucaramanga', 'Manizales', 'Pereira', 'Cúcuta', 'Ibagué',
  'Villavicencio', 'Pasto', 'Neiva', 'Armenia', 'Sincelejo',
  'Popayán', 'Valledupar', 'Montería', 'Tunja', 'Riohacha',
];

/** Devuelve las empresas cuya location contiene la ciudad buscada */
const companiesByCity = (city) => {
  const q = normalize(city);
  return companies.filter((c) => normalize(c.location).includes(q));
};

// ─── Podio ───────────────────────────────────────────────────────────────────

const PODIUM_CONFIG = {
  1: {
    label: '#1 Top Empresa',
    icon: Crown,
    badgeClass: 'bg-amber-400 text-amber-950 shadow-md shadow-amber-500/20',
    cardClass: 'ring-2 ring-amber-400/50 shadow-2xl shadow-amber-500/10 scale-[1.02] sm:scale-105',
    order: 2, // centro en desktop
    lift: 'sm:-translate-y-4',
  },
  2: {
    label: '#2 Top Empresa',
    icon: Medal,
    badgeClass: 'bg-stone-200 text-stone-800 shadow-sm',
    cardClass: 'border-stone-200/80 dark:border-white/10',
    order: 1,
    lift: '',
  },
  3: {
    label: '#3 Top Empresa',
    icon: Award,
    badgeClass: 'bg-orange-300 text-orange-950 shadow-sm',
    cardClass: 'border-stone-200/80 dark:border-white/10',
    order: 3,
    lift: '',
  },
};

const PodiumCard = memo(function PodiumCard({ row }) {
  const navigate = useNavigate();
  const cfg = PODIUM_CONFIG[row.rank];
  if (!cfg) return null;
  const Icon = cfg.icon;
  const c = row.company;

  return (
    <div
      className={`group relative flex h-full cursor-pointer flex-col items-center rounded-[2rem] border bg-white/80 dark:bg-stone-900/80 p-6 sm:p-7 pt-9 shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${cfg.cardClass} ${cfg.lift}`}
      style={{ order: cfg.order }}
      onClick={() => navigate(`/empresa/${c.slug}`)}
    >
      {/* Insignia de posición en píldora */}
      <span className={`absolute -top-3.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-4 py-1 text-xs font-black tracking-wide ${cfg.badgeClass}`}>
        <Icon className="w-3.5 h-3.5" strokeWidth={2} />
        {cfg.label}
      </span>

      {/* Avatar con anillo de marca */}
      <div
        className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-md transition-transform duration-300 group-hover:scale-105"
        style={{ border: `3px solid ${c.logoColor}` }}
      >
        {typeof c.logo === 'string' && (c.logo.startsWith('http://') || c.logo.startsWith('https://')) ? (
          <img src={c.logo} alt={c.name} width={80} height={80} className="w-full h-full object-cover" loading="lazy" decoding="async" />
        ) : (
          <span className="text-4xl">{c.logo}</span>
        )}
      </div>

      {/* Info */}
      <div className="mt-4 flex flex-1 flex-col text-center w-full">
        <h3
          className="text-base font-bold leading-tight text-stone-900 dark:text-stone-100 group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          {c.name}
        </h3>
        <div className="mt-1.5 flex items-center justify-center gap-1.5">
          <span className="rounded-full bg-stone-100 dark:bg-stone-800 px-2.5 py-0.5 text-xs font-semibold text-stone-600 dark:text-stone-300">
            {c.sector}
          </span>
          {c.verified && <VerificationBadge status="verified" size="xs" />}
        </div>
        <div className="mt-2 flex items-center justify-center gap-1 text-xs text-stone-400">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-stone-400" />
          <span className="truncate max-w-[180px]">{c.location}</span>
        </div>

        {/* Rating + ventas */}
        <div className="mt-4 flex items-center justify-center gap-3 text-xs border-t border-stone-100 dark:border-white/5 pt-3">
          <span className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {row.ratingAvg.toFixed(1)}
          </span>
          <span className="text-stone-300 dark:text-stone-700">·</span>
          <span className="font-bold text-green-700 dark:text-green-400">{row.monthlySales} ventas/mes</span>
        </div>
      </div>

      {/* CTA Píldora */}
      <button
        onClick={(e) => { e.stopPropagation(); navigate(`/empresa/${c.slug}`); }}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-green-800 to-emerald-700 hover:from-green-700 hover:to-emerald-600 py-2.5 text-xs font-bold text-white shadow-md shadow-green-950/20 transition-all active:scale-95"
      >
        <Store className="w-3.5 h-3.5" strokeWidth={1.75} />
        <span>Ver tienda</span>
        <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
      </button>
    </div>
  );
});

const PodiumSection = memo(function PodiumSection({ rows, onOpenRanking }) {
  const top3 = rows.slice(0, 3);
  return (
    <section className="py-16 border-t border-stone-200/60 dark:border-white/5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header de sección */}
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-500/10 px-3.5 py-1 text-xs font-bold text-amber-800 dark:text-amber-300 backdrop-blur-md">
              <Trophy className="h-3.5 w-3.5" />
              Líderes de Calidad y Cumplimiento
            </span>
            <h2
              className="mt-3 font-display text-2xl font-extrabold text-stone-900 dark:text-white sm:text-3xl"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Empresas destacadas del mes
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Ranking mensual según volumen de ventas certificadas y calificación de compradores.
            </p>
          </div>
          <button
            onClick={onOpenRanking}
            className="inline-flex items-center gap-2 rounded-full border border-stone-200/80 bg-white/80 dark:border-white/10 dark:bg-stone-900/80 px-4 py-2 text-xs font-bold text-stone-700 dark:text-stone-200 backdrop-blur-md transition-all hover:border-green-400 hover:text-green-700"
          >
            <ListOrdered className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Ver ranking completo</span>
          </button>
        </div>

        {/* Podio — en mobile se apilan, en sm+ van en fila con el nº1 en el centro */}
        <div className="flex flex-col items-stretch gap-6 pt-4 sm:flex-row sm:gap-6">
          {top3.map((row) => (
            <Reveal key={row.company.id} delay={row.rank * 80} className="flex-1">
              <PodiumCard row={row} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
});

// ─── Tiendas de tu ciudad ────────────────────────────────────────────────────

const LocalStoreCard = memo(function LocalStoreCard({ company }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/empresa/${company.slug}`)}
      className="group relative flex cursor-pointer items-start gap-4 rounded-2xl border border-stone-200/70 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-300/60 hover:shadow-lg dark:border-white/10 dark:bg-stone-900"
    >
      {/* Logo */}
      <div
        className="w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center bg-white shadow-sm flex-shrink-0"
        style={{ border: `2px solid ${company.logoColor}` }}
      >
        {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
          <img src={company.logo} alt={company.name} width={56} height={56} loading="lazy" decoding="async" className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl">{company.logo}</span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <h3
            className="font-bold text-stone-800 text-sm group-hover:text-green-700 dark:text-stone-100 dark:group-hover:text-green-400 transition-colors leading-tight"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {company.name}
          </h3>
          {company.verified && <VerificationBadge status="verified" size="xs" />}
        </div>
        <span className="mt-1 inline-block rounded-full bg-stone-100 dark:bg-stone-800 px-2 py-0.5 text-[10px] font-semibold text-stone-500 dark:text-stone-400">
          {company.sector}
        </span>
        <div className="mt-1.5 flex items-center gap-1 text-xs text-stone-400">
          <MapPin className="w-3 h-3 text-green-600 flex-shrink-0" />
          <span className="truncate">{company.location}</span>
        </div>
        {/* Certs */}
        {company.certifications.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            {company.certifications.slice(0, 2).map((cert) => (
              <span key={cert} className="rounded-full bg-green-50 dark:bg-green-950/40 border border-green-200/60 dark:border-green-800/40 px-2 py-0.5 text-[9px] font-semibold text-green-800 dark:text-green-300">
                {cert}
              </span>
            ))}
          </div>
        )}
      </div>

      <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-green-600 flex-shrink-0 mt-1 transition-colors" strokeWidth={2} />
    </div>
  );
});

const LocalStoresSection = memo(function LocalStoresSection({ selectedCity, onCityChange }) {
  const local = useMemo(() => companiesByCity(selectedCity), [selectedCity]);

  return (
    <section className="py-16 border-t border-stone-200/60 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              className="font-display text-xl font-extrabold text-stone-900 dark:text-white sm:text-2xl"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Tiendas de tu ciudad
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Descubre empresas agroindustriales locales con rutas de despacho cercanas.
            </p>
          </div>

          {/* Selector de ciudad en píldora */}
          <div className="relative flex flex-shrink-0 items-center">
            <MapPin className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-green-600" strokeWidth={2} />
            <select
              value={selectedCity}
              onChange={(e) => onCityChange(e.target.value)}
              aria-label="Elegir ciudad"
              className="cursor-pointer appearance-none rounded-full border border-stone-200/80 bg-white/90 dark:border-white/15 dark:bg-stone-900/90 py-2 pl-9 pr-9 text-xs font-bold text-stone-700 dark:text-stone-200 outline-none transition-colors hover:border-green-400 focus:ring-2 focus:ring-green-500/20 shadow-sm"
            >
              {COLOMBIAN_CITIES.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <ChevronRight className="pointer-events-none absolute right-3 h-3.5 w-3.5 rotate-90 text-stone-400" strokeWidth={2} />
          </div>
        </div>

        {/* Grid de tiendas */}
        {local.length === 0 ? (
          <div className="rounded-3xl border border-stone-200/80 bg-white/60 dark:border-white/10 dark:bg-stone-900/60 py-16 text-center backdrop-blur-xl">
            <span className="mb-3 block text-4xl">📍</span>
            <p className="text-sm font-semibold text-stone-600 dark:text-stone-300">
              Aún no hay empresas registradas en {selectedCity}
            </p>
            <p className="mt-1 text-xs text-stone-400">
              Nuevos productores y comercializadores se suman cada semana.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {local.slice(0, 6).map((company, idx) => (
              <Reveal key={company.id} delay={idx * 60}>
                <LocalStoreCard company={company} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
});

// ─── Directorio de Empresas ───────────────────────────────────────────────────

const CompanyDirectoryCard = memo(function CompanyDirectoryCard({ company }) {
  const navigate = useNavigate();
  const openCompany = () => navigate(`/empresa/${company.slug}`);

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openCompany();
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={openCompany}
      onKeyDown={handleKeyDown}
      aria-label={`Ver empresa ${company.name}`}
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[1.75rem] border border-stone-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-agro-400/60 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-agro-500/60 dark:border-white/10 dark:bg-stone-900"
    >
      {/* Portada con degradado atmosférico y textura sutil */}
      <div className={`relative h-32 overflow-hidden bg-gradient-to-br ${company.coverColor} sm:h-36`}>
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.4) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

        <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
          {company.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-amber-950 shadow-sm">
              <Trophy className="h-3 w-3" strokeWidth={2.5} />
              Destacada
            </span>
          )}
          {company.market === 'internacional' && (
            <span className="rounded-full border border-white/25 bg-black/35 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
              Internacional
            </span>
          )}
        </div>

        <span className="absolute right-4 top-4 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
          {company.sector}
        </span>

        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/50 to-transparent" />
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-2 sm:px-6 sm:pb-6">
        {/* Logo */}
        <div
          className="z-10 -mt-10 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl transition-transform duration-300 group-hover:scale-105 dark:border-stone-900"
          style={{ borderColor: company.logoColor }}
        >
          {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
            <img src={company.logo} alt={company.name} width={64} height={64} className="h-full w-full object-cover" loading="lazy" decoding="async" />
          ) : (
            <span className="text-3xl">{company.logo}</span>
          )}
        </div>

        <div className="mt-3 flex flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <h3
              className="text-base font-bold leading-tight text-stone-900 transition-colors group-hover:text-agro-700 dark:text-stone-100 dark:group-hover:text-agro-300"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {company.name}
            </h3>
            <VerificationBadge status={company.verified ? 'verified' : 'unverified'} size="xs" />
          </div>

          <div className="mt-1.5 mb-2.5 flex items-center gap-1.5 text-xs text-stone-400">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-stone-400" />
            <span className="truncate">{company.location}</span>
          </div>

          <p className="mb-4 line-clamp-2 text-xs font-normal leading-relaxed text-stone-500 dark:text-stone-400">
            {company.description}
          </p>

          {/* Certificaciones */}
          {company.certifications.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1">
              {company.certifications.slice(0, 3).map((cert) => (
                <span key={cert} className="rounded-full border border-green-200/60 bg-green-50 px-2.5 py-0.5 text-[9px] font-bold text-green-800 dark:border-green-800/40 dark:bg-green-950/40 dark:text-green-300">
                  {cert}
                </span>
              ))}
              {company.certifications.length > 3 && (
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[9px] font-semibold text-stone-500 dark:bg-stone-800">
                  +{company.certifications.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Estadísticas en bloques */}
          <div className="mt-auto grid grid-cols-3 gap-1.5 rounded-2xl border border-stone-100 bg-stone-50/80 p-2.5 text-center dark:border-white/5 dark:bg-stone-800/50">
            <div>
              <div className="text-sm font-black tabular-nums text-stone-900 dark:text-stone-100">{company.stats.products}</div>
              <div className="text-[9px] font-bold uppercase tracking-wide text-stone-400">Productos</div>
            </div>
            <div>
              <div className="flex items-center justify-center gap-0.5 text-sm font-black tabular-nums text-amber-600 dark:text-amber-400">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {company.stats.rating}
              </div>
              <div className="text-[9px] font-bold uppercase tracking-wide text-stone-400">Rating</div>
            </div>
            <div>
              <div className="text-sm font-black tabular-nums text-green-700 dark:text-green-400">{company.stats.sales}</div>
              <div className="text-[9px] font-bold uppercase tracking-wide text-stone-400">Ventas</div>
            </div>
          </div>

          {/* CTA principal */}
          <button
            type="button"
            onClick={(event) => { event.stopPropagation(); openCompany(); }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-agro-700 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-agro-600 hover:shadow-md active:scale-[0.98]"
          >
            <Store className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Ver empresa</span>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>
    </article>
  );
});

const CompanyListRow = memo(function CompanyListRow({ company }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/empresa/${company.slug}`)}
      className="group flex cursor-pointer items-center gap-5 rounded-2xl border border-stone-200/70 bg-white p-5 shadow-sm transition-all duration-300 hover:border-green-300/60 hover:shadow-lg dark:border-white/10 dark:bg-stone-900"
    >
      <div
        className="w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center text-2xl flex-shrink-0 bg-white shadow-sm"
        style={{ border: `2px solid ${company.logoColor}` }}
      >
        {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
          <img src={company.logo} alt={company.name} width={56} height={56} loading="lazy" decoding="async" className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl">{company.logo}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3
            className="font-bold text-stone-900 dark:text-stone-100 text-sm group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors leading-tight"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {company.name}
          </h3>
          <VerificationBadge status={company.verified ? 'verified' : 'unverified'} size="xs" />
        </div>
        <div className="flex items-center gap-2 text-xs text-stone-400 mt-1 min-w-0">
          <span className="rounded-full bg-stone-100 dark:bg-stone-800 px-2 py-0.5 font-semibold text-stone-600 dark:text-stone-300">{company.sector}</span>
          <span className="flex items-center gap-1 min-w-0">
            <MapPin className="w-3 h-3 flex-shrink-0 text-stone-400" />
            <span className="truncate">{company.location}</span>
          </span>
        </div>
        <p className="text-stone-500 dark:text-stone-400 text-xs truncate mt-1.5">{company.description}</p>
      </div>
      <div className="text-right flex-shrink-0 hidden sm:block">
        <div className="flex items-center gap-1 justify-end text-xs text-amber-600 dark:text-amber-400 font-bold">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          {company.stats.rating}
        </div>
        <div className="text-green-700 dark:text-green-400 font-bold text-xs mt-0.5">{company.stats.sales} ventas</div>
        <span className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
          {company.stats.products} productos
        </span>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); navigate(`/empresa/${company.slug}`); }}
        className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full bg-agro-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-agro-600 active:scale-95"
      >
        <Store className="w-3.5 h-3.5" strokeWidth={1.75} />
        <span>Ver empresa</span>
        <ChevronRight className="w-3 h-3" strokeWidth={2} />
      </button>
    </div>
  );
});

const sectors = ['Todos', 'Café', 'Cacao', 'Frutas', 'Hortalizas', 'Lácteos', 'Insumos', 'Maquinaria'];

function CompanyDirectorySection({ searchQuery, activeSector, onSectorChange }) {
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  const filtered = useMemo(() => {
    // Normaliza la consulta y el sector UNA sola vez (antes: normalize por campo
    // por empresa, ~5 normalizaciones repetidas por item).
    const q = searchQuery ? normalize(searchQuery) : '';
    const sector = activeSector === 'Todos' ? '' : normalize(activeSector);
    return companies
      .filter((c) => {
        const matchSearch =
          !q ||
          normalize(c.name).includes(q) ||
          normalize(c.location).includes(q) ||
          normalize(c.sector).includes(q) ||
          normalize(c.description).includes(q);
        const matchSector = !sector || normalize(c.sector) === sector;
        const matchVerified = !verifiedOnly || c.verified;
        return matchSearch && matchSector && matchVerified;
      })
      .sort((a, b) => (searchQuery ? b.stats.rating - a.stats.rating : a.id - b.id));
  }, [searchQuery, activeSector, verifiedOnly]);

  return (
    <section id="directorio" className="scroll-mt-[calc(var(--header-h)_+_1.25rem)] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Barra de control en cristal refinado */}
        <div className="glass-panel mb-8 rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-stone-200/80 bg-white/70 px-3 py-1 text-[11px] font-semibold text-stone-600 dark:border-white/10 dark:bg-stone-900/60 dark:text-stone-300">
                <Building2 className="w-3.5 h-3.5 text-agro-600 dark:text-agro-400" strokeWidth={1.75} />
                <span>Directorio Empresarial</span>
              </div>
              <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
                Red de Productores y Proveedores del Agro
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                <span className="font-semibold text-agro-700 dark:text-agro-400">{filtered.length} empresas</span> encontradas
                {activeSector !== 'Todos' ? ` · Filtrando por "${activeSector}"` : ' · Todos los sectores agroindustriales'}
              </p>
            </div>

            {/* Controles */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setVerifiedOnly(!verifiedOnly)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                  verifiedOnly
                    ? 'bg-agro-700 text-white shadow-lg shadow-agro-900/20'
                    : 'border border-stone-200/80 bg-white/70 text-stone-700 hover:border-agro-600 hover:text-agro-700 dark:border-white/10 dark:bg-stone-800/80 dark:text-stone-300'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Solo verificadas</span>
              </button>
              <div className="flex items-center gap-1 rounded-full border border-stone-200/80 bg-white/70 p-1 dark:border-white/10 dark:bg-stone-800/80">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`rounded-full p-2 transition-all ${viewMode === 'grid' ? 'bg-agro-700 text-white shadow-sm' : 'text-stone-500 hover:text-agro-700 dark:text-stone-400'}`}
                  title="Vista cuadrícula"
                  aria-label="Vista cuadrícula"
                >
                  <Grid3X3 className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`rounded-full p-2 transition-all ${viewMode === 'list' ? 'bg-agro-700 text-white shadow-sm' : 'text-stone-500 hover:text-agro-700 dark:text-stone-400'}`}
                  title="Vista lista"
                  aria-label="Vista lista"
                >
                  <List className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          {/* Filtros de sector en pills modernos */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {sectors.map((s) => (
              <button
                key={s}
                onClick={() => onSectorChange?.(s)}
                className={`flex-shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                  activeSector === s
                    ? 'bg-agro-700 text-white shadow-md shadow-agro-900/25 ring-2 ring-agro-600/30'
                    : 'border border-stone-200/80 bg-white/60 text-stone-600 hover:border-agro-600 hover:text-agro-700 dark:border-white/10 dark:bg-stone-800/60 dark:text-stone-300 dark:hover:bg-stone-700/60'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl py-20 text-center">
            <span className="mb-4 block text-5xl">🏢</span>
            <h3 className="mb-2 text-lg font-semibold text-stone-700">No encontramos empresas</h3>
            <p className="text-sm text-stone-400">Intenta ajustar tu búsqueda o categoría</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {filtered.map((company, idx) => (
              <Reveal key={company.id} delay={(idx % 3) * 80} className="h-full">
                <CompanyDirectoryCard company={company} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="space-y-3.5">
            {filtered.map((company, idx) => (
              <Reveal key={company.id} delay={idx * 50}>
                <CompanyListRow company={company} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Ranking Modal ────────────────────────────────────────────────────────────

function RankingModal({ rows, onClose, onSelect }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[300] flex items-start justify-center p-4 sm:p-6 overflow-y-auto bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="glass-panel relative my-4 w-full max-w-3xl overflow-hidden rounded-3xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-green-950 via-green-900 to-emerald-900 p-6 text-white">
          <div className="absolute inset-0 opacity-15" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.4) 1px, transparent 1px)', backgroundSize: '18px 18px' }} />
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white/15 shadow-md">
                <Trophy className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-base font-bold leading-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Las {rows.length} mejores empresas del mes
                </h3>
                <p className="mt-0.5 text-xs text-green-100/70">
                  Ranking CropFind · ventas del mes + calificación de compradores
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 rounded-lg bg-white/15 p-2 text-white transition-colors hover:bg-white/25"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Listado */}
        <div className="max-h-[68vh] divide-y divide-stone-200/60 overflow-y-auto">
          {rows.map((row) => {
            const c = row.company;
            return (
              <div key={c.id} className="glass-row flex items-center gap-4 p-5">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-amber-400">
                  {row.rank}
                </span>
                <span
                  className="w-11 h-11 rounded-xl overflow-hidden flex items-center justify-center bg-white shadow-sm flex-shrink-0"
                  style={{ border: `2px solid ${c.logoColor}` }}
                >
                  {typeof c.logo === 'string' && (c.logo.startsWith('http://') || c.logo.startsWith('https://')) ? (
                    <img src={c.logo} alt={c.name} width={44} height={44} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl">{c.logo}</span>
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-stone-800 text-sm truncate">{c.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-stone-400 mt-0.5">
                    <span className="chip-muted rounded-full px-2 py-0.5 font-medium text-stone-500">{c.sector}</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{c.location}</span>
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 hidden sm:block">
                  <div className="flex items-center gap-0.5 justify-end text-xs text-amber-600 font-semibold">
                    {row.ratingAvg.toFixed(1)} <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  </div>
                  <div className="text-xs font-bold text-green-700 mt-0.5">
                    {row.monthlySales} ventas<br />
                    <span className="text-[9px] text-stone-400 font-medium">este mes</span>
                  </div>
                </div>
                <button
                  onClick={() => onSelect(c.slug)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-700 hover:bg-green-600 text-white text-xs font-semibold transition-all hover:scale-105 active:scale-95 flex-shrink-0 shadow-md shadow-green-900/20"
                >
                  Ver empresa
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────

function MarketHeroHeader({
  currentTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  onClearSearch,
  user,
  openAuth,
  dark,
  onToggleDark,
  fincasCount = 0,
  companiesCount = 24,
}) {
  const tabs = [
    { id: 'fincas', label: 'Fincas', icon: Sprout, count: fincasCount },
    { id: 'empresas', label: 'Empresas', icon: Building2, count: companiesCount },
    { id: 'vender', label: 'Vender', icon: Tag, pro: !user },
  ];

  const handleTab = (id) => {
    if (id === 'vender' && !user) {
      openAuth?.('login');
      return;
    }
    onTabChange(id);
  };

  // Palabra y título que cambian según la pestaña activa
  const ghostWord = currentTab === 'empresas' ? 'Empresas' : currentTab === 'vender' ? 'Vender' : 'Fincas';
  const heading =
    currentTab === 'empresas'
      ? { main: 'Directorio de', accent: 'Empresas' }
      : currentTab === 'vender'
        ? { main: 'Vende en', accent: 'CropFind' }
        : { main: 'Mercado de', accent: 'Fincas' };

  return (
    <section className="relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-[#07170E] via-[#0B2114] to-[#08170D] pt-[calc(var(--header-h)_+_0.75rem)] pb-5 text-white sm:pt-[calc(var(--header-h)_+_2rem)] sm:pb-8">
      {/* Luces atmosféricas con gradientes radiales */}
      <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(34,197,94,0.22),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_88%_25%,rgba(212,160,74,0.14),transparent_45%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_8%_100%,rgba(144,192,70,0.14),transparent_45%)]" />
      </div>

      {/* Palabra monumental de fondo, según la pestaña (Mercado / Empresas / Vender) */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 select-none items-center justify-center overflow-hidden opacity-[0.04]" aria-hidden="true">
        <span key={ghostWord} className="animate-fade-in whitespace-nowrap font-display text-[16vw] font-black tracking-tight text-white sm:text-[12vw]">
          {ghostWord}
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 text-center sm:mb-6">
          <h1
            key={heading.accent}
            className="animate-fade-in font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {heading.main}{' '}
            <span className="bg-gradient-to-r from-lime-300 via-emerald-200 to-amber-300 bg-clip-text text-transparent">
              {heading.accent}
            </span>
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-emerald-50/70 sm:text-sm">
            Encuentra productores, explora su oferta y conecta directamente con el campo.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.055] p-3 shadow-xl shadow-black/10 backdrop-blur-md sm:p-4">
          <div className="relative mx-auto w-full max-w-3xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-lime-300" strokeWidth={1.75} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Buscar en el mercado"
              placeholder={
                currentTab === 'fincas'
                  ? 'Buscar fincas, cultivos o ubicación'
                  : currentTab === 'empresas'
                    ? 'Buscar empresas o cooperativas'
                    : 'Buscar en el mercado'
              }
              className="h-12 w-full rounded-2xl border border-white/10 bg-[#07170E]/55 py-3 pl-11 pr-11 text-sm text-white placeholder-emerald-50/50 outline-none transition hover:bg-[#07170E]/75 focus:border-lime-300/70 focus:ring-4 focus:ring-lime-300/10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-2 text-stone-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-col gap-3 border-t border-white/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-full overflow-x-auto pb-0.5">
              <div className="inline-flex min-w-max items-center gap-1 rounded-2xl border border-white/10 bg-black/10 p-1" role="tablist" aria-label="Vistas del mercado">
                {tabs.map(({ id, label, icon: Icon, count, pro }) => {
                  const active = currentTab === id;
                  return (
                    <button
                      key={id}
                      onClick={() => handleTab(id)}
                      role="tab"
                      aria-selected={active}
                      className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-all sm:px-4 ${
                        active
                          ? 'bg-[#D5E7BA] text-[#183B25] shadow-sm'
                          : 'text-emerald-50/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                      <span>{label}</span>
                      {count != null && (
                        <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-white/70 text-[#31513A]' : 'bg-white/10 text-emerald-50/60'}`}>
                          {count}
                        </span>
                      )}
                      {pro && (
                        <span className="rounded-full border border-amber-300/30 bg-amber-300/15 px-1.5 py-0.5 text-[9px] text-amber-200">
                          Pro
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-shrink-0 items-center gap-2 self-end sm:self-auto">
              <ThemeToggle dark={dark} onToggle={onToggleDark} />
              <CartButton variant="inline" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function MarketplacePage() {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // La URL es la fuente de verdad de los filtros: evita estados duplicados y
  // hace que los deep links de la búsqueda global funcionen sin efectos.
  const searchQuery = searchParams.get('search') ?? '';
  const activeSector = searchParams.get('sector') ?? 'Todos';
  const productCategory = searchParams.get('categoria') ?? 'Todos';
  const tabParam = searchParams.get('tab');
  const activeTab =
    tabParam === 'empresas' || tabParam === 'vender'
      ? tabParam
      : tabParam === 'fincas'
        ? 'fincas'
        : searchParams.get('sector')
          ? 'empresas' // links antiguos del footer: /empresas?sector=Café
          : 'fincas';

  // Compatibilidad con links antiguos: ?product=ID pasa a resaltar su finca.
  const linkedFinca = findFincaByProductionId(searchParams.get('product'));
  const highlightSlug = searchParams.get('finca') || linkedFinca?.slug || null;

  const [selectedCity, setSelectedCity] = useState('Bogotá');
  const [rankingOpen, setRankingOpen] = useState(false);
  const [apiProducts, setApiProducts] = useState([]);
  const [selectedApiProduct, setSelectedApiProduct] = useState(null);

  useEffect(() => {
    if (!USE_API) return undefined;
    let cancelled = false;
    apiRequest('/products?limit=24')
      .then((res) => {
        if (cancelled || !Array.isArray(res?.items)) return;
        setApiProducts(
          res.items.map((p) => ({
            ...p,
            companyId: p.ownerId,
            companyName: p.owner?.empresa || 'Empresa CropFind',
            companyVerified: Boolean(p.owner?.verified),
            image: p.cover || '',
            imageBg: '#f4f1ea',
          })),
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  const [sortBy, setSortBy] = useState('recomendados');
  const [dark, setDark] = useState(false);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const currentTab = activeTab === 'vender' && !user ? 'empresas' : activeTab;

  // Top 20 del ranking mensual (solo verificadas)
  const destacadas = useMemo(
    () => buildMonthlyRanking(companies.filter((c) => c.verified)).slice(0, 20),
    []
  );

  const updateParam = useCallback((key, value, fallback) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      if (value && value !== fallback) params.set(key, value);
      else params.delete(key);
      return params;
    }, { replace: true });
  }, [setSearchParams]);

  const setSearchQuery = useCallback((value) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      if (value) params.set('search', value);
      else params.delete('search');
      // Un texto nuevo invalida el resaltado de un deep link anterior.
      params.delete('finca');
      params.delete('product');
      return params;
    }, { replace: true });
  }, [setSearchParams]);

  const setActiveSector = useCallback((value) => updateParam('sector', value, 'Todos'), [updateParam]);
  const setProductCategory = useCallback((value) => updateParam('categoria', value, 'Todos'), [updateParam]);
  const setActiveTab = useCallback((value) => updateParam('tab', value, 'fincas'), [updateParam]);

  const handleSectorSelect = useCallback((sector) => {
    setActiveSector(sector);
    // Scroll suave al directorio
    setTimeout(() => {
      document.getElementById('directorio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }, [setActiveSector]);

  const clearSearch = useCallback(() => setSearchQuery(''), [setSearchQuery]);
  const toggleDark = useCallback(() => setDark((v) => !v), []);
  const toggleFilterMenu = useCallback(() => setFilterMenuOpen((v) => !v), []);
  const closeRanking = useCallback(() => setRankingOpen(false), []);

  return (
<main className={`relative min-h-screen transition-colors duration-300 ${dark ? 'mercado-dark' : ''}`}>
      {/* Fondo estático (sin blur ni capas animadas: mejor rendimiento al hacer scroll) */}
      <div className="market-bg pointer-events-none fixed inset-0 -z-10" aria-hidden="true" />

      <MarketHeroHeader
        currentTab={currentTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClearSearch={clearSearch}
        user={user}
        openAuth={openAuth}
        dark={dark}
        onToggleDark={toggleDark}
        fincasCount={fincas.length}
        companiesCount={companies.length}
      />

      {/* Menú flotante de filtros (izquierda) */}
      <FloatingFilterMenuWrapper
        isOpen={filterMenuOpen}
        onToggle={toggleFilterMenu}
        category={productCategory}
        onCategoryChange={setProductCategory}
        hasActiveFilters={productCategory !== 'Todos'}
      />

      {/* ══ MERCADO: FINCAS ═══════════════════════════════════════════════════ */}
      {currentTab === 'vender' ? (
        <SellSection user={user} />
      ) : currentTab === 'fincas' ? (
        <FincaMarketSection
          searchQuery={searchQuery}
          category={productCategory}
          onCategoryChange={setProductCategory}
          sort={sortBy}
          onSortChange={setSortBy}
          highlightSlug={highlightSlug}
        />
      ) : (
        <>
          {/* ══ RED DE PROVEEDORES Y EMPRESAS DEL AGRO (INICIO) ═════════════== */}
          <CompanyDirectorySection
            searchQuery={searchQuery}
            activeSector={activeSector}
            onSectorChange={handleSectorSelect}
          />

          {USE_API && apiProducts.length > 0 && (
            <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-green-700">Catálogo en vivo</span>
                  <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
                    Productos publicados en CropFind
                  </h2>
                </div>
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                  {apiProducts.length} {apiProducts.length === 1 ? 'producto' : 'productos'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {apiProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={setSelectedApiProduct}
                  />
                ))}
              </div>
              {selectedApiProduct && (
                <ProductDetailModal
                  product={selectedApiProduct}
                  onClose={() => setSelectedApiProduct(null)}
                />
              )}
            </section>
          )}

          {/* ══ EMPRESAS DESTACADAS DEL MES (PENÚLTIMO) ══════════════════════ */}
          <PodiumSection rows={destacadas} onOpenRanking={() => setRankingOpen(true)} />

          {/* ══ TIENDAS DE TU CIUDAD (ÚLTIMO) ════════════════════════════════ */}
          <LocalStoresSection selectedCity={selectedCity} onCityChange={setSelectedCity} />

          {/* ══ RANKING MODAL ════════════════════════════════════════════════ */}
          {rankingOpen && (
            <RankingModal
              rows={destacadas}
              onClose={closeRanking}
              onSelect={(slug) => { setRankingOpen(false); navigate(`/empresa/${slug}`); }}
            />
          )}
        </>
      )}
    </main>
  );
}