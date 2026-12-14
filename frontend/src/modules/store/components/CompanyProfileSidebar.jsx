import {
  Building2, ChevronLeft, ChevronRight, FlaskConical, Handshake, Heart,
  Mail, MapPin, Package, Phone, ShieldCheck, Star, Tag, TrendingUp,
  Truck, Trophy,
} from 'lucide-react';
import VerificationBadge from '@/shared/components/ui/VerificationBadge';
import FeaturedBadge from '@/shared/components/ui/FeaturedBadge';
import SafeImage from '@/shared/components/ui/SafeImage';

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

const isImage = (value) => (
  typeof value === 'string'
  && (value.startsWith('data:image') || value.startsWith('http://') || value.startsWith('https://'))
);

function CompanyLogo({ company, className = '' }) {
  return (
    <div
      className={`relative z-10 flex items-center justify-center overflow-hidden rounded-2xl border-4 bg-white shadow-lg ${className}`}
      style={{ borderColor: company.logoColor }}
    >
      {isImage(company.logo) ? (
        <SafeImage
          src={company.logo}
          alt={company.name}
          width={160}
          height={160}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          fallback="Empresa"
        />
      ) : (
        <span className="text-4xl">{company.logo}</span>
      )}
    </div>
  );
}

function SidebarContent({
  company, profile, tabs, activeTab, onTabChange, onToggle,
  isFollowing, onToggleFollow, isFeatured, hasFeaturedProducts,
  onContact, onSample, showNav = true,
}) {
  return (
    <>
      <div className={`relative h-28 overflow-hidden bg-gradient-to-br ${company.coverColor}`}>
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.35) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
        <button
          type="button"
          onClick={onToggle}
          aria-label="Cerrar menú de la empresa"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-md transition hover:bg-black/40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 pb-4">
        <div className="relative z-10 -mt-10">
          <CompanyLogo company={company} className="h-20 w-20 shrink-0" />
        </div>

        <div className="mt-3">
          <h1 className="font-display text-lg font-extrabold leading-tight text-stone-900">
            {company.name}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            <VerificationBadge status={company.verified ? 'verified' : 'unverified'} size="xs" />
            {isFeatured && <FeaturedBadge />}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-stone-500">
          <span className="inline-flex items-center gap-1">
            <Tag className="h-3.5 w-3.5 text-emerald-600" />
            {company.sector}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-amber-500" />
            {profile.city}{profile.department ? `, ${profile.department}` : ''}
          </span>
        </div>

        <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-stone-500">
          {company.description}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-stone-50 p-2.5 text-center">
          <div>
            <div className="text-sm font-black text-stone-900">{company.stats.rating}</div>
            <div className="text-[9px] font-bold uppercase tracking-wide text-stone-400">Rating</div>
          </div>
          <div>
            <div className="text-sm font-black text-stone-900">{company.stats.products}</div>
            <div className="text-[9px] font-bold uppercase tracking-wide text-stone-400">Productos</div>
          </div>
          <div>
            <div className="text-sm font-black text-stone-900">{profile.yearsActive}</div>
            <div className="text-[9px] font-bold uppercase tracking-wide text-stone-400">Años</div>
          </div>
        </div>

        {hasFeaturedProducts && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-[10px] font-bold text-orange-700">
            <Star className="h-3 w-3 fill-current" />
            Producto del mes
          </div>
        )}

        {showNav && (
          <nav className="mt-5 space-y-1">
            {tabs.map((tab) => {
              const Icon = TAB_ICONS[tab.id] || Package;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                    active
                      ? 'bg-emerald-700 text-white shadow-sm shadow-emerald-900/20'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-100' : 'text-stone-400'}`} />
                  <span className="flex-1">{tab.label}</span>
                  {active && <ChevronRight className="h-3.5 w-3.5" />}
                </button>
              );
            })}
          </nav>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleFollow}
            aria-pressed={isFollowing}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-bold transition ${
              isFollowing
                ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                : 'border-stone-200 bg-white text-stone-700 hover:border-emerald-300 hover:text-emerald-700'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isFollowing ? 'fill-current' : ''}`} />
            {isFollowing ? 'Siguiendo' : 'Seguir'}
          </button>
          <button
            type="button"
            onClick={onContact}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-2 py-2 text-[11px] font-bold text-white transition hover:bg-emerald-600"
          >
            <Handshake className="h-3.5 w-3.5" />
            Cotizar
          </button>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          {company.whatsapp && (
            <a
              href={`https://wa.me/${company.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-2 py-2 text-[11px] font-bold text-white transition hover:bg-[#20B555]"
            >
              <Phone className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          )}
          <a
            href={`mailto:${company.contactEmail}`}
            className={`flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2 py-2 text-[11px] font-bold text-stone-700 transition hover:border-emerald-300 hover:text-emerald-700 ${company.whatsapp ? '' : 'col-span-2'}`}
          >
            <Mail className="h-3.5 w-3.5" />
            Correo
          </a>
        </div>

        <button
          type="button"
          onClick={onSample}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2.5 text-[11px] font-bold text-white transition hover:bg-amber-400"
        >
          <FlaskConical className="h-3.5 w-3.5" />
          Solicitar muestra
        </button>
      </div>
    </>
  );
}

export function CompanyProfileSidebar(props) {
  return (
    <aside
      className={`sticky top-[calc(var(--header-h)_+_1rem)] hidden shrink-0 transition-[width] duration-300 lg:block ${
        props.open ? 'w-[21rem]' : 'w-16'
      }`}
    >
      {props.open ? (
        <div className="max-h-[calc(100dvh-var(--header-h)-2rem)] overflow-y-auto overscroll-contain rounded-3xl border border-stone-200 bg-white shadow-xl">
          <SidebarContent {...props} showNav={false} />
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-3xl border border-stone-200 bg-white p-2 shadow-xl">
          <button
            type="button"
            onClick={props.onToggle}
            aria-label="Abrir menú de la empresa"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={props.onToggle}
            aria-label="Abrir menú de la empresa"
            className="transition hover:scale-105"
          >
            <CompanyLogo company={props.company} className="h-11 w-11" />
          </button>
          <div className="my-1 h-px w-8 bg-stone-100" />
          {props.tabs.map((tab) => {
            const Icon = TAB_ICONS[tab.id] || Package;
            const active = props.activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => props.onTabChange(tab.id)}
                title={tab.label}
                aria-label={tab.label}
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-stone-500 hover:bg-stone-100 hover:text-stone-800'
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
}

export function MobileCompanyMenu({ open, onToggle, ...props }) {
  return (
    <div className={`fixed inset-0 z-[140] lg:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        onClick={onToggle}
        className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        className={`absolute left-0 top-0 h-full w-[88%] max-w-sm overflow-y-auto overscroll-contain bg-white shadow-2xl transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent {...props} onToggle={onToggle} />
      </aside>
    </div>
  );
}
