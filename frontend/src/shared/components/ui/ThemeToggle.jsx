import { Sun, Moon } from 'lucide-react';

/** Toggle de tema oscuro/claro para el header compacto del Mercado. */
export default function ThemeToggle({ dark, onToggle }) {
  return (
    <button
      onClick={onToggle}
      aria-label={dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      title={dark ? 'Tema claro' : 'Tema oscuro'}
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-green-100 backdrop-blur-md transition-all hover:bg-white/20"
    >
      {dark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
