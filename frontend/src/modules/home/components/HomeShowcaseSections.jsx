import { ArrowUpRight, Compass, Eye, Handshake, ShieldCheck, Sprout, Tractor } from 'lucide-react';
import { Link } from 'react-router-dom';
import Reveal from '@/shared/components/ui/Reveal';
import SafeImage from '@/shared/components/ui/SafeImage';

const FALLBACK_FIELD_IMG =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80';

const HERITAGE_PILLARS = [
  { label: 'Memoria viva', value: 'Generaciones' },
  { label: 'Origen rural', value: '100% Campo' },
  { label: 'Visibilidad', value: 'Trato directo' },
];

const RURAL_SECTORS = [
  {
    id: 'ganaderia',
    eyebrow: 'Ganadería & Pradera',
    title: 'Ganado criado a cielo abierto',
    description:
      'Hatos en pasturas verdes que sostienen la economía rural, aportando leche fresca, quesos de tradición y ganadería de origen trazable.',
    image:
      'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=1000&q=80',
    alt: 'Ganado bovino en pradera rural colombiana al atardecer',
    to: '/fincas?categoria=L%C3%A1cteos',
    cta: 'Ver producción pecuaria',
  },
  {
    id: 'cafe',
    eyebrow: 'Caficultura de Altura',
    title: 'Cafetales de ladera y cosecha manual',
    description:
      'Familias caficultoras que seleccionan cada cereza madura en cordilleras andinas, cuidando el secado al sol y el perfil en taza.',
    image:
      'https://images.unsplash.com/photo-1717459056562-5ed534cd997a?auto=format&fit=crop&w=1000&q=80',
    alt: 'Cerezas de café madurando en rama de cafetal colombiano',
    to: '/fincas?categoria=Caf%C3%A9',
    cta: 'Explorar cafetales',
  },
  {
    id: 'cacao',
    eyebrow: 'Cacaocultura',
    title: 'Cacao fino fermentado en finca',
    description:
      'Mazorcas cosechadas bajo sombra y fermentadas en madera para preservar los aromas frutales y florales del cacao colombiano.',
    image:
      'https://images.unsplash.com/photo-1781453641037-8fda1ecdb2d1?auto=format&fit=crop&w=1000&q=80',
    alt: 'Granos de cacao secándose al sol en patio de madera en finca rural',
    to: '/fincas?categoria=Cacao',
    cta: 'Descubrir cacao',
  },
  {
    id: 'frutas',
    eyebrow: 'Fruticultura Tropical',
    title: 'Frutas cortadas en su punto exacto',
    description:
      'Aguacate, maracuyá, uchuva y frutas exóticas cultivadas en pisos térmicos privilegiados y empacadas directo en origen.',
    image:
      'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=1000&q=80',
    alt: 'Canasta artesanal con frutas frescas cosechadas en el campo',
    to: '/fincas?categoria=Frutas',
    cta: 'Ver frutas de origen',
  },
  {
    id: 'hortalizas',
    eyebrow: 'Huerta & Labranza',
    title: 'Hortalizas del surco a la mesa',
    description:
      'Cultivos de ciclo corto levantados con dedicación en valles y sabanas, conservando la frescura de la cosecha temprana.',
    image:
      'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?auto=format&fit=crop&w=1000&q=80',
    alt: 'Hortalizas frescas recién cosechadas dispuestas sobre yute',
    to: '/fincas?categoria=Hortalizas',
    cta: 'Ver huertas y surcos',
  },
  {
    id: 'lacteos',
    eyebrow: 'Transformación Rural',
    title: 'Quesos y derivados artesanales',
    description:
      'Saberes heredados en el obrador campesino: leche recién ordeñada convertida en quesos madurados, frescos y dulces típicos.',
    image:
      'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=1000&q=80',
    alt: 'Quesos artesanales elaborados en finca campesina',
    to: '/fincas?categoria=L%C3%A1cteos',
    cta: 'Explorar lácteos',
  },
];

