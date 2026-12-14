import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Newspaper, Sparkles } from 'lucide-react';
import NoticiasFeed from '@/modules/news/components/NoticiasFeed';
import { useNoticias } from '@/modules/news/hooks/useNoticias';
import PageHero from '@/shared/components/layout/PageHero';

// Palabras y puntos de valor del hero de Noticias. El feed lo alimenta un
// agente de IA en n8n que escribe en la tabla `noticias_agricolas` de Supabase;
// esta página SOLO lee (vía useNoticias → noticiasService), así que el hero es
// puramente presentación y no toca la integración.
const KEYWORDS = ['Café', 'Precios', 'Exportación', 'Cacao', 'Clima', 'Cosecha'];

const VALUE_POINTS = [
  'Actualizado por agente IA',
  'Precios y comercio',
  'Innovación del campo',
  'Cobertura nacional',
];

export default function NewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const { noticias, loading, error, isDemo, reload } = useNoticias();
  const selectedId = searchParams.get('news');

  const handleSelect = (noticia) => {
    setSearchParams({ news: noticia.id }, { replace: true });
    // Subir al inicio para que se vea la noticia destacada al darle "Leer"
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearSelection = () => {
    setSearchParams({}, { replace: true });
  };

  return (
    <main className="min-h-screen bg-stone-50">
      <PageHero
        badge={{ icon: Sparkles, label: 'Agente IA · noticias en vivo', shortLabel: 'Noticias IA' }}
        ghost="Noticias"
        title="Noticias"
        accent="del agro"
        description="Precios, comercio, innovación y actualidad del campo, reunidos por un agente de IA para mantenerte al día."
        search={{
          value: query,
          onChange: setQuery,
          onClear: () => setQuery(''),
          placeholder: 'Buscar noticias...',
        }}
        keywords={KEYWORDS}
        onKeyword={setQuery}
        right={
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-lime-300 backdrop-blur-md">
            <Newspaper className="h-3.5 w-3.5 text-amber-300" strokeWidth={1.75} />
            <span className="hidden sm:inline">{noticias.length} publicadas</span>
            <span className="sm:hidden">{noticias.length}</span>
          </span>
        }
        valuePoints={VALUE_POINTS}
      />

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <NoticiasFeed
          noticias={noticias}
          loading={loading}
          error={error}
          isDemo={isDemo}
          query={query}
          selectedId={selectedId}
          onSelect={handleSelect}
          onClearSelection={handleClearSelection}
          onRetry={reload}
        />
      </section>
    </main>
  );
}
