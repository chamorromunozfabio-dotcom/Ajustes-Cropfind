import { ImageOff } from 'lucide-react';
import { useState } from 'react';

const isImageSource = (value) =>
  typeof value === 'string' &&
  (value.startsWith('data:image') || value.startsWith('http://') || value.startsWith('https://'));

const toImageSources = (value) => (Array.isArray(value) ? value : [value]).filter(isImageSource);

/**
 * Renderiza una imagen tolerante a fallos.
 * Cascada: `src` → `fallbackSrc` (una o varias imágenes) → marcador visual.
 * @param {object} props
 * @param {string} props.src                       Imagen principal.
 * @param {string} [props.alt]
 * @param {string} [props.fallback]                Texto del marcador cuando no hay ninguna imagen usable.
 * @param {string | string[]} [props.fallbackSrc]  Imagen(es) a intentar cuando `src` falla al cargar.
 * @param {(error: unknown) => void} [props.onError] Callback externo de error.
 */
export default function SafeImage({
  src,
  alt = '',
  className = '',
  fallback = 'Imagen no disponible',
  fallbackClassName = '',
  fallbackSrc,
  onError,
  ...props
}) {
  // Cada error avanza al siguiente candidato; al agotarlos se pinta el marcador.
  const [stage, setStage] = useState(0);
  const [lastSrc, setLastSrc] = useState(src);

  // Si la lista se recarga con otra URL, se reintenta desde el principio
  // en lugar de conservar un fallo ya detectado.
  if (lastSrc !== src) {
    setLastSrc(src);
    setStage(0);
  }

  const sources = [...new Set([...(isImageSource(src) ? [src] : []), ...toImageSources(fallbackSrc)])];
  const currentSrc = sources[stage] ?? null;

  const handleError = (event) => {
    onError?.(event);
    setStage((prev) => prev + 1);
  };

  if (!currentSrc) {
    return (
      <div className={`flex h-full w-full items-center justify-center gap-2 bg-stone-100 text-stone-400 ${fallbackClassName}`} aria-label={alt || 'Imagen no disponible'}>
        <ImageOff className="h-4 w-4 shrink-0" />
        <span className="truncate text-[10px] font-semibold">{fallback}</span>
      </div>
    );
  }

  return <img {...props} src={currentSrc} alt={alt} className={className} onError={handleError} />;
}
