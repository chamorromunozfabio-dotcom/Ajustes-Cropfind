const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('es-CO');

/**
 * Formatea un valor numérico en pesos colombianos (COP) sin decimales.
 * @param {number|string} value
 * @returns {string}
 */
export function formatCOP(value) {
  const num = Number(value);
  return copFormatter.format(Number.isFinite(num) ? num : 0);
}

/**
 * Formatea un número con separadores locales (`es-CO`).
 * @param {number|string} value
 * @returns {string}
 */
export function formatNumber(value) {
  const num = Number(value);
  return numberFormatter.format(Number.isFinite(num) ? num : 0);
}
