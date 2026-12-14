import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest, USE_API } from '@/shared/services/apiClient';

const AuthContext = createContext(null);

export const testUsers = [
  {
    id: 1,
    empresa: 'AgroVerde SAS',
    email: 'agroverde@test.com',
    password: 'demo123',
    sector: 'Cacao',
    location: 'Valle del Cauca',
    verified: true,
    slug: 'agroverde-sas',
  },
  {
    id: 2,
    empresa: 'FrutiAndes Ltda.',
    email: 'frutiandes@test.com',
    password: '1234',
    sector: 'Frutas',
    location: 'Antioquia',
    verified: true,
    slug: 'frutiandes',
  },
  {
    id: 3,
    empresa: 'CafeSur Colombia',
    email: 'cafesur@test.com',
    password: '1234',
    sector: 'Café',
    location: 'Huila',
    verified: true,
    slug: 'cafesur-colombia',
  },
  {
    id: 4,
    empresa: 'AgroPack Solutions',
    email: 'agropack@test.com',
    password: '1234',
    sector: 'Insumos',
    location: 'Bogotá D.C.',
    verified: true,
    slug: 'agropack-solutions',
  },
  {
    id: 6,
    empresa: 'BioHerbal del Campo',
    email: 'bioherbal@test.com',
    password: '1234',
    sector: 'Insumos',
    location: 'Nariño',
    verified: false,
    slug: 'bioherbal-del-campo',
  },
  {
    id: 11,
    empresa: 'Trópico Cacao SAS',
    email: 'tropico@test.com',
    password: '1234',
    sector: 'Cacao',
    location: 'Santander',
    verified: true,
    slug: 'tropico-cacao-sas',
  },
  {
    id: 12,
    empresa: 'Carlos Ramírez',
    email: 'carlos@test.com',
    password: '1234',
    sector: 'Hortalizas',
    location: 'Cundinamarca',
    verified: false,
    tipo: 'persona',
    newCompany: false,
    slug: 'carlos-ramirez',
  },
];

