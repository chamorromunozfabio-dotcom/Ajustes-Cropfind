import { createPortal } from 'react-dom';
import { useModalBehavior } from '@/shared/hooks/useModalBehavior';
import {
  CheckCheck,
  Copy,
  ExternalLink,
  MessageCircle,
  Smartphone,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useInventory } from '@/modules/inventory/context/InventoryContext';
import { buildWhatsAppLink } from '@/shared/utils/whatsapp';

const timeFormatter = new Intl.DateTimeFormat('es-CO', {
  hour: '2-digit',
  minute: '2-digit',
});

const KIND_LABEL = {
  low: 'Alerta de stock',
  out: 'Producto agotado',
  restock: 'Reposición',
  auto_out: 'Configuración',
};

export default function WhatsAppDemoModal({ open, onClose }) {
  const { waMessages, whatsappNumber, clearWhatsappMessages } = useInventory();
  const latest = waMessages[waMessages.length - 1];

  useModalBehavior(open, onClose);

  if (!open) return null;

  const handleCopy = async () => {
    if (!latest) return;
    try {
      await navigator.clipboard.writeText(latest.text);
      toast.success('Mensaje copiado', {
        description: 'Puedes pegarlo en cualquier chat de WhatsApp.',
      });
    } catch {
      toast.error('No se pudo copiar el mensaje');
    }
  };

  return createPortal(
    <div
      className='fixed inset-0 z-[230] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm animate-fade-in sm:p-6'
      onClick={onClose}
    >
      <section
        className='flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#efeae2] shadow-2xl animate-scale-in'
        onClick={(event) => event.stopPropagation()}
        role='dialog'
        aria-modal='true'
        aria-label='Vista previa de WhatsApp'
      >
        <header className='flex items-center gap-3 bg-[#075E54] px-4 py-3.5 text-white'>
          <div className='relative flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-inner'>
            <MessageCircle className='h-5 w-5' />
            <span className='absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#075E54] bg-emerald-300' />
          </div>
          <div className='min-w-0 flex-1'>
            <h2 className='truncate text-sm font-bold'>AgroStock AI · CropFind</h2>
            <p className='flex items-center gap-1 text-[11px] text-emerald-100/80'>
              <Smartphone className='h-3 w-3' />
              Demo de notificación a {whatsappNumber || 'tu WhatsApp'}
            </p>
          </div>
          <button
            type='button'
            onClick={onClose}
            className='rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white'
            aria-label='Cerrar vista previa de WhatsApp'
          >
            <X className='h-4 w-4' />
          </button>
        </header>

        <div className='flex-1 overflow-y-auto px-3 py-4 sm:px-4'>
          <div className='mx-auto mb-4 w-fit rounded-lg bg-[#ffeecd] px-3 py-1.5 text-center text-[10px] font-medium text-amber-900 shadow-sm'>
            Los mensajes de esta vista son generados por el agente demo. El envío
            automático requiere un backend conectado a WhatsApp Cloud API.
          </div>

          {waMessages.length === 0 ? (
            <div className='mx-auto mt-10 max-w-xs rounded-2xl bg-white/80 p-6 text-center shadow-sm'>
              <MessageCircle className='mx-auto h-8 w-8 text-[#25D366]' />
              <p className='mt-3 text-sm font-bold text-stone-700'>
                Aún no hay mensajes
              </p>
              <p className='mt-1 text-xs leading-relaxed text-stone-500'>
                Cuando un producto entre en stock bajo o se agote, el agente
                generará aquí el mensaje que se enviaría por WhatsApp.
              </p>
            </div>
          ) : (
            <div className='space-y-3'>
              {waMessages.map((message) => (
                <article
                  key={message.id}
                  className='ml-auto max-w-[92%] rounded-2xl rounded-tr-md bg-white p-3 shadow-sm'
                >
                  <div className='mb-1.5 flex items-center justify-between gap-2'>
                    <span className='rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-700'>
                      {KIND_LABEL[message.kind] || 'Notificación'}
                    </span>
                    <span className='text-[9px] text-stone-400'>
                      {timeFormatter.format(new Date(message.at))}
                    </span>
                  </div>
                  <p className='whitespace-pre-line text-[12px] leading-relaxed text-stone-700'>
                    {message.text}
                  </p>
                  <div className='mt-1.5 flex items-center justify-end gap-1 text-[9px] text-stone-400'>
                    <span>demo</span>
                    <CheckCheck className='h-3 w-3 text-sky-500' />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <footer className='space-y-2.5 border-t border-black/5 bg-[#f0f2f5] px-4 py-3'>
          <div className='flex gap-2'>
            <a
              href={latest ? buildWhatsAppLink(whatsappNumber, latest.text) : 'https://wa.me/'}
              target='_blank'
              rel='noopener noreferrer'
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-white shadow-sm transition ${
                latest
                  ? 'bg-[#25D366] hover:bg-[#20b858]'
                  : 'pointer-events-none bg-stone-300'
              }`}
            >
              <ExternalLink className='h-4 w-4' />
              Abrir en WhatsApp
            </a>
            <button
              type='button'
              onClick={handleCopy}
              disabled={!latest}
              className='inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-xs font-bold text-stone-600 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40'
            >
              <Copy className='h-4 w-4' />
              Copiar
            </button>
          </div>
          <div className='flex items-center justify-between text-[10px] text-stone-400'>
            <span>WhatsApp demo · sin envío real</span>
            {waMessages.length > 0 && (
              <button
                type='button'
                onClick={clearWhatsappMessages}
                className='font-semibold text-stone-500 hover:text-rose-600'
              >
                Limpiar historial
              </button>
            )}
          </div>
        </footer>
      </section>
    </div>,
    document.body,
  );
}
