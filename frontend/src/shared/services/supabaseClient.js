// ── Cliente de Supabase (única instancia de la app) ──────────────
// La instancia se crea de forma diferida: si el proyecto todavía no tiene
// VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY en su .env, `supabase` queda en
// null en lugar de lanzar un error y tumbar el renderizado de la aplicación.
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Indica si las variables de entorno de Supabase están disponibles. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/** Cliente compartido. `null` cuando la app corre sin configurar Supabase. */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;
