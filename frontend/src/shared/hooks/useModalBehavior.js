import { useEffect, useRef } from 'react';

/**
 * Maneja el bloqueo de scroll del body y el cierre con la tecla Escape
 * mientras un modal o drawer está abierto.
 *
 * @param {boolean} isOpen - Indica si el modal/drawer está visible.
 * @param {(() => void) | undefined} onClose - Callback al presionar Escape.
 */
export function useModalBehavior(isOpen, onClose) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseRef.current?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);
}
