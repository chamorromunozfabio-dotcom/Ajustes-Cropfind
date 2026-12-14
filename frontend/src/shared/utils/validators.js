export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Conserva únicamente dígitos numéricos y recorta al máximo permitido.
 */
export function onlyDigits(value, maxLength = 20) {
  return String(value ?? '').replace(/\D/g, '').slice(0, maxLength);
}

/**
 * Elimina todos los espacios en blanco (ideal para correos electrónicos).
 */
export function stripSpaces(value, maxLength = 80) {
  return String(value ?? '').replace(/\s+/g, '').slice(0, maxLength);
}

/**
 * Valida un correo electrónico obligatorio.
 */
export function validateEmailField(value) {
  const clean = stripSpaces(value).toLowerCase();
  if (!clean) return 'Ingresa tu correo electrónico.';
  if (!EMAIL_REGEX.test(clean)) return 'Ingresa un correo válido (ej: nombre@dominio.com).';
  return '';
}

/**
 * Valida un campo de texto obligatorio con longitud mínima.
 */
export function validateRequiredText(value, { label = 'este campo', min = 1 } = {}) {
  const clean = String(value ?? '').trim();
  if (!clean) return `Escribe ${label}.`;
  if (clean.length < min) return `Mínimo ${min} caracteres.`;
  return '';
}

/**
 * Valida un campo numérico (solo dígitos) con longitud mínima y máxima.
 */
export function validateNumericLength(value, { label = 'este campo', min = 7, max = 15, required = true } = {}) {
  const digits = onlyDigits(value, max);
  if (!digits) return required ? `Ingresa ${label}.` : '';
  if (digits.length < min) return `Mínimo ${min} dígitos (tienes ${digits.length}).`;
  return '';
}
