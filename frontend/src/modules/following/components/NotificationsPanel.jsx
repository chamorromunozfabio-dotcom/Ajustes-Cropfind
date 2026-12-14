import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Bell, CheckCheck, X } from 'lucide-react';

export default function NotificationsPanel({ open, notifications, onClose, onMarkAllRead }) {
  useEffect(() => {
    if (!open) return;

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);

    // En móvil el panel es una hoja a pantalla completa: bloquea el scroll de fondo.
    const lockScroll = !window.matchMedia('(min-width: 1024px)').matches;
    const previousOverflow = document.body.style.overflow;
    if (lockScroll) document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKey);
      if (lockScroll) document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const unread = notifications.filter((n) => !n.read).length;

  return createPortal(
    <>
      {/* Backdrop: cierra al tocar cualquier pantalla */}
      <div className="fixed inset-0 z-[45] bg-green-950/25" onClick={onClose} aria-hidden="true" />

      <div
        className="fixed z-[46] inset-x-3 bottom-0 sm:mx-auto sm:max-w-md flex flex-col max-h-[80vh] overflow-hidden rounded-t-3xl border border-white/10 bg-green-950/95 shadow-2xl shadow-green-950/40 animate-fade-in-up
                   lg:inset-x-auto lg:right-4 lg:top-[calc(var(--header-h)_+_0.5rem)] lg:bottom-auto lg:w-96 lg:max-h-[70vh] lg:rounded-3xl lg:animate-scale-in lg:origin-top-right"
        role="dialog"
        aria-label="Notificaciones"
      >
        {/* Encabezado */}
        <div className="relative flex flex-shrink-0 items-center gap-3 border-b border-white/10 px-5 py-4">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-lime-400/[0.08] to-transparent" />
          <div className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-lime-400/15 text-lime-300 ring-1 ring-inset ring-lime-300/25">
            <Bell className="h-4 w-4" strokeWidth={2} />
          </div>
          <div className="relative min-w-0 flex-1">
            <h3 className="font-display text-sm font-bold text-white">Notificaciones</h3>
            <p className="text-[10px] text-stone-400">
              {unread > 0 ? `${unread} sin leer` : 'Todo al día'}
            </p>
          </div>
          {unread > 0 && (
            <button
              onClick={onMarkAllRead}
              className="relative inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[10px] font-semibold text-stone-200 transition-colors hover:bg-white/[0.12] hover:text-white"
              aria-label="Marcar todas como leídas"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Leídas
            </button>
          )}
          <button
            onClick={onClose}
            className="relative rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-white/[0.08] hover:text-white"
            aria-label="Cerrar notificaciones"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Lista */}
        <div className="flex-1 overflow-y-auto p-3">
          {notifications.length > 0 ? (
            <div className="flex flex-col gap-2">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`flex items-start gap-3 rounded-2xl border p-3 transition-colors ${
                    notif.read
                      ? 'border-white/[0.06] bg-white/[0.02] opacity-70'
                      : 'border-lime-300/20 bg-lime-400/[0.07]'
                  }`}
                >
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-base">
                    {notif.icon || '🔔'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[13px] font-semibold leading-snug text-stone-100">
                      <span className="truncate">{notif.title}</span>
                      {!notif.read && <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-lime-300" />}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-stone-400">{notif.message}</p>
                    <span className="mt-1 inline-block text-[10px] text-stone-500">{notif.time}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-2xl">🔕</span>
              <p className="text-sm font-semibold text-stone-200">No tienes notificaciones</p>
              <p className="mt-1 text-xs text-stone-500">Sigue empresas para no perderte sus novedades.</p>
            </div>
          )}
        </div>

        {/* Pie */}
        <div className="flex-shrink-0 border-t border-white/10 px-5 py-2.5 text-center text-[10px] text-stone-500">
          CropFind te mantiene al día con la agroindustria colombiana 🌱
        </div>
      </div>
    </>,
    document.body
  );
}
