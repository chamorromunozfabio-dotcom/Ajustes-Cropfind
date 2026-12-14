import { memo, useState } from 'react';
import { ChevronDown, MapPin, MessageCircle, ShieldCheck, Sprout } from 'lucide-react';
import SafeImage from '@/shared/components/ui/SafeImage';
import { buildWhatsAppLink } from '@/shared/utils/whatsapp';

const numberFormatter = new Intl.NumberFormat('es-CO');

const isImage = (value) =>
  typeof value === 'string' && (value.startsWith('https://') || value.startsWith('http://') || value.startsWith('data:image'));

// Para el resumen móvil: convierte bolsas de 25 kg y litros a kg aproximados.
// Las unidades sueltas (tractor, etiquetas) se cuentan aparte para no decir
// "0 kg" de una finca que sí tiene producción disponible.
const kgFactor = (unit) => {
  const value = String(unit ?? '').toLowerCase();
  const match = value.match(/(\d+(?:[.,]\d+)?)\s*kg/);
  if (match) return Number(match[1].replace(',', '.'));
  if (value.includes('kg')) return 1;
  if (value.includes('litro')) return 1;
  return 0;
};

const availableSummary = (production) => {
  const kg = production.reduce((total, cultivo) => total + cultivo.quantity * kgFactor(cultivo.unit), 0);
  const unidades = production.reduce(
    (total, cultivo) => total + (kgFactor(cultivo.unit) === 0 ? cultivo.quantity : 0),
    0
  );
  return kg > 0
    ? `${numberFormatter.format(Math.round(kg))} kg disponibles`
    : `${numberFormatter.format(unidades)} unidades disponibles`;
};

