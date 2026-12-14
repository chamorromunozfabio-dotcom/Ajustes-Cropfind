import { Component } from 'react';
import { Link } from 'react-router-dom';
import { Home, RefreshCw, Sprout } from 'lucide-react';

/**
 * Barrera de errores de la aplicación.
 *
 * Sin esto, cualquier excepción en tiempo de ejecución (un import roto, un dato
 * inesperado de Supabase, un fallo de chunk diferido...) desmonta el árbol de
 * React y deja el navegador en BLANCO, sin pistas para el usuario. Con la
 * barrera, el fallo se registra en consola y se muestra una pantalla de
 * recuperación con acciones claras.
 *
 * `resetKey` (por ejemplo el pathname actual) limpia el error al navegar:
 * así una ruta rota no bloquea el resto del sitio.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Única traza para diagnóstico; no se muestra detalle técnico al usuario.
    console.error('[ErrorBoundary]', error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-gradient-to-b from-green-950 via-emerald-950 to-earth-950 px-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-lime-300 backdrop-blur-md">
          <Sprout className="h-7 w-7" strokeWidth={1.75} />
        </span>
        <div>
          <h1 className="font-display text-xl font-extrabold text-white sm:text-2xl">
            Algo salió mal en esta sección
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-300">
            Tuvimos un problema al cargar este contenido. Puedes reintentar o volver al inicio; el resto de CropFind sigue disponible.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 px-5 py-2.5 text-xs font-bold text-green-950 shadow-lg shadow-yellow-500/20 transition-all hover:scale-[1.02] active:scale-95"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reintentar
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-md transition-all hover:bg-white/20 active:scale-95"
          >
            <Home className="h-3.5 w-3.5" /> Volver al inicio
          </Link>
        </div>
      </main>
    );
  }
}
