import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useModalBehavior } from '@/shared/hooks/useModalBehavior';
import {
  Leaf,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sprout,
  X,
} from 'lucide-react';
import SafeImage from '@/shared/components/ui/SafeImage';
import { buildWhatsAppLink } from '@/shared/utils/whatsapp';

const numberFormatter = new Intl.NumberFormat('es-CO');

const isImage = (value) =>
  typeof value === 'string' &&
  (value.startsWith('https://') || value.startsWith('http://') || value.startsWith('data:image'));

// Panel grande de la finca. Se abre sin cambiar de pestaña: a la izquierda
// queda la cara de la finca (foto, campesino, historia y contacto) y a la
// derecha lo que produce y en qué forma lo vende.
export default function FincaDetailModal({ finca, onClose }) {
  const closeRef = useRef(null);

  useModalBehavior(Boolean(finca), onClose);

  useEffect(() => {
    if (finca) closeRef.current?.focus();
  }, [finca]);

  if (!finca) return null;

  const contactMessage =
    `Hola ${finca.farmer || finca.name}, vi tu finca ${finca.name} en CropFind y me gustaría conversar sobre ` +
    `${finca.production.slice(0, 3).map((cultivo) => cultivo.name).join(', ')}. ` +
    '¿Qué tienes disponible y en qué forma lo vendes?';

  return createPortal(
    <div
      className="fixed inset-0 z-[320] flex items-center justify-center p-[3%]"
      role="dialog"
      aria-modal="true"
      aria-label={`Finca ${finca.name}`}
    >
      <button
        type="button"
        aria-label="Cerrar detalle de la finca"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#1B120C]/75 backdrop-blur-sm"
      />

      <div className="relative flex max-h-[94dvh] w-full max-w-[96%] animate-scale-in flex-col overflow-hidden rounded-2xl border border-[#D8CDBB] bg-[#FBF8F1] shadow-2xl shadow-black/50 sm:max-w-[94%] sm:rounded-[2rem] lg:max-w-[92%]">
        {/* Barra superior */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E7DECD] bg-[#F3ECDD] px-4 py-3 sm:px-6">
          <span className="inline-flex min-w-0 items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#6D4C41]">
            <Leaf className="h-3.5 w-3.5 flex-shrink-0 text-green-700" strokeWidth={2} />
            <span className="truncate sm:whitespace-normal">Directo de la finca · sin intermediarios</span>
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="shrink-0 rounded-full border border-[#D8CDBB] bg-white/80 p-2 text-[#6D4C41] transition hover:bg-white hover:text-[#3E2723] focus:outline-none focus:ring-2 focus:ring-[#8D6E63]/40"
          >
            <X className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 items-start overflow-y-auto overscroll-contain lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          {/* ── IZQUIERDA: la finca ─────────────────────────────────────── */}
          {/* En desktop se queda pegada al scroll para no dejar hueco;
              en móvil va en flujo normal para que nada quede recortado. */}
          <aside className="flex min-w-0 flex-col border-b border-[#E7DECD] bg-[#FBF8F1] lg:sticky lg:top-0 lg:max-h-[calc(94dvh-4rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:border-b-0 lg:border-r">
            <div className={`relative aspect-[4/3] w-full flex-shrink-0 bg-gradient-to-br ${finca.coverColor} sm:aspect-[16/10] lg:aspect-[16/9]`}>
              {isImage(finca.logo) ? (
                <SafeImage
                  src={finca.logo}
                  alt={`Finca ${finca.name}`}
                  width={1000}
                  height={700}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                  fallback="Finca"
                />
              ) : (
                <span className="flex h-full items-center justify-center text-7xl" aria-hidden="true">
                  🌱
                </span>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B120C]/90 via-[#1B120C]/10 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {finca.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-green-800">
                      <ShieldCheck className="h-3 w-3" strokeWidth={2.5} />
                      Verificada
                    </span>
                  )}
                  {finca.featured && (
                    <span className="rounded-full bg-amber-400/95 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-950">
                      Destacada
                    </span>
                  )}
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-200">
                  Finca de {finca.farmer}
                </p>
                <h2
                  className="mt-1 font-display text-[clamp(1.25rem,5vw,2rem)] font-extrabold leading-tight"
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  {finca.name}
                </h2>
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-white/85">
                  <MapPin className="h-3.5 w-3.5 flex-shrink-0" strokeWidth={2} />
                  {finca.location}
                </p>
              </div>
            </div>

            <div className="space-y-4 p-4 sm:p-6">
              <div className="rounded-2xl border border-[#E7DECD] bg-white/75 p-4 shadow-sm">
                <p className="text-[10px] font-black uppercase tracking-wider text-[#8D6E63]">
                  La voz de la finca
                </p>
                <p className="mt-2 font-display text-base font-bold leading-snug text-[#3E2723]">
                  “{finca.tagline}”
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#5D4037]">{finca.story}</p>
              </div>

              {finca.certifications.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {finca.certifications.slice(0, 4).map((certification) => (
                    <span
                      key={certification}
                      className="rounded-full border border-[#E7DECD] bg-white/70 px-2.5 py-1 text-[10px] font-semibold text-[#6D4C41]"
                    >
                      {certification}
                    </span>
                  ))}
                </div>
              )}

              <a
                href={buildWhatsAppLink(finca.whatsapp, contactMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-black text-[#064e2b] shadow-sm transition-all hover:bg-[#1ebe5d] hover:shadow-md active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={2.25} />
                Hablar con {finca.farmer || finca.name}
              </a>
              <p className="text-center text-[10px] text-[#8D6E63]">
                Se abre WhatsApp con un mensaje listo para esta finca.
              </p>
            </div>
          </aside>

          {/* ── DERECHA: producción y cosechas ──────────────────────────── */}
          <section className="min-w-0 p-4 sm:p-6">
            <header>
              <p className="text-[10px] font-black uppercase tracking-wider text-[#8D6E63]">
                Lo que sale de la finca
              </p>
              <h3 className="mt-1 font-display text-xl font-extrabold text-[#3E2723]">
                Producción y formas de venta
              </h3>
              <p className="mt-1 text-xs text-[#6D4C41]">
                Cantidades disponibles y el estado en que entrega cada cultivo.
              </p>
            </header>

            <div className="mt-4 space-y-3">
              {finca.production.map((cultivo) => (
                <article
                  key={cultivo.id}
                  className="rounded-2xl border border-[#E7DECD] bg-white p-4 shadow-sm"
                >
                  <div className="flex gap-3">
                    <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-[#F3ECDD]">
                      {isImage(cultivo.image) ? (
                        <SafeImage
                          src={cultivo.image}
                          alt={cultivo.name}
                          width={56}
                          height={56}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                          fallback="Cultivo"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-xl" aria-hidden="true">
                          🌿
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold leading-snug text-[#3E2723]">
                            {cultivo.name}
                          </h4>
                          <p className="mt-0.5 text-[11px] leading-snug text-[#8D6E63]">
                            {cultivo.category}
                            {cultivo.variety ? ` · ${cultivo.variety}` : ''}
                          </p>
                        </div>
                        <div className="flex-shrink-0 text-right">
                          <p className="text-sm font-black tabular-nums text-green-800">
                            {numberFormatter.format(cultivo.quantity)}
                          </p>
                          <p className="text-[10px] font-semibold text-[#8D6E63]">
                            {cultivo.unit} disponibles
                          </p>
                        </div>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {(cultivo.presentations.length ? cultivo.presentations : ['Fresco']).map((forma) => (
                          <span
                            key={forma}
                            className="rounded-full bg-[#EAF2E4] px-2 py-0.5 text-[10px] font-bold text-green-800"
                          >
                            {forma}
                          </span>
                        ))}
                        <span className="rounded-full bg-[#F3ECDD] px-2 py-0.5 text-[10px] font-semibold text-[#6D4C41]">
                          {cultivo.availability}
                        </span>
                      </div>

                      {cultivo.description && (
                        <p className="mt-2 text-xs leading-relaxed text-[#6D4C41]">
                          {cultivo.description}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-xl border border-dashed border-[#D8CDBB] bg-white/50 px-4 py-3 text-[11px] leading-relaxed text-[#6D4C41]">
              <Sprout className="h-4 w-4 flex-shrink-0 text-green-700" strokeWidth={2} />
              Los volúmenes y fechas se conversan directamente con la finca. Nadie te está vendiendo
              desde un catálogo: estás hablando con quien siembra.
            </div>
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
}
