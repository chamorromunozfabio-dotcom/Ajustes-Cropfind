import { createPortal } from 'react-dom';
import { useModalBehavior } from '@/shared/hooks/useModalBehavior';
import {
  ArrowRight,
  ClipboardCheck,
  Handshake,
  Sprout,
  Store,
  Truck,
  UserPlus,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const steps = [
  {
    icon: UserPlus,
    title: 'Crea tu cuenta',
    text: 'Registra tu empresa, asociación o perfil de productor en pocos minutos.',
  },
  {
    icon: Store,
    title: 'Explora el mercado',
    text: 'Descubre lotes, productos y precios actualizados de todo el país.',
  },
  {
    icon: Handshake,
    title: 'Conecta y negocia',
    text: 'Contacta directamente a proveedores verificados, sin intermediarios.',
  },
  {
    icon: ClipboardCheck,
    title: 'Cierra el acuerdo',
    text: 'Define condiciones, volúmenes y precios en un espacio seguro.',
  },
  {
    icon: Truck,
    title: 'Coordina la logística',
    text: 'Gestiona transporte, trazabilidad y despachos de tus lotes.',
  },
  {
    icon: Sprout,
    title: 'Haz crecer tu negocio',
    text: 'Gana reputación, repite negocios y accede a nuevas oportunidades.',
  },
];

export default function HowItWorksModal({ open, onClose }) {
  const navigate = useNavigate();

  useModalBehavior(open, onClose);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Cómo funciona CropFind"
    >
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-stone-950/70"
      />

      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-agro-200/70 bg-gradient-to-b from-stone-50 to-agro-50 shadow-2xl shadow-black/40">
        {/* Encabezado del banner */}
        <div className="flex items-start justify-between gap-4 border-b border-agro-200/60 bg-white/70 px-6 py-5 sm:px-8">
          <div>
            <span className="inline-flex items-center rounded-full border border-agro-200 bg-agro-100/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-green-800">
              Cómo funciona
            </span>
            <h2
              className="mt-2 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Así funciona CropFind
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Del registro al despacho: todo el ciclo comercial del agro en {steps.length} pasos.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="shrink-0 rounded-full border border-agro-200 bg-white/80 p-2 text-stone-600 transition hover:bg-agro-100 hover:text-green-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Línea de tiempo */}
        <div className="overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
          <ol className="relative ml-4 space-y-6 border-l-2 border-dashed border-agro-300/70">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative pl-8">
                <span className="absolute -left-[1.4rem] flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-green-600 to-emerald-700 text-white shadow-md shadow-green-900/20 ring-4 ring-stone-50">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="rounded-2xl border border-agro-200/70 bg-white/80 p-4 shadow-sm">
                  <span className="text-xs font-bold uppercase tracking-wider text-green-700">
                    Paso {i + 1}
                  </span>
                  <h3
                    className="mt-0.5 text-base font-bold text-green-950"
                    style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                  >
                    {title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">{text}</p>
                </div>
              </li>
            ))}
          </ol>

          {/* Acciones */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/empresas');
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-400 px-6 py-3 text-sm font-bold text-green-950 shadow-lg shadow-amber-500/20 transition-all hover:from-yellow-300 hover:to-amber-300"
            >
              Explorar mercado
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-agro-300 bg-white px-6 py-3 text-sm font-bold text-green-900 transition hover:bg-agro-100"
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
