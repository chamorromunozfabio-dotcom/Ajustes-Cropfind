// ── Contratos de la sección de Noticias Agroindustriales ──────────────
// Origen de datos: tabla `noticias_agricolas` en Supabase (PostgREST).
// El tipo vive aquí como typedef JSDoc para que el editor yoxlint-resueltos
// lo autocompleten sin necesidad de migrar el proyecto a TypeScript.

/**
 * @typedef {Object} NoticiaAgricola
 * @property {string} id              Identificador único de la noticia (clave de React y parámetro ?news=).
 * @property {string} category        Categoría visible en los filtros ("Mercados", "Innovación"...).
 * @property {string} title           Titular de la noticia.
 * @property {string} summary         Bajada o resumen corto.
 * @property {string} [resumen]       Alias crudo de Supabase para `summary`.
 * @property {string} [imagen_url]    URL original de la portada en Supabase ('' si falta o no es válida).
 * @property {string} image           URL de la portada normalizada ('' si la fila no trae una válida).
 * @property {string} publishedAt     Fecha de publicación en ISO 8601 ('' si la fila no la trae).
 * @property {string} date            Fecha ya formateada para pantalla ("Hace 2 horas", "Ayer"...).
 * @property {string} source          Medio o fuente de la noticia.
 * @property {string} url             Enlace externo al artículo original ('' si no existe).
 * @property {string} [fuente_url]    Alias crudo de Supabase para `url`.
 */

/** Tabla física en Supabase que alimenta el feed. */
export const NOTICIAS_TABLE = 'noticias_agricolas';

/** Categoría virtual que representa "sin filtro de categoría". */
export const DEFAULT_CATEGORY = 'Todas';

/**
 * Imágenes agrícolas de respaldo. Se elige una de forma determinista según el
 * título/categoría de la noticia para que las tarjetas sin `imagen_url` no
 * compartan todas la misma portada. Son URLs directas del CDN de Unsplash:
 * `source.unsplash.com` fue retirado y ya no devuelve imágenes.
 */
export const NEWS_IMAGE_FALLBACKS = [
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800',
  'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1575377427642-087cf684f29d?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1524350876685-274059332603?auto=format&fit=crop&q=80&w=800',
];

/**
 * Imagen de respaldo histórica para las noticias sin portada válida o cuya URL
 * remota falla. Se mantiene como primera opción de la lista.
 */
export const DEFAULT_NEWS_IMAGE = NEWS_IMAGE_FALLBACKS[0];
