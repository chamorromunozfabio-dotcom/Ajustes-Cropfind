// ── Categorías del Mercado ──────────────────────────────────────────────
// Configuración visual del menú de categorías del Mercado (MarketplacePage →
// FloatingFilterMenu). Cada categoría trae su icono y un "theme" con las
// clases de Tailwind de la paleta agro (ver src/index.css). Los nombres deben
// coincidir con `cultivo.category` en src/data/fincas.js (la producción que
// muestra ahora el mercado).
import {
  LayoutGrid, Coffee, Nut, Apple, Carrot, Milk, Sprout, Tractor, Wheat,
} from 'lucide-react';

export const MARKET_CATEGORIES = [
  {
    name: 'Todos',
    icon: LayoutGrid,
    subtitle: 'Todo el catálogo',
    theme: {
      soft: 'bg-green-100 text-green-700',
      active: 'from-green-700 to-emerald-700',
      glow: 'shadow-green-900/25',
      text: 'text-green-700',
    },
  },
  {
    name: 'Café',
    icon: Coffee,
    subtitle: 'Grano, molido y especiales',
    theme: {
      soft: 'bg-earth-100 text-earth-700',
      active: 'from-earth-500 to-earth-700',
      glow: 'shadow-earth-900/25',
      text: 'text-earth-700',
    },
  },
  {
    name: 'Cacao',
    icon: Nut,
    subtitle: 'Grano, nibs y derivados',
    theme: {
      soft: 'bg-amber-100 text-amber-800',
      active: 'from-amber-600 to-amber-800',
      glow: 'shadow-amber-900/25',
      text: 'text-amber-800',
    },
  },
  {
    name: 'Frutas',
    icon: Apple,
    subtitle: 'Frescas, pulpas y deshidratadas',
    theme: {
      soft: 'bg-orange-100 text-orange-700',
      active: 'from-orange-500 to-red-500',
      glow: 'shadow-orange-900/25',
      text: 'text-orange-700',
    },
  },
  {
    name: 'Granos',
    icon: Wheat,
    subtitle: 'Cereales y semillas',
    theme: {
      soft: 'bg-yellow-100 text-yellow-800',
      active: 'from-yellow-600 to-amber-700',
      glow: 'shadow-yellow-900/25',
      text: 'text-yellow-800',
    },
  },
  {
    name: 'Hortalizas',
    icon: Carrot,
    subtitle: 'Frescas y procesadas',
    theme: {
      soft: 'bg-lime-100 text-lime-700',
      active: 'from-lime-600 to-green-700',
      glow: 'shadow-lime-900/25',
      text: 'text-lime-700',
    },
  },
  {
    name: 'Lácteos',
    icon: Milk,
    subtitle: 'Quesos, leches y derivados',
    theme: {
      soft: 'bg-sky-100 text-sky-700',
      active: 'from-sky-500 to-sky-700',
      glow: 'shadow-sky-900/25',
      text: 'text-sky-700',
    },
  },
  {
    name: 'Insumos',
    icon: Sprout,
    subtitle: 'Semillas y fertilizantes',
    theme: {
      soft: 'bg-teal-100 text-teal-700',
      active: 'from-teal-500 to-teal-700',
      glow: 'shadow-teal-900/25',
      text: 'text-teal-700',
    },
  },
  {
    name: 'Maquinaria',
    icon: Tractor,
    subtitle: 'Equipos y herramientas',
    theme: {
      soft: 'bg-purple-100 text-purple-700',
      active: 'from-purple-500 to-purple-700',
      glow: 'shadow-purple-900/25',
      text: 'text-purple-700',
    },
  },
];
