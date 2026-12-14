import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/modules/auth/context/AuthContext';
import { apiRequest, USE_API } from '@/shared/services/apiClient';

const FollowContext = createContext();

const SEED_NOTIFICATIONS = [
  {
    id: 1,
    icon: '🎉',
    title: '¡Bienvenido a CropFind!',
    message: 'Completa tus datos y abre tu local digital para empezar a recibir pedidos.',
    time: 'Hace 1 día',
    read: true,
  },
  {
    id: 2,
    icon: '📦',
    title: 'Nuevos productos en el Marketplace',
    message: 'AgroVerde SAS publicó 3 productos nuevos de la cosecha de cacao.',
    time: 'Hace 3 horas',
    read: false,
  },
  {
    id: 3,
    icon: '🤝',
    title: 'Nueva oportunidad comercial',
    message: 'FrutiAndes Ltda. busca proveedor de cacao con certificación internacional.',
    time: 'Hace 5 horas',
    read: false,
  },
];

function loadFollowedSlugs(key) {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed.filter((s) => typeof s === 'string').slice(0, 500)
      : [];
  } catch {
    return [];
  }
}

export function FollowProvider({ children }) {
  const { user } = useAuth();
  const sessionId = user?.id ?? null;
  // Los follows son POR USUARIO: cada cuenta tiene su propia lista en
  // localStorage y, sin sesión activa, la lista es vacía (antes vivían en una
  // clave global compartida entre todas las cuentas e incluso invitados).
  const followsKey = user ? `cropfind_followed_${user.id}` : null;

  const [followedSlugs, setFollowedSlugs] = useState(() =>
    followsKey ? loadFollowedSlugs(followsKey) : []
  );

  // Cambio de sesión (login, logout o cambio de cuenta): se recarga la lista
  // del usuario activo. En el primer login se migra la lista global antigua
  // ("cropfind_followed") a la clave propia del usuario y se elimina.
  useEffect(() => {
    if (!followsKey) {
      setFollowedSlugs([]);
      return undefined;
    }

    if (USE_API) {
      let cancelled = false;
      apiRequest('/follows')
        .then((res) => {
          if (!cancelled && Array.isArray(res?.slugs)) {
            setFollowedSlugs(res.slugs);
          }
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }

    if (!localStorage.getItem(followsKey)) {
      const migrated = loadFollowedSlugs('cropfind_followed');
      if (migrated.length > 0) {
        try {
          localStorage.setItem(followsKey, JSON.stringify(migrated));
          localStorage.removeItem('cropfind_followed');
        } catch { /* quota */ }
        setFollowedSlugs(migrated);
        return undefined;
      }
    }
    setFollowedSlugs(loadFollowedSlugs(followsKey));
    return undefined;
  }, [followsKey]);

  useEffect(() => {
    if (!followsKey || USE_API) return;
    try {
      localStorage.setItem(followsKey, JSON.stringify(followedSlugs));
    } catch { /* quota */ }
  }, [followedSlugs, followsKey]);

  // El feed de notificaciones pertenece a la sesión activa: se siembra al
  // entrar y se vacía al salir, para que un invitado (o la siguiente cuenta)
  // nunca herede el feed del usuario anterior.
  const [notifications, setNotifications] = useState(() =>
    sessionId != null ? (USE_API ? [] : SEED_NOTIFICATIONS) : []
  );

  useEffect(() => {
    if (sessionId == null) {
      setNotifications([]);
      return undefined;
    }
    if (USE_API) {
      let cancelled = false;
      apiRequest('/notifications')
        .then((res) => {
          if (cancelled || !Array.isArray(res?.items)) return;
          setNotifications(
            res.items.map((n) => ({
              id: n.id,
              icon: '🔔',
              title: n.title,
              message: n.message,
              time: n.createdAt ? new Date(n.createdAt).toLocaleDateString('es-CO') : 'Reciente',
              read: Boolean(n.read),
            })),
          );
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }
    setNotifications(SEED_NOTIFICATIONS);
    return undefined;
  }, [sessionId]);

  const toggleFollow = useCallback((companyName, slug) => {
    if (!followsKey) return; // Requiere sesión activa (la UI ya lo pide).

    const isUnfollowing = followedSlugs.includes(slug);

    setNotifications(prevNotifs => [{
      id: Date.now() + Math.random(), // Evitar IDs duplicados en renders rápidos
      icon: isUnfollowing ? '💔' : '❤️',
      title: isUnfollowing ? 'Dejaste de seguir' : 'Nueva empresa seguida',
      message: isUnfollowing
        ? `Ya no sigues a ${companyName}. Te avisaremos si algo cambia.`
        : `Ahora sigues a ${companyName}. Verás sus novedades aquí.`,
      time: 'Justo ahora',
      read: false,
    }, ...prevNotifs]);

    setFollowedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );

    if (USE_API) {
      apiRequest(`/follows/${encodeURIComponent(slug)}`, {
        method: isUnfollowing ? 'DELETE' : 'POST',
      }).catch(() => {});
    }
  }, [followedSlugs, followsKey]);

  const markAllRead = useCallback(() => {
    setNotifications((n) => n.map((x) => ({ ...x, read: true })));
    if (USE_API && sessionId != null) {
      apiRequest('/notifications/read-all', { method: 'PATCH' }).catch(() => {});
    }
  }, [sessionId]);

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => [{
      id: Date.now() + Math.random(),
      icon: notif.icon || '🔔',
      title: notif.title || 'Notificación',
      message: notif.message || '',
      time: notif.time || 'Justo ahora',
      read: false,
    }, ...prev]);
  }, []);

  const unreadCount = useMemo(
    () => notifications.reduce((acc, n) => (n.read ? acc : acc + 1), 0),
    [notifications],
  );

  const isFollowing = useCallback((slug) => followedSlugs.includes(slug), [followedSlugs]);

  const value = useMemo(
    () => ({ followedSlugs, toggleFollow, isFollowing, notifications, markAllRead, addNotification, unreadCount }),
    [followedSlugs, toggleFollow, isFollowing, notifications, markAllRead, addNotification, unreadCount],
  );

  return <FollowContext.Provider value={value}>{children}</FollowContext.Provider>;
}

export function useFollow() {
  return useContext(FollowContext);
}
