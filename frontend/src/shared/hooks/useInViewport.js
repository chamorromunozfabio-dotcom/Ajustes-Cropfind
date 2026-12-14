import { useEffect, useRef, useState } from 'react';

/**
 * Indica si el elemento referenciado está (o está cerca de estar) en pantalla.
 *
 * Se usa para pausar trabajo caro que solo tiene sentido mientras se ve:
 * autoplay de carruseles, relojes de cuenta regresiva, etc. Arranca en `true`
 * para no retrasar el primer render y, si no hay `IntersectionObserver`,
 * se queda siempre visible (degradación segura).
 *
 * @param {{ rootMargin?: string, threshold?: number }} [options]
 * @returns {[React.RefObject<HTMLElement>, boolean]}
 */
export function useInViewport({ rootMargin = '250px', threshold = 0 } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, threshold]);

  return [ref, inView];
}
