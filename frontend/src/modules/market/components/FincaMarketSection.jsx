import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, SearchX, Sprout, X } from 'lucide-react';
import { fincas, findFincaBySlug } from '@/modules/market/data/fincas';
import FincaCard from './FincaCard';
import FincaDetailModal from './FincaDetailModal';

const normalize = (value) =>
  String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

// Se renderizan por tandas para no montar muchas tarjetas con imágenes de golpe.
const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: 'recomendados', label: 'Recomendadas' },
  { value: 'name', label: 'Nombre (A-Z)' },
  { value: 'cultivos', label: 'Más cultivos' },
];

export default function FincaMarketSection({
  searchQuery,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  highlightSlug = null,
}) {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [prevFilters, setPrevFilters] = useState([searchQuery, category, sort]);
  const [selectedFinca, setSelectedFinca] = useState(() => findFincaBySlug(highlightSlug));
  const lastHighlight = useRef(highlightSlug);

  // Al cambiar filtros volvemos a la primera tanda durante el render, igual
  // que hacía la sección de productos (evita encadenar un efecto).
  if (prevFilters[0] !== searchQuery || prevFilters[1] !== category || prevFilters[2] !== sort) {
    setPrevFilters([searchQuery, category, sort]);
    setVisible(PAGE_SIZE);
  }

  // Los deep links (?finca=slug o el antiguo ?product=ID) abren el panel sin
  // recargar. Si el parámetro desaparece, se cierra; un clic en una tarjeta no
  // toca la URL y por eso no se ve afectado por este efecto.
  useEffect(() => {
    if (lastHighlight.current === highlightSlug) return;
    lastHighlight.current = highlightSlug;
    setSelectedFinca(highlightSlug ? findFincaBySlug(highlightSlug) : null);
  }, [highlightSlug]);

  const closeDetail = useCallback(() => setSelectedFinca(null), []);

  const filtered = useMemo(() => {
    const query = normalize(searchQuery.trim());

    const list = fincas.filter((finca) => {
      if (category !== 'Todos' && !finca.categories.includes(category)) return false;
      if (!query) return true;
      return normalize(finca.searchText).includes(query);
    });

    switch (sort) {
      case 'name':
        return [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
      case 'cultivos':
        return [...list].sort((a, b) => b.productionCount - a.productionCount || a.name.localeCompare(b.name, 'es'));
      default:
        return [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.verified) - Number(a.verified) || a.id - b.id);
    }
  }, [searchQuery, category, sort]);

  const shown = filtered.slice(0, visible);
  const hasMore = filtered.length > visible;

  return (
    <section className="w-full pb-20 pt-3 sm:pt-6" aria-labelledby="fincas-title">
      <h2 id="fincas-title" className="sr-only">Fincas CropFind</h2>

      <div className="mx-auto w-full px-[4%]">
        <div className="mb-3 flex flex-col gap-2 rounded-2xl border border-stone-200/80 bg-white/80 p-2 shadow-sm sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-[4%] sm:rounded-full sm:px-[4%] sm:py-[1.5%] dark:border-white/10 dark:bg-stone-900/80">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs sm:text-sm font-semibold text-stone-600 dark:text-stone-300">
              <b className="font-extrabold text-stone-900 dark:text-white">{filtered.length}</b> fincas disponibles
            </span>

            {category !== 'Todos' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5D4037]/10 px-3 py-1 text-xs font-semibold text-[#5D4037] dark:bg-amber-400/15 dark:text-amber-300">
                <Sprout className="h-3.5 w-3.5" strokeWidth={2} />
                {category}
                <button
                  type="button"
                  onClick={() => onCategoryChange('Todos')}
                  aria-label="Quitar categoría"
                  className="rounded-full p-0.5 transition-colors hover:bg-[#5D4037]/20"
                >
                  <X className="h-3 w-3" strokeWidth={2} />
                </button>
              </span>
            )}
          </div>

          <div className="relative flex-shrink-0 self-end sm:self-auto">
            <span className="mr-2 hidden text-xs font-medium text-stone-400 sm:inline">Ordenar por:</span>
            <div className="relative inline-block">
              <select
                value={sort}
                onChange={(event) => onSortChange(event.target.value)}
                aria-label="Ordenar fincas"
                className="cursor-pointer appearance-none rounded-full border border-stone-200/80 bg-white/95 py-1.5 pl-4 pr-8 text-xs font-semibold text-stone-700 outline-none transition-colors hover:border-[#8D6E63] focus:ring-2 focus:ring-[#8D6E63]/20 dark:border-white/15 dark:bg-stone-800 dark:text-stone-200"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" strokeWidth={1.75} />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-[2rem] border border-stone-200/80 bg-white/70 py-24 text-center dark:border-white/10 dark:bg-stone-900/70">
            <SearchX className="mx-auto mb-4 h-12 w-12 text-stone-300 dark:text-stone-600" strokeWidth={1.5} />
            <h3 className="text-lg font-bold text-stone-800 dark:text-stone-200">No encontramos fincas</h3>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400 sm:text-sm">
              Prueba ajustando la búsqueda o selecciona otra categoría.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {shown.map((finca) => (
              <FincaCard
                key={finca.id}
                finca={finca}
                highlight={highlightSlug === finca.slug || highlightSlug === String(finca.id)}
                onSelect={setSelectedFinca}
                navigate={navigate}
              />
            ))}
          </div>
        )}

        {hasMore && (
          <div className="mt-[10%] flex justify-center">
            <button
              type="button"
              onClick={() => setVisible((value) => value + PAGE_SIZE)}
              className="rounded-full border border-stone-200/80 bg-white px-6 py-3 text-xs font-bold text-stone-700 shadow-sm transition-all hover:border-green-400 hover:text-green-700 active:scale-95 dark:border-white/10 dark:bg-stone-900 dark:text-stone-200"
            >
              Ver más fincas ({filtered.length - visible})
            </button>
          </div>
        )}
      </div>

      <FincaDetailModal finca={selectedFinca} onClose={closeDetail} />
    </section>
  );
}