function serializeUser(user) {
  const safe = { ...user };
  delete safe.password;
  return safe;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clamp(text, max) {
  return String(text ?? '').trim().replace(/\s+/g, ' ').slice(0, max);
}

// Lista blanca: recupera del localStorage SOLO campos conocidos y con tipos
// controlados. Impide que un localStorage manipulado inyecte datos raros o
// campos extra (password, __proto__, etc.) dentro del estado de la app.
//
// ─── REGLA DE NEGOCIO (PARA EL DESPLIEGUE EN ENTORNO REAL) ───────────────────
// Estado de verificación de una empresa (campo `verified`):
//   1) Registro        → verified = false (nueva, aún sin validar y sin documentos).
//   2) Verificación    → cuando la empresa ENVÍA sus documentos al equipo de
//                        CropFind ("Documentación legal"), pasa a estado PENDIENTE
//                        (en revisión). PERMISOS en este estado:
//                          ✔ Puede COMPRAR por el Marketplace.
//                          ✘ NO puede vender (publicar/administrar productos a la venta).
//                          ✘ NO puede entrar a las Oportunidades; SÍ puede OBSERVAR
//                            el tablón, pero al hacer clic en "más información" se
//                            muestra el aviso "Tu empresa está en validación".
//   3) Verificada       → verified = true (autorizada por CropFind). Acceso completo:
//                          comprar, vender y contactar oportunidades.
// NOTA: hoy los usuarios demo fijan `verified` a mano (testUsers). En producción
// definitivo lo asigna el equipo de CropFind al aprobar la documentación.
// ─────────────────────────────────────────────────────────────────────────────
function sanitizePersistedUser(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const id = Number(raw.id);
  const tipo = raw.tipo === 'persona' ? 'persona' : 'empresa';
  const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase().slice(0, 80) : '';
  if (!EMAIL_PATTERN.test(email)) return null;
  return {
    id: Number.isFinite(id) ? Math.floor(id) : Date.now(),
    tipo,
    empresa: typeof raw.empresa === 'string' ? raw.empresa.trim().slice(0, 60) : '',
    email,
    sector: typeof raw.sector === 'string' ? raw.sector.trim().slice(0, 40) : '',
    location: typeof raw.location === 'string' ? raw.location.trim().slice(0, 40) : '',
    nit: clamp(raw.nit, 20),
    phone: clamp(raw.phone, 30),
    employees: clamp(raw.employees, 20),
    capacity: clamp(raw.capacity, 40),
    description: clamp(raw.description, 240),
    verified: raw.verified === true,
    newCompany: raw.newCompany === true,
    slug: typeof raw.slug === 'string' ? raw.slug.trim().slice(0, 80) : '',
  };
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try {
      return sanitizePersistedUser(JSON.parse(localStorage.getItem('cropfind_user')));
    } catch {
      return null;
    }
  });
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  // Persistencia única de la sesión en un solo efecto (evita duplicar
  // localStorage.setItem en login/register/updateUser y side-effects en updaters).
  useEffect(() => {
    if (!user) return;
    try { localStorage.setItem('cropfind_user', JSON.stringify(user)); } catch { /* quota */ }
  }, [user]);

  useEffect(() => {
    if (!USE_API) return undefined;
    let cancelled = false;
    apiRequest('/auth/me')
      .then((res) => {
        if (cancelled) return;
        const safe = sanitizePersistedUser(res?.user);
        if (safe) setUser(safe);
      })
      .catch(() => {
        if (!cancelled) {
          setUser(null);
          localStorage.removeItem('cropfind_user');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    if (USE_API) {
      try {
        const res = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        const safe = sanitizePersistedUser(res?.user);
        setUser(safe);
        return { ok: true, user: safe };
      } catch (err) {
        return { ok: false, error: err?.message || 'Error al iniciar sesión.' };
      }
    }

    const found = testUsers.find(
      (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password
    );
    if (!found) {
      return { ok: false, error: 'Credenciales incorrectas. Revisa el email y la contraseña.' };
    }
    const safe = serializeUser(found);
    setUser(safe);
    return { ok: true, user: safe };
  }, []);

  const register = useCallback(async (data) => {
    const isPersona = data.tipo === 'persona';
    const displayName = clamp(isPersona ? data.nombreCompleto : data.empresa, 60);
    const email = String(data.email ?? '').trim().toLowerCase().slice(0, 80);
    if (!displayName) {
      return { ok: false, error: isPersona ? 'Ingresa tu nombre completo.' : 'Ingresa el nombre de la empresa.' };
    }
    if (!EMAIL_PATTERN.test(email)) {
      return { ok: false, error: 'El email no es válido. Revisa que tenga formato nombre@dominio.co' };
    }

    if (USE_API) {
      try {
        const res = await apiRequest('/auth/register', {
          method: 'POST',
          body: {
            tipo: isPersona ? 'persona' : 'empresa',
            empresa: displayName,
            ...(isPersona ? {} : { nit: clamp(data.nit, 20) }),
            sector: clamp(data.sector, 40),
            location: clamp(data.location, 60),
            email,
            phone: clamp(data.phone, 20),
            ...(data.employees ? { employees: clamp(data.employees, 20) } : {}),
            ...(data.description ? { description: clamp(data.description, 250) } : {}),
            password: data.password,
          },
        });
        const safe = sanitizePersistedUser(res?.user);
        setUser(safe);
        return { ok: true, user: safe };
      } catch (err) {
        return { ok: false, error: err?.message || 'No se pudo completar el registro.' };
      }
    }

    const newUser = sanitizePersistedUser({
      id: Date.now(),
      tipo: isPersona ? 'persona' : 'empresa',
      empresa: displayName,
      email,
      sector: clamp(data.sector, 40),
      location: clamp(data.location, 40),
      nit: data.nit,
      phone: data.phone,
      employees: data.employees,
      description: data.description,
      verified: false,
      newCompany: true,
      slug: displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 80),
    });
    setUser(newUser);
    return { ok: true, user: newUser };
  }, []);

  const logout = useCallback(async () => {
    if (USE_API) {
      try {
        await apiRequest('/auth/logout', { method: 'POST', skipRefresh: true });
      } catch {
        // Ignorar errores de red al cerrar sesión local
      }
    }
    setUser(null);
    localStorage.removeItem('cropfind_user');
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      return sanitizePersistedUser({ ...prev, ...patch }) ?? prev;
    });
    if (USE_API && patch && typeof patch === 'object') {
      const allowed = {};
      for (const key of ['empresa', 'sector', 'location', 'nit', 'phone', 'employees', 'capacity', 'description']) {
        if (patch[key] !== undefined) allowed[key] = patch[key];
      }
      if (Object.keys(allowed).length > 0) {
        apiRequest('/users/me', { method: 'PATCH', body: allowed }).catch(() => {});
      }
    }
  }, []);

  // El acceso (login/registro) ahora vive en una pantalla completa en /auth.
  // `openAuth` mantiene la firma que ya usan los componentes, pero en vez de
  // abrir el modal navega a esa ruta llevando el modo en la query.
  const openAuth = useCallback((mode = 'login') => {
    setAuthMode(mode);
    navigate(`/auth?mode=${mode === 'register' ? 'register' : 'login'}`);
  }, [navigate]);

  const closeAuth = useCallback(() => setShowAuth(false), []);

  const value = useMemo(
    () => ({
      user,
      showAuth,
      authMode,
      setAuthMode,
      openAuth,
      closeAuth,
      login,
      register,
      logout,
      updateUser,
    }),
    [user, showAuth, authMode, openAuth, closeAuth, login, register, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}