const PLATFORM_MISSION = [
  {
    step: '01',
    icon: Eye,
    title: 'Visibilidad real para cada finca',
    text: 'Convertimos cada vereda y finca productora en una vitrina digital digna, donde su historia y su tierra tienen presencia propia.',
  },
  {
    step: '02',
    icon: Sprout,
    title: 'Productos presentados con orgullo',
    text: 'Desde ganado y lácteos hasta café, cacao y frutas: cada cultivo muestra origen, disponibilidad y cosecha de temporada.',
  },
  {
    step: '03',
    icon: Handshake,
    title: 'Conexión sin intermediarios opacos',
    text: 'Facilitamos el acercamiento directo entre compradores y productores para que el valor del trabajo quede en manos del campo.',
  },
  {
    step: '04',
    icon: ShieldCheck,
    title: 'Confianza y respaldo al productor',
    text: 'Acompañamos la formalización y trazabilidad de cada finca para abrir puertas a acuerdos comerciales serios y duraderos.',
  },
];

const FEATURED_FARMS = [
  {
    slug: 'agroverde-sas',
    region: 'Tuluá · Valle del Cauca',
    name: 'Finca AgroVerde',
    category: 'Cacao de Origen',
    excerpt:
      'Cacao fermentado en cajones de madera y secado bajo el sol del valle, cuidando cada lote como herencia familiar.',
    image:
      'https://images.unsplash.com/photo-1781453640199-b37c09897dd0?auto=format&fit=crop&w=900&q=80',
    alt: 'Productor recogiendo mazorcas de cacao en la finca AgroVerde',
  },
  {
    slug: 'frutiandes',
    region: 'Antioquia · Montaña',
    name: 'Finca FrutiAndes',
    category: 'Frutas Andinas',
    excerpt:
      'Huertos en ladera donde cada mañana se seleccionan uchuva, pitahaya, maracuyá y aguacate por calibre y madurez.',
    image:
      'https://images.unsplash.com/photo-1523741543316-beb7fc7023d8?auto=format&fit=crop&w=900&q=80',
    alt: 'Surcos agrícolas verdes en montaña de Antioquia',
  },
  {
    slug: 'finca-gonzalo-valencia',
    region: 'Pitalito · Huila',
    name: 'Finca Gonzalo Valencia',
    category: 'Café Especial',
    excerpt:
      'Más de cuatro décadas cultivando café de ladera, despulpado el mismo día y secado con la paciencia de la tradición huilense.',
    image:
      'https://images.unsplash.com/photo-1642613630414-1d9938f4fe02?auto=format&fit=crop&w=900&q=80',
    alt: 'Manos campesinas cosechando café en ladera del Huila',
  },
];

function SectionEyebrow({ label, light = false }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <span className={`h-px w-8 ${light ? 'bg-yellow-400' : 'bg-earth-500'}`} aria-hidden="true" />
      <span
        className={`text-[11px] font-bold uppercase tracking-[0.22em] ${
          light ? 'text-yellow-300' : 'text-earth-600'
        }`}
      >
        {label}
      </span>
    </div>
  );
}

/**
 * Secciones editoriales de la portada: historia del campesino colombiano,
 * catálogo visual de ganadería y productos rurales, propósito de CropFind
 * y vitrina de fincas.
 */
