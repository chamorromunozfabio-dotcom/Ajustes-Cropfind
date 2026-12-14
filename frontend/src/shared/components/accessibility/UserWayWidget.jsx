import { useEffect } from 'react';

const USERWAY_SCRIPT_ID = 'userway-accessibility-widget';
const USERWAY_SCRIPT_URL = 'https://cdn.userway.org/widget.js';

export default function UserWayWidget() {
  const accountId = import.meta.env.VITE_USERWAY_ACCOUNT?.trim();

  useEffect(() => {
    if (!accountId) return;

    const existingScript = document.getElementById(USERWAY_SCRIPT_ID);
    if (existingScript?.getAttribute('data-account') === accountId) return;
    existingScript?.remove();

    const script = document.createElement('script');
    script.id = USERWAY_SCRIPT_ID;
    script.src = USERWAY_SCRIPT_URL;
    script.async = true;
    script.setAttribute('data-account', accountId);
    script.addEventListener('error', () => {
      console.error('No se pudo cargar el widget de accesibilidad de UserWay.');
    });
    document.body.appendChild(script);
  }, [accountId]);

  return null;
}
