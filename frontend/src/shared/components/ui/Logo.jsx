import { useId } from 'react';

/**
 * Isotipo de CropFind: brote (agro) sobre un nodo dorado (descubrimiento),
 * sobre un recuadro con degradado verde. Es el reemplazo del logo anterior en
 * toda la plataforma y de forma independiente puede usarse como favicon.
 */
export default function Logo({ className = 'h-9 w-9', title = 'CropFind' }) {
  const gradientId = `cf-logo-${useId().replace(/:/g, '')}`;

  return (
    <svg viewBox='0 0 48 48' role='img' aria-label={title} className={className}>
      <defs>
        <linearGradient id={gradientId} x1='6' y1='4' x2='42' y2='44' gradientUnits='userSpaceOnUse'>
          <stop stopColor='#34d399' />
          <stop offset='0.55' stopColor='#10b981' />
          <stop offset='1' stopColor='#047857' />
        </linearGradient>
      </defs>
      <rect x='1' y='1' width='46' height='46' rx='13' fill={`url(#${gradientId})`} />
      <rect x='1.5' y='1.5' width='45' height='45' rx='12.5' fill='none' stroke='rgba(255,255,255,0.28)' />
      <path d='M24 38V22.5' stroke='#ecfdf5' strokeWidth='2.8' strokeLinecap='round' />
      <path d='M24 25.6c0-5.3 3.6-8.9 8.9-8.9 0 5.3-3.6 8.9-8.9 8.9Z' fill='#d1fae5' />
      <path d='M24 29.6c0-4.4-3-7.5-7.5-7.5 0 4.4 3 7.5 7.5 7.5Z' fill='#a7f3d0' />
      <circle cx='24' cy='13.6' r='3.6' fill='#fcd34d' />
    </svg>
  );
}
