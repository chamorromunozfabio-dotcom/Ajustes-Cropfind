// ── Hook de timeout con limpieza ──────────────
// Envuelve setTimeout y cancela el temporizador pendiente al desmontar el
// componente, para no actualizar estado de componentes que ya no existen.
import { useCallback, useEffect, useRef } from 'react';

export function useTimeout() {
  const idRef = useRef(null);

  useEffect(() => () => clearTimeout(idRef.current), []);

  // Identidad estable: no rompe dep arrays ni memoización de hijos.
  return useCallback((fn, ms) => {
    clearTimeout(idRef.current);
    idRef.current = setTimeout(fn, ms);
  }, []);
}
