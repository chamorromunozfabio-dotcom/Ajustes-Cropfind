import { motion, AnimatePresence } from 'motion/react';
import { ChevronUp, Filter, X } from 'lucide-react';
import { fincas } from '@/modules/market/data/fincas';
import { MARKET_CATEGORIES } from '@/modules/market/data/marketCategories';

// Conteo de fincas por categoría de producción. Se calcula una sola vez porque
// el dataset es estático (no depende del carrito ni del inventario).
const CATEGORY_COUNTS = fincas.reduce(
  (counts, finca) => {
    finca.categories.forEach((category) => {
      counts[category] = (counts[category] || 0) + 1;
    });
    return counts;
  },
  { Todos: fincas.length }
);

function FloatingFilterMenu({ isOpen, onClose, category, onCategoryChange, hasActiveFilters }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="filter-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[115] bg-black/20"
      />
      <motion.aside
        key="filter-menu"
        initial={{ opacity: 0, x: -48, scale: 0.96 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: -48, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 340, damping: 28 }}
        className="fixed inset-y-0 left-0 z-[116] w-full max-w-[320px] border-r border-stone-200/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-stone-900/95"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-stone-200/80 px-4 py-3 dark:border-white/10">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200">
              <Filter className="h-3.5 w-3.5 text-[#8D6E63]" strokeWidth={2} />
              <span>Filtros</span>
            </div>
            <button onClick={onClose} className="text-stone-400 transition hover:text-stone-600" aria-label="Cerrar filtros">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-4">
            <div>
              <div className="mb-2 flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-white">
                <span>Cultivo de la finca</span>
                <ChevronUp className="h-3.5 w-3.5 text-stone-400" strokeWidth={2} />
              </div>
              <div className="max-h-[60vh] space-y-0.5 overflow-y-auto pr-1 pt-1">
                {MARKET_CATEGORIES.map((item) => {
                  const Icon = item.icon;
                  const isSelected = category === item.name;
                  const count = CATEGORY_COUNTS[item.name] || 0;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => onCategoryChange(item.name)}
                      aria-pressed={isSelected}
                      disabled={count === 0}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                        isSelected
                          ? 'bg-[#5D4037] font-bold text-white shadow-md shadow-[#3E2723]/20'
                          : 'text-stone-600 hover:bg-[#F6F4EF] hover:text-[#5D4037] dark:text-stone-300 dark:hover:bg-stone-800'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon className="h-3.5 w-3.5 flex-shrink-0" strokeWidth={1.75} />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${isSelected ? 'bg-white/20 font-bold text-white' : 'bg-stone-100 text-stone-400 dark:bg-stone-800'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="border-t border-stone-100/80 p-4 dark:border-white/10">
              <button
                type="button"
                onClick={() => onCategoryChange('Todos')}
                className="text-xs font-semibold text-[#8D6E63] hover:underline"
              >
                Restablecer filtros
              </button>
            </div>
          )}
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}

function FloatingFilterTrigger({ isOpen, onToggle, hasActiveFilters }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 24, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 24, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      onClick={onToggle}
      aria-label={isOpen ? 'Cerrar filtros' : 'Abrir filtros'}
      aria-expanded={isOpen}
      className={`fixed bottom-6 left-6 z-[116] flex items-center gap-2 rounded-full px-4 py-3 text-white shadow-2xl transition-colors active:scale-95 ${
        isOpen
          ? 'bg-amber-500 shadow-amber-500/40 hover:bg-amber-400'
          : 'bg-[#5D4037] shadow-[#3E2723]/40 hover:bg-[#4E342E]'
      }`}
    >
      <span className="relative flex items-center">
        <Filter className="h-5 w-5" strokeWidth={2} />
        {hasActiveFilters && (
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-amber-300 px-1 text-[10px] font-bold text-[#3E2723]" />
        )}
      </span>
      <span className="hidden text-sm font-bold sm:inline">{isOpen ? 'Cerrar' : 'Filtros'}</span>
    </motion.button>
  );
}

export default function FloatingFilterMenuWrapper({ isOpen, onToggle, category, onCategoryChange, hasActiveFilters }) {
  return (
    <>
      <FloatingFilterTrigger isOpen={isOpen} onToggle={onToggle} hasActiveFilters={hasActiveFilters} />
      <FloatingFilterMenu
        isOpen={isOpen}
        onClose={onToggle}
        category={category}
        onCategoryChange={onCategoryChange}
        hasActiveFilters={hasActiveFilters}
      />
    </>
  );
}
