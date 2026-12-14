import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useInViewport } from '@/shared/hooks/useInViewport';
import {
  ArrowLeftRight,
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Store,
  Tags,
  Truck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import HowItWorksModal from './HowItWorksModal';

const valueProps = [
  { icon: ArrowLeftRight, title: 'Compra y vende', tile: 'bg-green-100 text-green-700' },
  { icon: Tags, title: 'Precios en tiempo real', tile: 'bg-yellow-100 text-yellow-700' },
  { icon: Truck, title: 'Logística nacional', tile: 'bg-earth-100 text-earth-700' },
  { icon: ShieldCheck, title: 'Empresas verificadas', tile: 'bg-emerald-100 text-emerald-700' },
  { icon: Boxes, title: 'Catálogos actualizados', tile: 'bg-lime-100 text-lime-700' },
  { icon: BadgeCheck, title: 'Trazabilidad y acuerdos', tile: 'bg-orange-100 text-orange-700' },
];

/**
 * Slides del carrusel de inicio centrados en la historia del campo,
 * las familias campesinas, sus tradiciones y el valor de la tierra.
 */
const slides = [
  {
    id: 'historia-campo',
    watermark: 'CAMPO',
    alt: 'Surcos verdes, cultivos y montañas iluminadas del campo colombiano',
    eyebrow: 'Historia del Campo · Memoria Viva',
    title: 'Raíces que alimentan',
    accent: ' · Historia del campo',
    subtitle:
      'Durante generaciones, los campesinos han leído el cielo, las lluvias y las fases de la luna para sembrar con respeto. Cada surco verde guarda la memoria de familias enteras dedicadas a cuidar la tierra.',
    image:
      'https://images.unsplash.com/photo-1523741543316-beb7fc7023d8?auto=format&fit=crop&w=1920&q=80',
    tag: 'Tradición agrícola · Tierra viva',
    cta: 'Explorar el campo en CropFind',
    to: '/fincas',
  },
  {
    id: 'madrugon-cafetal',
    watermark: 'COSECHA',
    alt: 'Manos campesinas recolectando cerezas maduras de café en el campo',
    eyebrow: 'Gente del Campo · Oficio y Paciencia',
    title: 'Manos que madrugan',
    accent: ' · Amor por el surco',
    subtitle:
      'Antes de que salga el sol entre la neblina, hombres y mujeres del campo recorren las laderas recogiendo fruto por fruto en su punto justo. Su esfuerzo diario sostiene el orgullo agrícola del país.',
    image:
      'https://images.unsplash.com/photo-1642613630414-1d9938f4fe02?auto=format&fit=crop&w=1920&q=80',
    tag: 'Cosecha a mano · Gente trabajadora',
    cta: 'Explorar el campo en CropFind',
    to: '/fincas',
  },
  {
    id: 'tradicion-tierra',
    watermark: 'RAÍCES',
    alt: 'Persona del campo cosechando frutos bajo los árboles del cultivo',
    eyebrow: 'Tradición Rural · De Abuelos a Nietos',
    title: 'Saberes que perduran',
    accent: ' · Vida campesina',
    subtitle:
      'El campo se aprende caminando entre árboles, cuidando el suelo y compartiendo la jornada con los vecinos. De abuelos a nietos pasa el secreto de fermentar, secar al sol y cosechar sin afán.',
    image:
      'https://images.unsplash.com/photo-1781453640199-b37c09897dd0?auto=format&fit=crop&w=1920&q=80',
    tag: 'Cultivos bajo sombra · Herencia',
    cta: 'Explorar el campo en CropFind',
    to: '/fincas',
  },
  {
    id: 'futuro-campo',
    watermark: 'TIERRA',
    alt: 'Amanecer luminoso sobre extensos campos verdes en el sector rural',
    eyebrow: 'Presente y Futuro · Sin Intermediarios',
    title: 'Del surco al país',
    accent: ' · Rostros del agro',
    subtitle:
      'Detrás de cada alimento que llega a la mesa hay historias de resistencia, madrugadas frías y esperanza en la próxima siembra. Visibilizar al campesino es construir un trato más justo para el campo.',
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80',
    tag: 'Soberanía alimentaria · Campo vivo',
    cta: 'Explorar el campo en CropFind',
    to: '/fincas',
  },
];

const AUTOPLAY_MS = 6000;
const TOTAL = slides.length;

export default function HeroSection() {
  const [slideState, setSlideState] = useState({ index: 0, dir: 1 });
  const [paused, setPaused] = useState(false);
  const [howOpen, setHowOpen] = useState(false);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const pointerStart = useRef(null);
  const [sectionRef, inView] = useInViewport({ rootMargin: '0px' });

  const logical = ((slideState.index % TOTAL) + TOTAL) % TOTAL;
  const nextLogical = (logical + 1) % TOTAL;
  const currentSlide = slides[logical];
  const nextSlide = slides[nextLogical];

  useEffect(() => {
    if (paused || prefersReducedMotion || !inView) return;
    const id = setInterval(
      () => setSlideState((s) => ({ index: s.index + 1, dir: 1 })),
      AUTOPLAY_MS,
    );
    return () => clearInterval(id);
  }, [paused, prefersReducedMotion, inView]);

  const goTo = (i) =>
    setSlideState((s) => {
      const current = ((s.index % TOTAL) + TOTAL) % TOTAL;
      if (i === current) return s;
      return { index: i, dir: i > current ? 1 : -1 };
    });
  const next = () => setSlideState((s) => ({ index: s.index + 1, dir: 1 }));
  const prev = () => setSlideState((s) => ({ index: s.index - 1, dir: -1 }));

  const handlePointerDown = (e) => {
    if (e.target.closest('input, button, a, form, select, textarea')) {
      pointerStart.current = null;
      return;
    }
    pointerStart.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (pointerStart.current === null) return;
    const diff = pointerStart.current - e.clientX;
    pointerStart.current = null;
    if (Math.abs(diff) < 50) return;
    if (diff > 0) next();
    else prev();
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[100svh] flex flex-col justify-between overflow-hidden bg-green-950 pt-[calc(var(--header-h)_+_2.5%)] pb-[3%] sm:pb-[2.5%]"
      aria-roledescription="carrusel"
      aria-label="Presentación CropFind — Historia y gente del campo"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { pointerStart.current = null; }}
    >
      {/* ── CAPA 0: FONDO FOTOGRÁFICO INMERSIVO FULL-BLEED ── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        {slides.map((slide, i) => {
          const isActive = logical === i;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                draggable="false"
                className={`h-full w-full object-cover transition-transform ease-out ${
                  prefersReducedMotion ? 'duration-0' : 'duration-[7000ms]'
                } ${isActive ? 'scale-105' : 'scale-100'}`}
              />
              {/* Scrim ligero y direccional: protege el texto blanco a la izquierda dejando ver el campo nítido */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />
            </div>
          );
        })}
      </div>

      {/* ── CAPA 1: TIPOGRAFÍA MONUMENTAL EN SEGUNDO PLANO ── */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden z-[5]"
        aria-hidden="true"
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={currentSlide.watermark}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.45, ease: 'easeOut' }}
            className="text-[15vw] sm:text-[14vw] font-black uppercase tracking-tighter text-white/[0.04] select-none leading-none text-center"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {currentSlide.watermark}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* ── CAPA 2 & 3: CONTENIDO PRINCIPAL Y WIDGET FLOTANTE ── */}
      <div className="relative z-10 mx-auto w-[92%] max-w-[1400px] my-auto py-[3%] sm:py-[2%]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 lg:gap-y-0 lg:gap-x-[4%] items-center">
          
          {/* COLUMNA IZQUIERDA: Textos editoriales y CTAs */}
          <div className="lg:col-span-7 xl:col-span-8">
            <AnimatePresence mode="wait" custom={slideState.dir}>
              <motion.div
                key={currentSlide.id}
                custom={slideState.dir}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, x: slideState.dir * 28 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: slideState.dir * -28 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.38,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {/* Eyebrow badge en glassmorphism */}
                <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-[3.5%] sm:px-[2.2%] py-1.5 text-[clamp(0.7rem,1vw,0.78rem)] font-semibold text-white shadow-sm backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 animate-pulse text-yellow-300" strokeWidth={1.75} />
                  <span>{currentSlide.eyebrow}</span>
                </div>

                {/* Título Principal */}
                <h1
                  className="mt-[2.5%] text-[clamp(1.75rem,4.2vw,3.5rem)] font-extrabold tracking-tight text-white leading-[1.08] drop-shadow-[0_3px_16px_rgba(0,0,0,0.6)]"
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  {currentSlide.title}
                  <span className="bg-gradient-to-r from-lime-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent drop-shadow-none">
                    {currentSlide.accent}
                  </span>
                </h1>

                {/* Párrafo / Bajada */}
                <p className="mt-[2%] w-full sm:w-[90%] text-white/95 text-[clamp(0.9rem,1.25vw,1.125rem)] leading-relaxed font-normal drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
                  {currentSlide.subtitle}
                </p>

                {/* CTAs TIPO PÍLDORA */}
                <div className="mt-[4%] flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(currentSlide.to || '/fincas')}
                    className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 px-[6%] sm:px-[3.5%] py-3 text-xs sm:text-sm font-bold text-green-950 shadow-xl shadow-black/35 transition-all duration-300 hover:shadow-yellow-400/25 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Store className="h-4 w-4" strokeWidth={1.75} />
                    <span>{currentSlide.cta}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setHowOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-black/30 px-[5%] sm:px-[3%] py-3 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-black/45 hover:border-white/50 active:scale-[0.98]"
                  >
                    <HelpCircle className="h-4 w-4 text-lime-300" strokeWidth={1.75} />
                    <span>Cómo funciona CropFind</span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* COLUMNA DERECHA: WIDGET FLOTANTE DE INFORMACIÓN DEL CAMPO */}
          <div className="lg:col-span-5 xl:col-span-4 w-full">
            <div className="relative rounded-3xl border border-white/20 bg-green-950/50 backdrop-blur-md shadow-2xl shadow-black/35 p-[5%] sm:p-[6%] text-white">
              {/* Barra superior del widget */}
              <div className="flex items-center justify-between border-b border-white/15 pb-[4%]">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-lime-400" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-100">
                    Crónicas del Campo
                  </span>
                </div>

                {/* CONTADOR TIPO 01 / 04 */}
                <div className="flex items-baseline gap-1 font-mono text-xs">
                  <span className="font-extrabold text-base text-yellow-300">
                    {String(logical + 1).padStart(2, '0')}
                  </span>
                  <span className="text-stone-400">/</span>
                  <span className="text-stone-300 font-medium">
                    {String(TOTAL).padStart(2, '0')}
                  </span>
                </div>
              </div>

              {/* BARRA DE PROGRESO SUTIL */}
              <div className="mt-[3.5%] h-1 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  key={logical}
                  className="h-full bg-gradient-to-r from-lime-300 to-yellow-400 rounded-full transition-all"
                  style={{
                    animation: prefersReducedMotion ? 'none' : `progressAnim ${AUTOPLAY_MS}ms linear infinite`,
                    animationPlayState: paused ? 'paused' : 'running',
                  }}
                />
              </div>

              {/* MINI VISTA PREVIA DEL SIGUIENTE SLIDE */}
              <div
                onClick={next}
                className="group/preview mt-[4%] rounded-2xl border border-white/15 bg-white/[0.07] p-[3%] transition-all duration-200 hover:border-lime-300/40 hover:bg-white/[0.12] cursor-pointer overflow-hidden"
                title="Ver siguiente historia"
              >
                <AnimatePresence mode="wait" custom={slideState.dir}>
                  <motion.div
                    key={nextSlide.id}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: prefersReducedMotion ? 0.1 : 0.25, ease: 'easeOut' }}
                    className="flex items-center gap-3.5"
                  >
                    <div className="relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-xl border border-white/20">
                      <img
                        src={nextSlide.image}
                        alt={nextSlide.alt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover/preview:scale-110"
                      />
                      <div className="absolute inset-0 bg-black/15" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-lime-300">
                        <span>Siguiente</span>
                        <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
                      </div>
                      <p className="mt-0.5 truncate text-xs font-semibold text-white group-hover/preview:text-yellow-200">
                        {nextSlide.title}
                      </p>
                      <span className="text-[10px] text-stone-300 block truncate">
                        {nextSlide.tag}
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* CONTROLES MINIMALISTAS DE NAVEGACIÓN ← → Y PUNTOS DE ACCESO */}
              <div className="mt-[4.5%] flex items-center justify-between pt-[3.5%] border-t border-white/15">
                {/* Selector rápido por puntos */}
                <div className="flex items-center gap-1.5">
                  {slides.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`Ir a diapositiva ${i + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        logical === i ? 'w-7 bg-yellow-400' : 'w-2 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  ))}
                </div>

                {/* Flechas ← → tipo píldora */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Historia anterior"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-stone-200 transition-all hover:bg-white/20 hover:text-white active:scale-95"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Historia siguiente"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-stone-200 transition-all hover:bg-white/20 hover:text-white active:scale-95"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CAPA 4: DOCK FLOTANTE DE PROPUESTAS DE VALOR (6 PILARES EN AGRÍCOLA) ── */}
      <div className="relative z-10 w-[92%] max-w-[1400px] mx-auto mt-[2%]">
        <div className="rounded-2xl sm:rounded-full border border-[#E7DECD] bg-white p-[1.5%] sm:p-[0.8%] shadow-sm shadow-[#3E2723]/10">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-[0.8%]">
            {valueProps.map(({ icon: Icon, title, tile }) => (
              <div
                key={title}
                className="group flex items-center gap-2 rounded-xl sm:rounded-full px-[4%] py-1.5 transition-all duration-200 hover:bg-[#FBF8F1]"
              >
                <div className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg sm:rounded-full ${tile} shadow-sm`}>
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span
                  className="text-[11px] sm:text-xs font-semibold leading-tight text-[#6D4C41] group-hover:text-[#3E2723]"
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  {title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MODAL CÓMO FUNCIONA CROPFIND */}
      <HowItWorksModal open={howOpen} onClose={() => setHowOpen(false)} />

      {/* Animación CSS para la barra de progreso del carrusel */}
      <style>{`
        @keyframes progressAnim {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </section>
  );
}