// Tarjeta de una finca: en móvil es compacta (foto, badges, nombre, municipio,
// total disponible y "Ver →"); desde sm se muestra el resumen completo con
// cultivos, cantidades y el botón de WhatsApp. Toda la tarjeta abre el panel.
export default memo(function FincaCard({ finca, highlight = false, onSelect, navigate }) {
  const [expanded, setExpanded] = useState(false);
  const cultivos = expanded ? finca.production : finca.production.slice(0, 3);
  const hiddenCount = finca.production.length - cultivos.length;
  const municipio = String(finca.location || '').split(',')[0] || finca.location;
  const disponible = availableSummary(finca.production);

  const openDetail = () => onSelect?.(finca);

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openDetail();
    }
  };

  const stop = (event) => event.stopPropagation();

  const contactMessage =
    `Hola ${finca.farmer || finca.name}, vi tu finca ${finca.name} en CropFind y me gustaría conversar sobre ` +
    `${finca.production.slice(0, 3).map((cultivo) => cultivo.name).join(', ')}. ` +
    '¿Qué tienes disponible y en qué forma lo vendes?';

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={openDetail}
      onKeyDown={handleKeyDown}
      aria-label={`Ver finca ${finca.name}`}
      className={`group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-agro-500/70 dark:bg-stone-900 ${
        highlight
          ? 'border-agro-500 ring-2 ring-agro-500/60'
          : 'border-stone-200/80 hover:border-agro-500/40 dark:border-white/10 dark:hover:border-agro-500/40'
      }`}
    >
      {/* Portada: 24 en móvil, 36 desde sm */}
      <div className={`relative h-24 w-full flex-shrink-0 overflow-hidden bg-gradient-to-br ${finca.coverColor} sm:h-36`}>
        {isImage(finca.logo) ? (
          <SafeImage
            src={finca.logo}
            alt={finca.name}
            width={800}
            height={450}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
            fallback="Finca"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-4xl transition-transform duration-500 group-hover:scale-110 sm:text-6xl" aria-hidden="true">
            🌱
          </span>
        )}

        <span className="absolute right-2 top-2 hidden rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-black text-[#5D4037] shadow-sm transition-transform group-hover:translate-x-0.5 sm:inline-block">
          Ver finca →
        </span>

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 pt-6 sm:p-4 sm:pt-10">
          <div className="flex flex-wrap items-center gap-1 sm:gap-2">
            {finca.featured && (
              <span className="hidden rounded-full bg-amber-400/95 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-950 sm:inline-block sm:px-2.5">
                Destacada
              </span>
            )}
            {finca.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold text-green-800 sm:px-2.5">
                <ShieldCheck className="h-3 w-3" strokeWidth={2.5} />
                Verificada
              </span>
            )}
          </div>
          <h3
            className="mt-1 line-clamp-1 text-sm font-extrabold leading-tight text-white sm:mt-2 sm:text-lg"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {finca.name}
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-white/80 sm:mt-1">
            <MapPin className="h-3 w-3 flex-shrink-0 sm:h-3.5 sm:w-3.5" strokeWidth={2} />
            <span className="truncate">{municipio}</span>
          </p>
        </div>
      </div>

      {/* Contenido */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-[5%]">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-agro-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-agro-700 dark:bg-agro-900/40 dark:text-agro-300 sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[10px]">
            <Sprout className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2} />
            {finca.sector}
          </span>
          <span className="hidden text-[10px] font-semibold text-stone-400 sm:block">
            {finca.productionCount} cultivo{finca.productionCount !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Únicos datos extra en móvil */}
        <p className="mt-1.5 flex items-center gap-1 text-xs font-black tabular-nums text-green-800 dark:text-green-400 sm:hidden">
          {disponible}
        </p>

        <p className="mt-1 hidden text-[10px] font-black uppercase tracking-wider text-[#8D6E63] dark:text-[#BCAAA4] sm:block">
          Finca de {finca.farmer}
        </p>
        <p className="mt-[2%] hidden line-clamp-2 text-xs leading-relaxed text-stone-600 dark:text-stone-300 sm:block">
          {finca.tagline}
        </p>

        {/* Lista detallada: solo desde sm */}
        <div className="mt-[4%] hidden rounded-2xl border border-stone-100 bg-stone-50/70 p-[4%] dark:border-white/5 dark:bg-stone-800/50 sm:block">
          <p className="mb-2 text-[10px] font-black uppercase tracking-wider text-[#795548] dark:text-[#BCAAA4]">
            Producción de la finca
          </p>
          <ul className="space-y-[3%]">
            {cultivos.map((cultivo) => (
              <li key={cultivo.id} className="flex items-start justify-between gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-stone-800 dark:text-stone-100">
                    {cultivo.name}
                  </span>
                  <span
                    className="block truncate text-[10px] text-stone-400"
                    title={cultivo.presentationLabel || cultivo.category}
                  >
                    {cultivo.presentationLabel || cultivo.category}
                  </span>
                </span>
                <span className="flex-shrink-0 text-right">
                  <span className="block text-xs font-black tabular-nums text-green-700 dark:text-green-400">
                    {numberFormatter.format(cultivo.quantity)}
                  </span>
                  <span className="block text-[10px] font-semibold text-stone-400">{cultivo.unit}</span>
                </span>
              </li>
            ))}
          </ul>
          {finca.production.length > 3 && (
            <button
              type="button"
              onClick={(event) => {
                stop(event);
                setExpanded((value) => !value);
              }}
              onKeyDown={stop}
              className="mt-[3%] inline-flex items-center gap-1 text-[11px] font-bold text-agro-700 transition-colors hover:text-agro-800 dark:text-agro-400"
              aria-expanded={expanded}
            >
              {expanded ? 'Ver menos' : `Ver ${hiddenCount} cultivo${hiddenCount !== 1 ? 's' : ''} más`}
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} strokeWidth={2} />
            </button>
          )}
        </div>

        {/* Contacto directo: solo desde sm */}
        <a
          href={buildWhatsAppLink(finca.whatsapp, contactMessage)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={stop}
          onKeyDown={stop}
          aria-label={`Contactar por WhatsApp con ${finca.name}`}
          className="mt-auto hidden w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-black text-[#064e2b] shadow-sm transition-all hover:bg-[#1ebe5d] hover:shadow-md active:scale-[0.98] sm:inline-flex"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={2.25} />
          Contactar
        </a>

        {/* Botón Ver más: abre la página completa de la finca */}
        <button
          type="button"
          onClick={(event) => {
            stop(event);
            navigate?.(`/fincas/${finca.slug}/detail`);
          }}
          onKeyDown={stop}
          aria-label={`Ver detalle de ${finca.name}`}
          className="mt-2 sm:mt-4 hidden sm:block rounded-lg border border-agro-200 bg-agro-50 px-4 py-2 text-sm font-bold text-agro-800 transition-colors hover:bg-agro-100"
        >
          Ver más
        </button>

        {/* Acceso corto en móvil al detalle completo */}
        <button
          type="button"
          onClick={(event) => {
            stop(event);
            openDetail();
          }}
          onKeyDown={stop}
          className="mt-auto inline-flex w-full items-center justify-center rounded-lg border border-agro-200 bg-agro-50 px-2 py-1.5 text-xs font-bold text-agro-800 transition-colors hover:bg-agro-100 sm:hidden"
        >
          Ver →
        </button>
      </div>
    </article>
  );
});
