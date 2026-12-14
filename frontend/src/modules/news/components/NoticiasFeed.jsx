import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { ArrowRight, Clock3, Newspaper, RefreshCw, Star, WifiOff, X } from 'lucide-react';
import SafeImage from '@/shared/components/ui/SafeImage';
import { DEFAULT_CATEGORY } from '@/modules/news/types/noticias';
import { getNoticiaImageSources, safeExternalUrl } from '@/modules/news/utils/noticias';

const SKELETON_KEYS = ['a', 'b', 'c', 'd', 'e', 'f'];

// El resumen que llega desde Supabase es Markdown generado por IA (**negritas**,
// ### títulos, - listas). react-markdown lo convierte en HTML real; aquí mapeamos
// cada etiqueta a las clases del proyecto para no depender del plugin de
// tipografía (@tailwindcss/typography) y conservar el diseño de las tarjetas.
const md = (Tag, className) => ({ node: _node, ...props }) => <Tag className={className} {...props} />;

const MARKDOWN_COMPONENTS = {
  p: md('p', 'mb-2 last:mb-0'),
  strong: md('strong', 'font-bold text-stone-700'),
  em: md('em', 'italic'),
  ul: md('ul', 'my-2 list-disc space-y-1 pl-4 marker:text-green-600'),
  ol: md('ol', 'my-2 list-decimal space-y-1 pl-4 marker:text-green-600'),
  li: md('li', 'leading-relaxed'),
  h1: md('h4', 'mt-2 mb-1 font-bold text-stone-800'),
  h2: md('h4', 'mt-2 mb-1 font-bold text-stone-800'),
  h3: md('h4', 'mt-2 mb-1 font-bold text-stone-800'),
  a: md('a', 'font-semibold text-green-700 underline underline-offset-2'),
  code: md('code', 'rounded bg-stone-100 px-1 py-0.5 text-[0.85em] text-stone-700'),
  blockquote: md('blockquote', 'my-2 border-l-2 border-green-300 pl-3 italic text-stone-500'),
};

function NoticiaResumen({ text, className }) {
  return (
    <div className={className}>
      <ReactMarkdown components={MARKDOWN_COMPONENTS}>{text ?? ''}</ReactMarkdown>
    </div>
  );
}

function NoticiasSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {SKELETON_KEYS.map((key) => (
        <div key={key} className="overflow-hidden rounded-3xl border border-stone-200 bg-white">
          <div className="aspect-[16/10] animate-pulse bg-stone-200" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-20 animate-pulse rounded-full bg-stone-200" />
            <div className="h-4 w-full animate-pulse rounded bg-stone-200" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-stone-200" />
            <div className="h-3 w-full animate-pulse rounded bg-stone-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

function NoticiasErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-3xl border border-amber-200 bg-amber-50/70 px-6 py-10 text-center sm:px-10">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        <WifiOff className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-lg font-bold text-stone-800">No pudimos actualizar las noticias</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600">
        {message || 'Ocurrió un problema al consultar la fuente.'} El resto de CropFind sigue funcionando con normalidad.
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-green-700 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-green-600"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Reintentar
        </button>
      )}
    </div>
  );
}

function NoticiasEmptyState({ message }) {
  return (
    <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center text-sm text-stone-500">
      {message}
    </div>
  );
}

