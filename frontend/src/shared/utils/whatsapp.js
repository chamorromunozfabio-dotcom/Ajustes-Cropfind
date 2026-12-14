/**
 * Utilidades compartidas para generar enlaces seguros de WhatsApp (wa.me).
 */

export function sanitizeWhatsappNumber(value) {
  let digits = String(value ?? '').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length === 10) digits = `57${digits}`;
  return digits.slice(0, 15);
}

export function buildWhatsAppLink(number, text) {
  const digits = sanitizeWhatsappNumber(number);
  const encoded = encodeURIComponent(String(text ?? ''));
  return digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}
