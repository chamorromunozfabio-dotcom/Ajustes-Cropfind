import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Search, Sparkles, X } from 'lucide-react';

/**
 * Hero de página: la misma pieza visual del hero de Mercado (badge superior,
 * título monumental, dock de pestañas en cápsula, buscador flotante, puntos de
 * valor y botón para colapsar la portada). Se parametriza por página.
 */
export default function PageHero({
  badge,
  ghost,
  title,
  accent,
  description,
  tabs = [],
  activeTab,
  onTabChange,
  search,
  keywords = [],
  onKeyword,
  right,
  valuePoints = [],
}) {
  const [collapsed, setCollapsed] = useState(false);
  const BadgeIcon = badge?.icon || Sparkles;

  return (
    <section
      className={`relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-[#07170E] via-[#0B2114] to-[#08170D] text-white transition-all duration-300 ${
        collapsed
          ? 'pb-4 pt-[calc(var(--header-h)_+_1.25rem)] sm:pb-5 sm:pt-[calc(var(--header-h)_+_1.5rem)]'
          : 'pb-7 pt-[calc(var(--header-h)_+_1.75rem)] sm:pb-9 sm:pt-[calc(var(--header-h)_+_2.25rem)]'
      }`}
    >
      {/* Luces y auras atmosféricas de fondo */}
      <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-36 left-1/2 h-[34rem] w-[46rem] -translate-x-1/2 rounded-full bg-gradient-to-b from-green-500/20 via-emerald-600/10 to-transparent blur-[120px]" />
        <div className="absolute -right-36 top-1/4 h-[24rem] w-[24rem] rounded-full bg-amber-400/10 blur-[100px]" />
        <div className="absolute -left-20 bottom-0 h-[26rem] w-[26rem] rounded-full bg-lime-400/10 blur-[110px]" />
        <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(circle,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      {/* Tipografía monumental fantasma de fondo (solo en vista expandida) */}
      {!collapsed && ghost && (
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 select-none items-center justify-center overflow-hidden opacity-[0.03] dark:opacity-[0.05]"
          aria-hidden="true"
        >
          <span
            key={ghost}
            className="animate-fade-in whitespace-nowrap font-display text-[12vw] font-black tracking-tight text-white"
          >
            {ghost}
          </span>
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Barra superior: badge + acciones */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-lime-300 shadow-sm backdrop-blur-md">
            <BadgeIcon className="h-3.5 w-3.5 text-amber-300" strokeWidth={1.75} />
            <span className="hidden sm:inline">{badge?.label}</span>
            <span className="sm:hidden">{badge?.shortLabel || badge?.label}</span>
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-400" />
          </div>

          {right && <div className="flex items-center gap-2">{right}</div>}
        </div>

        {/* Título principal (solo cuando no está colapsado) */}
        {!collapsed && (
          <div key={activeTab ?? title} className="mx-auto max-w-3xl animate-fade-in text-center">
            <h1
              className="font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {title}{' '}
              {accent && (
                <span className="bg-gradient-to-r from-lime-300 via-emerald-200 to-amber-300 bg-clip-text text-transparent">
                  {accent}
                </span>
              )}
            </h1>
            {description && (
              <p className="mx-auto mt-2 max-w-xl text-xs font-normal leading-relaxed text-stone-300/80 sm:text-sm">
                {description}
              </p>
            )}
          </div>
        )}

        {/* Dock de pestañas */}
        {tabs.length > 0 && (
          <div className={`flex justify-center ${collapsed ? 'mt-1' : 'mt-5'}`}>
            <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 p-1 shadow-2xl shadow-black/30 backdrop-blur-xl">
              {tabs.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => onTabChange(t.id)}
                    className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all active:scale-95 sm:gap-2 sm:px-5 sm:text-sm ${
                      active
                        ? 'bg-agro-700 text-white shadow-lg shadow-agro-900/40 ring-1 ring-lime-400/30'
                        : 'text-stone-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.75} />
                    <span>{t.label}</span>
                    {t.count != null && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] sm:text-[11px] ${
                          active ? 'bg-white/20 text-white' : 'bg-white/10 text-stone-400'
                        }`}
                      >
                        {t.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Buscador flotante en cápsula */}
        {search && (
          <div className={`mx-auto max-w-2xl ${collapsed ? 'mt-3.5' : 'mt-5'}`}>
            <div className="group relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-lime-300 transition-colors group-focus-within:text-lime-400 sm:left-5 sm:h-5 sm:w-5"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={search.value}
                onChange={(e) => search.onChange(e.target.value)}
                placeholder={search.placeholder}
                className="w-full rounded-full border border-white/20 bg-white/10 py-3 pl-11 pr-11 text-xs text-white placeholder-stone-400 shadow-2xl outline-none backdrop-blur-xl transition-all hover:bg-white/15 focus:border-lime-400 focus:bg-stone-900/80 focus:ring-4 focus:ring-lime-400/20 sm:py-3.5 sm:pl-13 sm:text-sm"
              />
              {search.value && (
                <button
                  onClick={search.onClear}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 transition-colors hover:bg-white/20 hover:text-white"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              )}
            </div>

            {/* Sugerencias rápidas (solo en vista expandida) */}
            {!collapsed && keywords.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs text-stone-300/70">
                <span className="mr-1 text-[11px] font-medium text-stone-400">Populares:</span>
                {keywords.map((kw) => (
                  <button
                    key={kw}
                    onClick={() => onKeyword?.(kw)}
                    className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-stone-300 transition-all hover:border-lime-400/40 hover:bg-white/10 hover:text-white active:scale-95"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Botón de colapso */}
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="group flex flex-col items-center gap-1 text-stone-400 transition-colors hover:text-white"
            title={collapsed ? 'Expandir portada' : 'Ocultar portada'}
            aria-label={collapsed ? 'Expandir portada' : 'Ocultar portada'}
          >
            <span className="text-[10px] font-medium uppercase tracking-wide opacity-60 transition-opacity group-hover:opacity-100">
              {collapsed ? 'Expandir' : 'Ocultar portada'}
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] shadow-sm backdrop-blur-md transition-all group-hover:border-white/30 group-hover:bg-white/20">
              {collapsed
                ? <ChevronDown className="h-4 w-4 text-lime-300" strokeWidth={2} />
                : <ChevronUp className="h-4 w-4 text-stone-300 group-hover:text-white" strokeWidth={2} />}
            </div>
          </button>
        </div>

        {/* Micro-puntos de valor (solo en vista expandida) */}
        {!collapsed && valuePoints.length > 0 && (
          <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 text-left sm:grid-cols-4">
            {valuePoints.map((point) => (
              <div key={point} className="flex items-center gap-2 text-xs text-stone-300">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-lime-400" strokeWidth={1.75} />
                <span>{point}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
