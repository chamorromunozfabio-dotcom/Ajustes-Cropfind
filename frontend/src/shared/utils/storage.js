// Limpieza de claves obsoletas con el prefijo anterior ("agrosync_") que quedaron
// en el localStorage de navegadores de la etapa demo. Se ejecuta una sola vez al
// arrancar, antes de montar los providers, para no arrastrar datos viejos.
//
// Nota de seguridad: en producción real los datos sensibles NO deben vivir en
// localStorage; este módulo solo purga residuos con el nombre anterior.
const LEGACY_PREFIX = 'agrosync_';

export function purgeLegacyStorage() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith(LEGACY_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => localStorage.removeItem(key));
  } catch {
    // localStorage puede estar deshabilitado (modo privado estricto); ignorar.
  }
}

export function readStorageJson(key, fallback = null) {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorageJson(key, value) {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
