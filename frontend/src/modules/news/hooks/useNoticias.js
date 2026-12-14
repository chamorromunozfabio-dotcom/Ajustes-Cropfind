// ── Hook de carga de noticias ──────────────
// Encapsula los estados loading / error / data del feed y expone `reload`
// para el botón "Reintentar" del estado degradado.
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchNoticiasAgricolas } from '@/modules/news/services/noticiasService';

const INITIAL_STATE = { noticias: [], loading: true, error: null, isDemo: false };

export function useNoticias(limit) {
  const [state, setState] = useState(INITIAL_STATE);
  const requestId = useRef(0);

  // `requestId` descarta respuestas obsoletas: solo la última petición aplica su resultado.
  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;

    try {
      const { noticias, isDemo, error } = await fetchNoticiasAgricolas(limit);
      if (requestId.current !== currentRequest) return;
      setState({ noticias, isDemo, error, loading: false });
    } catch (err) {
      if (requestId.current !== currentRequest) return;
      setState({ noticias: [], isDemo: false, error: err?.message || 'No fue posible cargar las noticias.', loading: false });
    }
  }, [limit]);

  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    return load();
  }, [load]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload };
}