export default function HomeShowcaseSections() {
  return (
    <>
      {/* ── 1. HISTORIA DEL CAMPESINO COLOMBIANO (EDITORIAL SPLIT) ── */}
      <section className="relative bg-[#F8F7F3] py-16 sm:py-24 border-b border-[#E7DECD]">
        <div className="mx-auto w-[90%] max-w-[1360px]">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Columna izquierda: relato y propósito */}
            <Reveal className="lg:col-span-6">
              <SectionEyebrow label="Historia Viva del Campo" />
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-green-950 sm:text-4xl lg:text-[2.65rem]">
                El legado de quienes{' '}
                <span className="text-earth-600">levantan la tierra cada madrugada</span>
              </h2>
              <p className="mt-5 text-base leading-relaxed text-stone-700 sm:text-lg">
                En cada cordillera, valle y sabana de Colombia, las familias campesinas han
                custodiado durante siglos el conocimiento de la siembra, el cuidado del ganado y el
                respeto por los ciclos naturales. Su labor no solo garantiza nuestra mesa diaria:
                sostiene la cultura y el tejido vivo del país.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
                CropFind nace para cambiar una historia de invisibilidad: darle a cada agricultor,
                ganadero y finca un espacio elegante, confiable y abierto al mundo donde su trabajo
                sea visto, valorado y conectado directamente con quienes lo necesitan.
              </p>

              {/* Grilla simétrica de 3 hitos sin celdas vacías */}
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#E7DECD] pt-6">
                {HERITAGE_PILLARS.map((item) => (
                  <div key={item.label}>
                    <p className="font-display text-lg font-extrabold text-green-950 sm:text-xl">
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wider text-stone-500">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Columna derecha: díptico fotográfico simétrico */}
            <Reveal delay={120} className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4 sm:gap-5">
                <figure className="group relative overflow-hidden rounded-2xl border border-[#E7DECD] bg-white shadow-md">
                  <div className="aspect-[3/4] overflow-hidden">
                    <SafeImage
                      src="https://images.unsplash.com/photo-1642613630414-1d9938f4fe02?auto=format&fit=crop&w=900&q=80"
                      fallbackSrc={FALLBACK_FIELD_IMG}
                      alt="Manos campesinas recogiendo café maduro en Colombia"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <figcaption className="border-t border-[#E7DECD] bg-[#FBF8F1] px-4 py-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-earth-600">
                      Cultivo y cosecha
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-green-950">
                      Selección a mano en ladera
                    </p>
                  </figcaption>
                </figure>

                <figure className="group relative overflow-hidden rounded-2xl border border-[#E7DECD] bg-white shadow-md">
                  <div className="aspect-[3/4] overflow-hidden">
                    <SafeImage
                      src="https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=900&q=80"
                      fallbackSrc={FALLBACK_FIELD_IMG}
                      alt="Ganado en pradera verde al atardecer"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <figcaption className="border-t border-[#E7DECD] bg-[#FBF8F1] px-4 py-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-earth-600">
                      Ganadería rural
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-green-950">
                      Praderas y hatos del campo
                    </p>
                  </figcaption>
                </figure>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── 2. RIQUEZA DE NUESTRAS FINCAS (GRILLA SIMÉTRICA 2x3 = 6 TARJETAS) ── */}
      <section className="bg-white py-16 sm:py-24 border-b border-[#E7DECD]">
        <div className="mx-auto w-[90%] max-w-[1360px]">
          <div className="mx-auto max-w-2xl text-center">
            <SectionEyebrow label="Ganado, Cultivos y Origen" />
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">
              Todo lo que nace en nuestras fincas, en un solo lugar
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
              Desde la ganadería en praderas abiertas hasta el café, cacao, frutas, hortalizas y
              lácteos artesanales que dan identidad al campo colombiano.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {RURAL_SECTORS.map((item, index) => (
              <Reveal key={item.id} delay={index * 60}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E7DECD] bg-[#FBF8F1] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-earth-300 hover:shadow-xl">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-200">
                    <SafeImage
                      src={item.image}
                      fallbackSrc={FALLBACK_FIELD_IMG}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 rounded-full border border-white/25 bg-black/45 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-yellow-300 backdrop-blur-md">
                      {item.eyebrow}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-lg font-extrabold text-green-950">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-stone-600">
                      {item.description}
                    </p>
                    <div className="mt-5 border-t border-[#E7DECD] pt-4">
                      <Link
                        to={item.to}
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-green-800 transition-colors hover:text-earth-600"
                      >
                        <span>{item.cta}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. PROPÓSITO DE CROPFIND (BLOQUE LUJO EN VERDE PROFUNDO, 4 PILARES) ── */}
      <section className="relative overflow-hidden bg-green-950 py-16 text-white sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_15%,rgba(255,195,0,0.10),transparent_45%),radial-gradient(ellipse_at_85%_80%,rgba(165,104,58,0.16),transparent_50%)]"
        />
        <div className="relative mx-auto w-[90%] max-w-[1360px]">
          <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-10 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <SectionEyebrow label="Nuestro Propósito" light />
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Visibilidad y voz digital para la gente del campo
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-stone-300">
              Diseñamos una plataforma donde cualquier productor rural puede presentar su finca,
              exhibir sus cosechas o ganado y abrir canales comerciales justos.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORM_MISSION.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.step} delay={index * 70}>
                  <article className="flex h-full flex-col rounded-2xl border border-white/15 bg-white/[0.04] p-6 backdrop-blur-sm transition-colors duration-300 hover:border-yellow-400/40 hover:bg-white/[0.07]">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-yellow-400/30 bg-yellow-400/15 text-yellow-300">
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                      <span className="font-mono text-xs font-bold tracking-widest text-lime-300/80">
                        {pillar.step}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-base font-bold text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-stone-300">
                      {pillar.text}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 4. VITRINA DE FINCAS & CIERRE EDITORIAL ── */}
      <section className="bg-[#F8F7F3] py-16 sm:py-24">
        <div className="mx-auto w-[90%] max-w-[1360px]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <SectionEyebrow label="Fincas en Vitrina" />
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">
                Historias reales que ya dan fruto
              </h2>
            </div>
            <Link
              to="/fincas"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E7DECD] bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-green-950 shadow-sm transition hover:border-green-800 hover:bg-green-950 hover:text-white"
            >
              <Compass className="h-4 w-4" />
              <span>Explorar todas las fincas</span>
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
            {FEATURED_FARMS.map((farm, index) => (
              <Reveal key={farm.slug} delay={index * 70}>
                <Link
                  to={`/fincas/${farm.slug}/detail`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E7DECD] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-stone-200">
                    <SafeImage
                      src={farm.image}
                      fallbackSrc={FALLBACK_FIELD_IMG}
                      alt={farm.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-green-950 backdrop-blur-sm">
                      {farm.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-earth-600">
                      {farm.region}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-extrabold text-green-950 group-hover:text-green-700 transition-colors">
                      {farm.name}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-stone-600">
                      {farm.excerpt}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-green-800">
                      Conocer historia y producción
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          {/* Banner final de lujo con pradera y ganado */}
          <Reveal delay={100} className="mt-14">
            <div className="relative overflow-hidden rounded-3xl border border-[#E7DECD] bg-green-950 shadow-2xl">
              <div className="absolute inset-0">
                <SafeImage
                  src="https://images.unsplash.com/photo-1780417865773-c2b9e4b9f7fd?auto=format&fit=crop&w=1600&q=80"
                  fallbackSrc={FALLBACK_FIELD_IMG}
                  alt="Praderas verdes con ganado en el campo colombiano"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-green-950/92 via-green-950/75 to-green-950/45" />
              </div>

              <div className="relative flex flex-col justify-between gap-8 p-8 sm:p-12 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <SectionEyebrow label="Tu Finca Merece Ser Vista" light />
                  <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight text-white sm:text-4xl">
                    Lleva la historia de tu tierra y tus productos a todo el país
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-stone-200 sm:text-base">
                    Abre la vitrina digital de tu finca o asociación campesina, muestra tus
                    cosechas o ganadería y conecta sin intermediarios con compradores que valoran
                    el origen rural.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3.5 shrink-0">
                  <Link
                    to="/auth?mode=register"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 px-6 py-3.5 text-xs font-bold text-green-950 shadow-lg transition hover:scale-[1.02] sm:text-sm"
                  >
                    <Tractor className="h-4 w-4" />
                    <span>Registrar mi finca</span>
                  </Link>
                  <Link
                    to="/empresas"
                    className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/30 px-6 py-3.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-black/45 sm:text-sm"
                  >
                    <span>Explorar mercado</span>
                    <ArrowUpRight className="h-4 w-4 text-lime-300" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