function NoticiaCard({ noticia, onSelect }) {
  const { src: imageSrc, fallbackSrc: imageFallbackSrc } = getNoticiaImageSources(noticia);
  const summary = noticia.resumen ?? noticia.summary;
  const readUrl = safeExternalUrl(noticia.fuente_url) || safeExternalUrl(noticia.url);

  return (
    <article
      onClick={() => onSelect(noticia)}
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl"
    >
      {/* Imagen con relación fija: todas las tarjetas alinean filas */}
      <div className="relative aspect-[16/10] overflow-hidden bg-stone-200">
        <SafeImage src={imageSrc} alt={noticia.title} width={1200} height={800} loading="lazy" decoding="async" fallbackSrc={imageFallbackSrc} fallback="Noticia" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 shadow-sm backdrop-blur-sm">
          {noticia.category}
        </span>
      </div>

      {/* Cuerpo: columna flexible para que el pie quede siempre abajo */}
      <div className="flex flex-1 flex-col p-5">
        <h2 className="line-clamp-2 text-lg font-bold leading-snug text-stone-800 transition-colors group-hover:text-green-800">
          {noticia.title}
        </h2>
        <NoticiaResumen className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-stone-500" text={summary} />

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-stone-400">
            <Clock3 className="h-3.5 w-3.5" />
            {noticia.date}
          </span>
          {readUrl ? (
            <a
              href={readUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              onClick={(event) => event.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1.5 text-[11px] font-bold text-green-700 transition group-hover:bg-green-700 group-hover:text-white"
            >
              Leer más
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1.5 text-[11px] font-bold text-green-700 transition group-hover:bg-green-700 group-hover:text-white">
              Leer más
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function NoticiaDestacada({ noticia, onClose }) {
  const { src: imageSrc, fallbackSrc: imageFallbackSrc } = getNoticiaImageSources(noticia);
  const summary = noticia.resumen ?? noticia.summary;
  const readUrl = safeExternalUrl(noticia.fuente_url) || safeExternalUrl(noticia.url);

  return (
    <article className="mb-8 overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-lg">
      <div className="grid md:grid-cols-2">
        <div className="relative h-64 overflow-hidden bg-stone-200 md:h-full">
          <SafeImage src={imageSrc} alt={noticia.title} width={1200} height={800} loading="lazy" decoding="async" fallbackSrc={imageFallbackSrc} fallback="Noticia" className="h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent md:bg-gradient-to-r" />
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 shadow-sm backdrop-blur-sm">
            <Star className="h-3 w-3" /> Destacada
          </span>
        </div>
        <div className="relative p-6 sm:p-8">
          <button
            onClick={onClose}
            aria-label="Cerrar noticia destacada"
            className="absolute right-4 top-4 rounded-full bg-stone-100 p-1.5 text-stone-500 transition hover:bg-stone-200 hover:text-stone-700"
          >
            <X className="h-4 w-4" />
          </button>
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">{noticia.category}</span>
          <h2 className="mt-4 pr-8 text-2xl font-black leading-tight text-stone-800">{noticia.title}</h2>
          <NoticiaResumen className="mt-3 text-sm leading-relaxed text-stone-600" text={summary} />
          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-stone-400">
            <span className="flex items-center gap-1">
              <Clock3 className="h-3.5 w-3.5" /> {noticia.date}
            </span>
            {noticia.source && <span className="rounded-full bg-stone-100 px-2 py-0.5 font-semibold text-stone-500">{noticia.source}</span>}
          </div>
          {readUrl && (
            <a
              href={readUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="mt-6 inline-flex items-center gap-1 text-xs font-bold text-green-700"
            >
              Leer más <ArrowRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function NoticiasFeed({
  noticias = [],
  loading = false,
  error = null,
  isDemo = false,
  query = '',
  selectedId = null,
  onSelect,
  onClearSelection,
  onRetry,
}) {
  const [activeCategory, setActiveCategory] = useState(DEFAULT_CATEGORY);

  const categories = useMemo(
    () => [DEFAULT_CATEGORY, ...Array.from(new Set(noticias.map((noticia) => noticia.category).filter(Boolean)))],
    [noticias],
  );

  // Si la categoría activa desaparece tras una recarga, se vuelve al filtro general.
  const currentCategory = categories.includes(activeCategory) ? activeCategory : DEFAULT_CATEGORY;

  const visibleNews = useMemo(() => {
    const term = query.trim().toLowerCase();
    return noticias.filter((noticia) => {
      const matchesCategory = currentCategory === DEFAULT_CATEGORY || noticia.category === currentCategory;
      const matchesQuery = !term || `${noticia.title} ${noticia.summary} ${noticia.category}`.toLowerCase().includes(term);
      return matchesCategory && matchesQuery;
    });
  }, [currentCategory, noticias, query]);

  const selectedNews = useMemo(
    () => noticias.find((noticia) => noticia.id === selectedId) ?? null,
    [noticias, selectedId],
  );

  const hasNews = noticias.length > 0;

  return (
    <section aria-label="Noticias agroindustriales" aria-busy={loading}>
      {isDemo && !loading && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-900">
          <Newspaper className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            <span className="font-bold">Modo demostración.</span> Añade <code className="rounded bg-amber-100 px-1">VITE_SUPABASE_URL</code> y{' '}
            <code className="rounded bg-amber-100 px-1">VITE_SUPABASE_ANON_KEY</code> a tu archivo <code className="rounded bg-amber-100 px-1">.env</code> para leer las
            noticias desde Supabase.
          </p>
        </div>
      )}

      {error && hasNews && (
        <div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <span>Mostrando la última lista disponible: {error}</span>
          {onRetry && (
            <button onClick={onRetry} className="inline-flex items-center gap-1 font-bold text-amber-800 hover:text-amber-900">
              <RefreshCw className="h-3.5 w-3.5" /> Reintentar
            </button>
          )}
        </div>
      )}

      {loading && !hasNews ? (
        <NoticiasSkeleton />
      ) : error && !hasNews ? (
        <NoticiasErrorState message={error} onRetry={onRetry} />
      ) : (
        <>
          {selectedNews && <NoticiaDestacada noticia={selectedNews} onClose={onClearSelection} />}

          <div className="mb-8 flex gap-2 overflow-x-auto pb-1">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                  currentCategory === category
                    ? 'bg-green-700 text-white shadow-md'
                    : 'border border-stone-200 bg-white text-stone-600 hover:border-green-300 hover:text-green-700'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {visibleNews.length === 0 ? (
            <NoticiasEmptyState
              message={hasNews ? 'No encontramos noticias con ese criterio.' : 'Todavía no hay noticias publicadas en esta sección.'}
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleNews.map((noticia) => (
                <NoticiaCard key={noticia.id} noticia={noticia} onSelect={onSelect} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
