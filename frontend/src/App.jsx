import { Suspense, lazy, useEffect, useLayoutEffect, useRef } from 'react';
import { Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import Header from '@/shared/components/layout/Header';
import UserWayWidget from '@/shared/components/accessibility/UserWayWidget';
import ErrorBoundary from '@/shared/components/ui/ErrorBoundary';
import FincaDetailPage from '@/modules/market/pages/FincaDetailPage';

const HomePage = lazy(() => import('@/modules/home/pages/HomePage'));
const AuthPage = lazy(() => import('@/modules/auth/pages/AuthPage'));
const MarketplacePage = lazy(() => import('@/modules/market/pages/MarketplacePage'));
const FarmProductDetailPage = lazy(() => import('@/modules/market/pages/FarmProductDetailPage'));
const MyLocalPage = lazy(() => import('@/modules/store/pages/MyLocalPage'));
const StorePage = lazy(() => import('@/modules/store/pages/StorePage'));
const FollowingPage = lazy(() => import('@/modules/following/pages/FollowingPage'));
const NewsPage = lazy(() => import('@/modules/news/pages/NewsPage'));
const StoreManagementPage = lazy(() => import('@/modules/store/pages/StoreManagementPage'));
const InventoryPage = lazy(() => import('@/modules/inventory/pages/InventoryPage'));

// Precarga diferida ("en reposo") de las rutas: cuando el usuario cambia de
// pestaña, el módulo ya está en caché y el cambio es instantáneo en vez de
// esperar a descargar y parsear el chunk (lo que en móvil se siente como cuelgue).
const ROUTE_PREFETCH = [
  () => import('@/modules/home/pages/HomePage'),
];

function App() {
  useEffect(() => {
    let cancelled = false;
    let handle = null;
    const isIdle = typeof window !== 'undefined' && 'requestIdleCallback' in window;
    const schedule = (cb) => (isIdle ? window.requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 900));
    const cancel = (h) => {
      if (h === null) return;
      if (isIdle) window.cancelIdleCallback(h);
      else clearTimeout(h);
    };
    const run = (i = 0) => {
      if (cancelled || i >= ROUTE_PREFETCH.length) return;
      ROUTE_PREFETCH[i]().catch(() => {}).finally(() => {
        if (cancelled) return;
        handle = schedule(() => run(i + 1));
      });
    };
    handle = schedule(() => run(0));
    return () => {
      cancelled = true;
      cancel(handle);
    };
  }, []);

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<div className='min-h-screen flex items-center justify-center bg-green-950'><div className='animate-pulse text-stone-400'>Cargando...</div></div>}>
        <RouteErrorBoundary>
          <Routes>
            {/* Pantalla de acceso a página completa, sin el header del sitio */}
            <Route path='/auth' element={<AuthPage />} />

            {/* Resto del sitio, bajo el layout con header */}
            <Route element={<SiteLayout />}>
              <Route path='/' element={<HomePage />} />
              <Route path='/empresas' element={<MarketplacePage />} />
              {/* Alias del mercado renombrado a fincas; /empresas se mantiene por compatibilidad. */}
              <Route path='/fincas' element={<MarketplacePage />} />
              <Route path='/fincas/:slug' element={<MarketplacePage />} />
              <Route path='/fincas/:slug/detail' element={<FincaDetailPage />} />
              <Route path='/fincas/:slug/detail/productos/:productId' element={<FarmProductDetailPage />} />
              <Route path='/empresas/:slug' element={<StorePage />} />
              <Route path='/noticias' element={<NewsPage />} />
              <Route path='/siguiendo' element={<FollowingPage />} />
              <Route path='/mi-local' element={<MyLocalPage />} />
              <Route path='/mi-local/tienda' element={<StoreManagementPage />} />
              <Route path='/mi-local/inventario' element={<InventoryPage />} />
              <Route path='/empresa/:slug' element={<StorePage />} />
            </Route>
          </Routes>
        </RouteErrorBoundary>
      </Suspense>
      <UserWayWidget />
      <Toaster position='bottom-right' richColors closeButton />
    </>
  );
}

// Al cambiar de sección (pathname) la página arranca desde arriba. Se salta el
// primer render para no pisar la posición restaurada por el navegador al
// recargar. El scroll es instantáneo: `html` usa scroll-behavior: smooth y aquí
// no queremos ver la página anterior subir antes de cambiar.
function ScrollToTop() {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  useLayoutEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // `html` tiene scroll-behavior: smooth. Lo anulamos un instante para que el
    // cambio de sección sea instantáneo y no se vea la página anterior subiendo.
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
  }, [pathname]);

  return null;
}

// Layout del sitio: header fijo arriba y las páginas con lazy + Suspense.
function SiteLayout() {
  return (
    <div className='flex flex-col min-h-span'>
      <Header />
      <div className='flex-1'>
        <Outlet />
      </div>
    </div>
  );
}

// Barrera de errores ligada a la ruta actual: si una página falla, el aviso se
// limpia solo al navegar a otra sección.
function RouteErrorBoundary({ children }) {
  const location = useLocation();
  return <ErrorBoundary resetKey={location.pathname}>{children}</ErrorBoundary>;
}

export default App;