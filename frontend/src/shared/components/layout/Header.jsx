import { useState, useEffect, useDeferredValue } from 'react';
import {
  Menu, X, Bell, Search,
  LogIn, UserPlus, Store, Home, Package, Newspaper,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useFollow } from '@/modules/following/context/FollowContext';
import { useAuth } from '@/modules/auth/context/AuthContext';
import { useCart } from '@/modules/cart/context/CartContext';

import NotificationsPanel from '@/modules/following/components/NotificationsPanel';
import CartDrawer from '@/modules/cart/components/CartDrawer';
import GlobalSearch from '@/shared/components/search/GlobalSearch';
import Logo from '@/shared/components/ui/Logo';

const navLinks = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/empresas', label: 'Mercado', icon: Package },
  { to: '/noticias', label: 'Noticias', icon: Newspaper },
  { to: '/mi-local', label: 'Mi Local', icon: Store },
];

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  // Diferimos la query hacia GlobalSearch: el input responde de inmediato
  // mientras la búsqueda (bucles sobre productos/empresas/usuarios) espera.
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [notifOpen, setNotifOpen] = useState(false);
  const { notifications, unreadCount: notifUnread, markAllRead } = useFollow();
  const { user, openAuth, logout } = useAuth();
  const { open: cartOpen, setOpen: setCartOpen } = useCart();
  const location = useLocation();
  // Identidad de la sesión: al abrir, cerrar o cambiar de cuenta se resetea la
  // UI transitoria (panel de notificaciones, drawer móvil y carrito) para que
  // ningún panel quede flotando "como si la sesión siguiera abierta".
  const sessionId = user?.id ?? null;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setNotifOpen(false);
    setCartOpen(false);
  }, [location.pathname, sessionId, setCartOpen]);

  const handleNotifClick = () => {
    setNotifOpen((prev) => !prev);
  };

  // Al cerrar el panel se marcan todas como leídas: así el badge sigue
  // mostrando las novedades mientras se revisan y el botón "Leídas" del
  // panel conserva su función (antes se marcaban al abrir y era inútil).
  const handleNotifClose = () => {
    setNotifOpen(false);
    markAllRead();
  };

  const isActive = (to) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  // Los enlaces de la barra también suben al inicio cuando ya estamos en esa
  // sección (el ScrollToTop global solo actúa al cambiar de pathname).
  const scrollToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const handleNavClick = (to) => {
    if (location.pathname === to) scrollToTop();
  };

  const visibleLinks = navLinks.filter((l) => {
    if (l.to === '/mi-local') return !!user;
    return true;
  });

  return (
    <>
      {/* ── HEADER — CÁPSULA FLOTANTE EN GLASSMORPHISM ── */}
      <header
        className="fixed top-0 left-0 right-0 z-50 px-[3.2%] sm:px-6 pt-[var(--header-top)] pointer-events-none transition-all duration-300"
      >
        <div className="max-w-7xl mx-auto pointer-events-auto">
          <div
            className={`relative flex items-center justify-between h-[var(--header-capsule)] px-[3%] sm:px-6 rounded-full max-w-[1600px] transition-all duration-500 ${
              scrolled
                ? 'bg-green-950/85 backdrop-blur-xl border border-white/15 shadow-2xl shadow-black/50'
                : 'bg-green-950/65 backdrop-blur-xl border border-white/10 shadow-xl shadow-black/35'
            }`}
          >
            {/* LOGO */}
            <Link to="/" onClick={scrollToTop} className="flex items-center gap-2.5 group flex-shrink-0">
              <Logo className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl shadow-lg group-hover:scale-105 transition-transform" />
              <div className="flex flex-col leading-none pt-0.5">
                <span className="text-stone-50 font-bold text-lg sm:text-xl tracking-tight whitespace-nowrap" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Crop<span className="text-green-300">Find</span>
                </span>
                <span className="text-stone-400 text-[8px] sm:text-[9px] font-medium tracking-[0.18em] uppercase overflow-hidden whitespace-nowrap max-h-4 mt-0.5 opacity-100">
                  Ecosistema B2B
                </span>
              </div>
            </Link>

            {/* NAV LINKS — centrados en la barra */}
            <nav className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1 lg:flex max-w-[640px] opacity-100">
              {visibleLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => handleNavClick(to)}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap transition-colors duration-200 ${
                    isActive(to)
                      ? 'text-white'
                      : 'text-stone-300/80 hover:text-white'
                  }`}
                >
                  {label}
                  {isActive(to) && (
                    <span className="absolute inset-0 rounded-full bg-white/[0.12] border border-white/15 -z-10 shadow-sm" />
                  )}
                </Link>
              ))}
            </nav>

            {/* ACCIONES — a la derecha */}
            <div className="flex items-center gap-2">
            {/* RIGHT ACTIONS — Desktop */}
            <div className="hidden lg:flex items-center gap-2 min-w-0 max-w-[460px] opacity-100">
              {/* Notificaciones */}
              {user && (
                <button
                  onClick={handleNotifClick}
                  className={`relative flex h-9 w-9 items-center justify-center rounded-full text-stone-300 ring-1 ring-inset transition-all ${
                    notifOpen
                      ? 'bg-white/[0.12] text-white ring-white/20'
                      : 'bg-white/[0.05] ring-white/10 hover:bg-white/[0.1] hover:text-white'
                  }`}
                  aria-label={notifUnread > 0 ? `Notificaciones, ${notifUnread} sin leer` : 'Notificaciones'}
                  aria-expanded={notifOpen}
                >
                  <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  {notifUnread > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-amber-300 px-1 text-[10px] font-black text-green-950 shadow-sm">
                      {notifUnread}
                    </span>
                  )}
                </button>
              )}

              {user && <div className="w-px h-5 bg-white/15 mx-1" />}

              {/* Auth CTA */}
              {user ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-white/[0.08] border border-white/10 backdrop-blur-md">
                    <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-stone-50 text-[11px] font-bold">
                      {user.empresa?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-stone-200 text-xs font-semibold max-w-[110px] truncate">{user.empresa}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="px-3 py-1.5 rounded-full border border-white/15 text-stone-300 text-xs font-medium hover:bg-white/[0.08] hover:text-white transition-all"
                    title="Cerrar sesión"
                  >
                    Salir
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openAuth('login')}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-stone-50 text-xs font-semibold shadow-md shadow-emerald-950/30 transition-all hover:scale-[1.03] active:scale-[0.97]"
                  >
                    <LogIn className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Iniciar Sesión</span>
                  </button>
                  <button
                    onClick={() => openAuth('register')}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-stone-200 text-xs font-semibold backdrop-blur-md transition-all hover:scale-[1.03] active:scale-[0.97]"
                  >
                    <UserPlus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Crear cuenta</span>
                  </button>
                </div>
              )}
            </div>

            {/* MOBILE ACTIONS */}
            <div className="flex lg:hidden items-center gap-1.5 min-w-0 max-w-[170px] opacity-100">
              {user && (
                <button
                  onClick={handleNotifClick}
                  className={`relative flex h-9 w-9 items-center justify-center rounded-full text-stone-300 transition-all ${
                    notifOpen ? 'bg-white/[0.12] text-white' : 'hover:bg-white/[0.08] hover:text-white'
                  }`}
                  aria-label={notifUnread > 0 ? `Notificaciones, ${notifUnread} sin leer` : 'Notificaciones'}
                  aria-expanded={notifOpen}
                >
                  <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  {notifUnread > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-amber-300 px-1 text-[10px] font-black text-green-950">
                      {notifUnread}
                    </span>
                  )}
                </button>
              )}
              <button
                onClick={() => setDrawerOpen(true)}
                className="p-2 rounded-full text-stone-200 hover:bg-white/[0.1] transition-all"
                aria-label="Abrir menú"
              >
                <Menu className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── MOBILE DRAWER BACKDROP ── */}
      <div
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 z-40 bg-black/50 lg:hidden transition-opacity duration-300 ${drawerOpen ? 'opacity-100' : 'opacity-0'}`}
        style={{ pointerEvents: drawerOpen ? 'auto' : 'none' }}
      />

      {/* ── MOBILE DRAWER ── */}
      <div
        className={`fixed top-0 right-0 h-full w-72 z-50 bg-green-950 border-l border-white/10 lg:hidden flex flex-col transition-transform duration-300 ease-out ${drawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
        style={{ pointerEvents: drawerOpen ? 'auto' : 'none' }}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Logo className="h-8 w-8 rounded-lg" />
            <span className="text-stone-50 font-bold text-lg" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Crop<span className="text-green-300">Find</span>
            </span>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-lg text-stone-400 hover:bg-white/[0.06] transition-all"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search — solo usuarios registrados */}
        {user && (
          <div className="px-4 py-4 border-b border-white/10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar en CropFind..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/[0.05] border border-white/10 text-stone-100 placeholder-stone-500 text-sm focus:outline-none focus:border-green-400/60 transition-all"
              />
            </div>
            {deferredSearchQuery.trim() && (
              <div className="mt-2">
                <GlobalSearch
                  query={deferredSearchQuery}
                  onNavigate={() => { setSearchQuery(''); setDrawerOpen(false); }}
                  maxItems={3}
                  compact
                />
              </div>
            )}
          </div>
        )}

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => handleNavClick(to)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                isActive(to)
                  ? 'text-stone-50 bg-white/[0.07]'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-white/[0.04]'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Bottom CTA */}
        <div className="px-4 py-5 border-t border-white/10 space-y-3">
          {user ? (
            <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white/[0.05] border border-white/10">
              <div className="w-9 h-9 rounded-lg bg-green-600 flex items-center justify-center text-stone-50 text-sm font-bold">
                {user.empresa?.[0]?.toUpperCase()}
              </div>
              <span className="text-stone-200 text-sm font-semibold truncate flex-1">{user.empresa}</span>
              <button
                onClick={logout}
                className="text-stone-400 hover:text-stone-200 text-xs font-semibold transition-colors"
              >
                Salir
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => openAuth('login')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-stone-50 font-semibold text-sm transition-all active:scale-[0.98]"
              >
                <LogIn className="w-4 h-4" />
                Iniciar Sesión
              </button>
              <button
                onClick={() => openAuth('register')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-stone-300 hover:bg-white/[0.06] font-medium text-sm transition-all"
              >
                Crear cuenta empresarial
              </button>
            </>
          )}
        </div>
      </div>

      <NotificationsPanel
        open={notifOpen}
        notifications={notifications}
        onClose={handleNotifClose}
        onMarkAllRead={markAllRead}
      />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
