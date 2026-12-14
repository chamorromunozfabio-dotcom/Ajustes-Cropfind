// ── Helpers puros para Noticias Agroindustriales ──────────────
// Funciones sin estado ni dependencias de red: convierten filas de
// `noticias_agricolas` al contrato NoticiaAgricola y formatean fechas.
import { DEFAULT_NEWS_IMAGE, NEWS_IMAGE_FALLBACKS } from '@/modules/news/types/noticias';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const CATEGORY_FALLBACK = 'General';

// Esquemas que NUNCA deben llegar a un href/atributo: ejecutan código o abren
// vectores conocidos (javascript:, vbscript:, data:, file:, blob:, about:).
const DANGEROUS_SCHEME = /^\s*(javascript|vbscript|data|file|blob|about)\s*:/i;

/** Devuelve el primer texto no vacío de los candidatos recibidos. */
function firstText(...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

/** Genera un slug estable para noticias que llegan sin `id`. */
function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function toTimestamp(value) {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : time;
}

/** Hash estable (djb2) para elegir siempre la misma portada por noticia. */
function hashString(value) {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Lista de portadas de respaldo rotada según el título/categoría de la noticia.
 * El orden es determinista, así que una tarjeta conserva su imagen entre
 * recargas, pero noticias distintas reciben imágenes distintas.
 * @param {{ titulo?: string, title?: string, categoria?: string, category?: string, id?: string } | null | undefined} noticia
 * @returns {string[]} URLs https de respaldo, nunca vacía.
 */
export function getNoticiaImageFallbacks(noticia) {
  const list = NEWS_IMAGE_FALLBACKS.length > 0 ? NEWS_IMAGE_FALLBACKS : [DEFAULT_NEWS_IMAGE];
  const seed = [
    firstText(noticia?.titulo, noticia?.title),
    firstText(noticia?.categoria, noticia?.category),
    firstText(noticia?.id),
  ].join('|');
  const offset = hashString(seed) % list.length;
  return [...list.slice(offset), ...list.slice(0, offset)];
}

/**
 * Resuelve la portada y la lista de reemplazos que usará <SafeImage />.
 * Prioriza `imagen_url` (columna de Supabase), luego `image` (contrato
 * normalizado) y, si ninguna es válida, una imagen agrícola determinista.
 * Si la imagen principal falla, SafeImage recorre los reemplazos en orden.
 * @param {{ imagen_url?: string, image?: string, titulo?: string, title?: string, categoria?: string, category?: string, id?: string } | null | undefined} noticia
 * @returns {{ src: string, fallbackSrc: string[] }} URLs listas para pintar.
 */
export function getNoticiaImageSources(noticia) {
  const fallbacks = getNoticiaImageFallbacks(noticia);
  const primary = safeExternalUrl(noticia?.imagen_url) || safeExternalUrl(noticia?.image);
  return {
    src: primary || fallbacks[0],
    fallbackSrc: primary ? fallbacks : fallbacks.slice(1),
  };
}

/**
 * Sanea un enlace de salida que irá en un <a href>. Regla estricta de seguridad:
 * SOLO se acepta HTTPS absoluto. Cualquier otro esquema (javascript:, data:,
 * file:, blob:, about:, http: plano o rutas relativas) se descarta devolviendo
 * ''. Se valida con `new URL` además del regex para no dejarse engañar por
 * espacios, mayúsculas o esquemas disfrazados.
 * @param {string | null | undefined} value
 * @returns {string} URL https válida o '' si no lo es.
 */
export function safeExternalUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || DANGEROUS_SCHEME.test(trimmed)) return '';
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}

/** Inicio del día local para una fecha dada (elevado a módulo: se re-creaba por llamada). */
function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/**
 * Formatea una fecha en estilo relativo y en español, igualando el tono
 * editorial del feed ("Hace 2 horas", "Ayer", "Hace 3 días").
 * @param {string | Date | null | undefined} value
 * @returns {string} Cadena legible, o '' si la fecha no es válida.
 */
