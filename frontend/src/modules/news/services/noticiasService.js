// ── Servicio de Noticias Agroindustriales ──────────────
// Única capa que habla con la tabla `noticias_agricolas` de Supabase.
// Devuelve siempre el mismo contrato para que la UI no dependa de la red:
//   { noticias: NoticiaAgricola[], isDemo: boolean, error: string | null }
import { supabase, isSupabaseConfigured } from '@/shared/services/supabaseClient';
import { NOTICIAS_TABLE } from '@/modules/news/types/noticias';
import { mapNoticiaRow, normalizeNoticias } from '@/modules/news/utils/noticias';
import { agroNews } from '@/modules/news/data/agroNews';

const DEFAULT_LIMIT = 24;
const OFFLINE_MESSAGE = 'No se pudo conectar con la base de datos de noticias.';
const NETWORK_ERROR = /fetch failed|failed to fetch|networkerror|network request failed|load failed/i;

// `agroNews` es estático: se transforma y normaliza UNA vez a nivel de módulo
// (parte boletines, deduplica y ordena) en lugar de rehacerlo en cada llamada.
const DEMO_NOTICIAS = normalizeNoticias(agroNews.map(mapNoticiaRow));

/** Traduce fallos de red a un mensaje legible, y deja intactos los errores de PostgREST. */
function toFriendlyMessage(message) {
  if (typeof message !== 'string' || !message.trim()) return OFFLINE_MESSAGE;
  return NETWORK_ERROR.test(message) ? OFFLINE_MESSAGE : message;
}

/**
 * Carga las noticias agroindustriales.
 * @param {number} [limit] Máximo de filas a traer de la tabla.
 * @returns {Promise<{ noticias: import('@/modules/news/types/noticias').NoticiaAgricola[], isDemo: boolean, error: string | null }>}
 */
export async function fetchNoticiasAgricolas(limit = DEFAULT_LIMIT) {
  // Sin variables de entorno no hay backend: servimos el dataset local para
  // que la sección siga siendo navegable (queda marcado como modo demo).
  if (!isSupabaseConfigured) {
    return { noticias: DEMO_NOTICIAS, isDemo: true, error: null };
  }

  try {
    const { data, error } = await supabase
      .from(NOTICIAS_TABLE)
      .select('id, titulo, resumen, categoria, fuente_url, create_at, imagen_url')
      .limit(limit);

    if (error) {
      return { noticias: [], isDemo: false, error: toFriendlyMessage(error.message) };
    }

    const noticias = (data ?? [])
      .map((row, index) => mapNoticiaRow(row, index))
      .filter(Boolean);

    return { noticias: normalizeNoticias(noticias), isDemo: false, error: null };
  } catch (err) {
    return { noticias: [], isDemo: false, error: toFriendlyMessage(err?.message) };
  }
}