function formatRelativeDate(value) {
  const time = toTimestamp(value);
  if (time === null) return '';

  const date = new Date(time);
  const elapsed = Date.now() - time;
  const days = Math.round((startOfDay(new Date()) - startOfDay(date)) / DAY);

  if (days <= 0) {
    if (elapsed < MINUTE) return 'Recién publicado';
    if (elapsed < HOUR) {
      const minutes = Math.floor(elapsed / MINUTE);
      return `Hace ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
    }
    const hours = Math.floor(elapsed / HOUR);
    return hours === 1 ? 'Hace 1 hora' : `Hace ${hours} horas`;
  }
  if (days === 1) return 'Ayer';
  if (days < 7) return `Hace ${days} días`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `Hace ${weeks} ${weeks === 1 ? 'semana' : 'semanas'}`;
  }
  return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Normaliza una fila de `noticias_agricolas` al contrato NoticiaAgricola.
 * Tolera los dos esquemas de nombres habituales (snake_case de Postgres y
 * camelCase) para no acoplar el front al esquema exacto de la tabla.
 * @param {object} row Fila devuelta por Supabase.
 * @param {number} [index] Posición de la fila, usada como `id` de reserva.
 * @returns {import('@/modules/news/types/noticias').NoticiaAgricola | null} null si la fila no es una noticia.
 */
export function mapNoticiaRow(row, index = 0) {
  if (!row || typeof row !== 'object') return null;

  const title = firstText(row.titulo, row.title, row.headline, row.nombre);
  if (!title) return null;

  const publishedAtRaw = firstText(
    row.create_at,
    row.fecha_publicacion,
    row.published_at,
    row.fecha,
    row.created_at,
    row.date,
  );

  const imageCandidate = firstText(row.imagen_url, row.image_url, row.imagen, row.image, row.foto);
  const imageUrl = safeExternalUrl(imageCandidate);
  const summary = firstText(row.resumen, row.summary, row.bajada, row.extracto);
  const externalUrl = safeExternalUrl(firstText(row.fuente_url, row.url, row.link, row.enlace));

  return {
    id: String(row.id ?? row.noticia_id ?? `${slugify(title) || 'noticia'}-${index}`),
    category: firstText(row.categoria, row.category, row.seccion) || CATEGORY_FALLBACK,
    title,
    resumen: summary,
    summary,
    imagen_url: imageUrl,
    image: imageUrl,
    publishedAt: toTimestamp(publishedAtRaw) === null ? '' : publishedAtRaw,
    date: formatRelativeDate(publishedAtRaw) || publishedAtRaw,
    source: firstText(row.fuente, row.source, row.medio),
    fuente_url: externalUrl,
    url: externalUrl,
  };
}

/**
 * Ordena de más reciente a más antigua. Las noticias sin fecha válida
 * quedan al final conservando el orden que devolvió la base de datos.
 * Parsea cada fecha una sola vez (Schwartzian transform) en lugar de dos
 * `Date.parse` por comparación del sort.
 * @param {import('@/modules/news/types/noticias').NoticiaAgricola[]} noticias
 */
export function sortNoticiasByDateDesc(noticias) {
  return (Array.isArray(noticias) ? noticias : [])
    .map((noticia, index) => ({ noticia, index, time: toTimestamp(noticia?.publishedAt) }))
    .sort((a, b) => {
      if (a.time === null && b.time === null) return a.index - b.index;
      if (a.time === null) return 1;
      if (b.time === null) return -1;
      return b.time - a.time || a.index - b.index;
    })
    .map((entry) => entry.noticia);
}
/** Clave de deduplicación: url normalizada si existe; si no, título en minúsculas. */
function dedupeKey(noticia) {
  const url = safeExternalUrl(noticia?.url).toLowerCase();
  if (url) return `u:${url}`;
  const title = typeof noticia?.title === 'string' ? noticia.title : '';
  return `t:${title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim()}`;
}

// Palabras sin valor para comparar titulares (evita falsos positivos).
const TITLE_STOPWORDS = new Set([
  'del', 'las', 'los', 'una', 'uno', 'unos', 'unas', 'por', 'para', 'que', 'con',
  'sus', 'como', 'tras', 'sobre', 'entre', 'desde', 'hasta', 'este', 'esta',
  'estos', 'estas', 'otro', 'otra', 'mas', 'menos', 'segun', 'aun', 'pero',
]);

/** Conjunto de palabras significativas del titular (sin acentos ni signos). */
function titleTokens(value) {
  return new Set(
    String(value ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9%]+/g, ' ')
      .split(' ')
      .filter((word) => word.length > 2 && !TITLE_STOPWORDS.has(word)),
  );
}

/**
 * ¿Dos titulares describen la misma noticia? Similitud de Jaccard ≥ 0.6 sobre
 * palabras significativas. Es deliberadamente estricto: solo se usa para
 * descartar una versión SIN enlace cuando ya existe la misma historia CON
 * enlace, nunca para fusionar dos noticias con enlace propio.
 */
function sameStory(a, b) {
  const tokensA = titleTokens(a?.title);
  const tokensB = titleTokens(b?.title);
  if (tokensA.size < 3 || tokensB.size < 3) return false;
  let shared = 0;
  for (const token of tokensA) if (tokensB.has(token)) shared += 1;
  const union = tokensA.size + tokensB.size - shared;
  return union > 0 && shared / union >= 0.6;
}

/**
 * Elimina noticias repetidas conservando la primera aparición. Además, si llega
 * una noticia con enlace equivalente a una ya guardada sin enlace, se queda la
 * versión con enlace (la única que puede abrir la fuente original).
 */
export function dedupeNoticias(noticias) {
  const seen = new Set();
  const out = [];
  for (const noticia of noticias || []) {
    if (!noticia) continue;
    const key = dedupeKey(noticia);
    if (seen.has(key)) continue;

    const hasUrl = Boolean(safeExternalUrl(noticia?.url));
    if (hasUrl) {
      const duplicateIndex = out.findIndex(
        (prev) => !safeExternalUrl(prev?.url) && sameStory(prev, noticia),
      );
      if (duplicateIndex !== -1) {
        seen.delete(dedupeKey(out[duplicateIndex]));
        out.splice(duplicateIndex, 1);
      }
    } else if (out.some((prev) => safeExternalUrl(prev?.url) && sameStory(prev, noticia))) {
      continue;
    }

    seen.add(key);
    out.push(noticia);
  }
  return out;
}

// ── Partidor de boletines (formato real del agente n8n) ─────────────────────
// El agente guarda a veces un boletín completo en un solo registro. Su resumen
// es Markdown con esta forma:
//   **BOLETÍN INFORMATIVO | Edición del día**      ← cabecera (se ignora)
//   ---
//   **Titular de la noticia**                       ← inicio de cada noticia
//   Texto del resumen… [Leer más](https://…)
//   **Fuente:** PortalFrutícola
//   **Enlace:** https://…
// Cada titular en negrita abre una noticia; lo demás se reparte en ella.
const BOLETIN_HEADLINE = /^\*\*(?:\d+[.)]\s*)?(.+?)\*\*\s*:?\s*$/;
const BOLETIN_IGNORED = /^(bolet[íi]n|fuente|enlace|resumen|edici[óo]n)\b/i;
const BOLETIN_CALLOUT = /^\*(?!\*).*bolet[íi]n.*\*$/i;
const MD_LINK = /\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/gi;
// Variante sin flag `g`: `test()` sobre un regex global es stateful (lastIndex)
// y daría resultados alternos según la llamada anterior.
const MD_LINK_TEST = /\[[^\]]*\]\(https?:\/\/[^)\s]+\)/i;
const BARE_URL = /(https?:\/\/[^\s)]+)/i;

/** Extrae la primera URL http(s) de un texto (Markdown o URL desnuda). */
function firstUrl(text) {
  const md = [...String(text).matchAll(MD_LINK)];
  const candidate = md.length > 0 ? md[md.length - 1][1] : (String(text).match(BARE_URL)?.[1] ?? '');
  return safeExternalUrl(candidate);
}

/**
 * Parte un registro "boletín" (varias noticias en un solo resumen) en tarjetas
 * individuales. Si no es un boletín (menos de 2 noticias embebidas), devuelve
 * el registro original sin tocar. No inventa datos: reutiliza imagen, categoría
 * y fecha del registro; extrae titular, resumen, fuente y enlace de cada bloque.
 * @param {import('@/modules/news/types/noticias').NoticiaAgricola} noticia
 * @returns {import('@/modules/news/types/noticias').NoticiaAgricola[]}
 */
function splitBoletin(noticia) {
  try {
    const raw = String(noticia?.summary ?? '').trim();
    if (!raw) return [noticia];

    const items = [];
    let current = null;

    const start = (title) => {
      current = { title: title.replace(/\s+/g, ' ').trim().slice(0, 200), lines: [], url: '', source: '' };
      items.push(current);
    };

    for (const rawLine of raw.split(/\r?\n/)) {
      const line = rawLine.trim();

      // Separadores y llamadas tipo "*Boletín elaborado…*" no aportan contenido.
      if (!line || line === '---' || BOLETIN_CALLOUT.test(line)) continue;

      // Metadatos con formato "**Fuente:** …" / "**Enlace:** …". Se evalúan
      // antes que el titular porque su negrita cierra a mitad de línea.
      if (current && /^\*\*\s*fuente\s*:?\s*\*\*/i.test(line)) {
        current.source = line.replace(/^\*\*\s*fuente\s*:?\s*\*\*\s*/i, '').trim();
        continue;
      }
      if (current && /^\*\*\s*(?:enlace|url|link)\s*:?\s*\*\*/i.test(line)) {
        current.url = current.url || firstUrl(line);
        continue;
      }

      const headline = line.match(BOLETIN_HEADLINE);
      if (headline) {
        const inner = headline[1].trim();

        if (BOLETIN_IGNORED.test(inner)) {
          // Metadatos: se asocian a la noticia en curso, no abren una nueva.
          if (current) {
            if (/^fuente/i.test(inner)) current.source = inner.replace(/^fuente\s*[:-]\s*/i, '').trim();
            if (/^(enlace|url|link)/i.test(inner)) current.url = current.url || firstUrl(inner);
          }
          continue;
        }

        start(inner.replace(/[:\s]+$/, ''));
        continue;
      }

      if (!current) continue;

      // Línea de enlace suelta: **Enlace:** https://… o [Leer más](https://…)
      const lineUrl = firstUrl(line);
      if (lineUrl && (/^(?:\*\*)?(?:enlace|url|link)\b/i.test(line) || MD_LINK_TEST.test(line))) {
        current.url = current.url || lineUrl;
        const cleaned = line.replace(MD_LINK, '').replace(/\*\*\s*(?:enlace|url|link)\s*:?\s*\*\*.*$/i, '').trim();
        if (cleaned) current.lines.push(cleaned);
        continue;
      }

      // Enlace embebido en el cuerpo: se extrae y se retira del resumen visible
      // (incluye el caso "🔗 https://…" que deja la URL a la vista).
      if (lineUrl) current.url = current.url || lineUrl;
      const body = line
        .replace(MD_LINK, '')
        .replace(/https?:\/\/[^\s)]+/gi, '')
        .replace(/🔗/g, '')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
      if (body) current.lines.push(body);
    }

    // Un "Boletín…" con una sola noticia también se convierte en tarjeta
    // individual (así no queda una card con título de boletín duplicando la
    // noticia real). Un artículo normal con una sola negrita se respeta.
    const looksLikeBulletin = /^bolet[íi]n/i.test(String(noticia?.title ?? ''));
    if (items.length < 2 && !(looksLikeBulletin && items.length === 1)) return [noticia];

    return items.map((item, i) => {
      const summary = item.lines.join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 600);
      return {
        ...noticia,
        id: `${noticia.id}--${i + 1}`,
        title: item.title,
        summary,
        url: item.url || noticia.url,
        source: item.source || noticia.source,
      };
    });
  } catch {
    return [noticia];
  }
}

/**
 * Normaliza la lista completa de noticias: parte boletines, deduplica y ordena.
 * Siempre devuelve un array válido: si algo falla, cae a dedupe + orden.
 */
export function normalizeNoticias(noticias) {
  const list = Array.isArray(noticias) ? noticias.filter(Boolean) : [];
  try {
    const individuales = [];
    for (const noticia of list) {
      individuales.push(...splitBoletin(noticia));
    }
    return sortNoticiasByDateDesc(dedupeNoticias(individuales));
  } catch {
    return sortNoticiasByDateDesc(dedupeNoticias(list));
  }
}
