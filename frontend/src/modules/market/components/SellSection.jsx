import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock3, FileText, PackagePlus, ShieldCheck } from 'lucide-react';

function loadVerification(userId) {
  try {
    const saved = JSON.parse(localStorage.getItem(`cropfind_docs_${userId}`));
    return saved && typeof saved === 'object'
      ? saved
      : { sent: false, status: null };
  } catch {
    return { sent: false, status: null };
  }
}

export default function SellSection({ user }) {
  const navigate = useNavigate();
  const verification = useMemo(() => loadVerification(user.id), [user.id]);

  if (user.verified) {
    return (
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="glass-panel overflow-hidden rounded-3xl">
            <div className="bg-gradient-to-br from-green-950 via-green-900 to-green-800 px-6 py-9 text-white sm:px-10 sm:py-11">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-green-100">
                <ShieldCheck className="h-4 w-4" />
                Cuenta verificada
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
                Publica y administra tus productos
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-green-100/80 sm:text-base">
                Tu cuenta está habilitada para vender en CropFind. Gestiona tu catálogo desde tu local digital.
              </p>
            </div>
            <div className="flex flex-col gap-5 p-7 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-8">
              <div className="flex items-start gap-3">
                <span className="glass-soft flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-green-700">
                  <PackagePlus className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-stone-800">Tu catálogo, bajo tu control</h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-500">Agrega productos, actualiza precios y organiza tu tienda.</p>
                </div>
              </div>
              <button
                onClick={() => navigate('/mi-local/tienda')}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-green-600"
              >
                Administrar productos
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const needsCorrection = verification.status === 'correction';
  const isPending = verification.sent && !needsCorrection;

  return (
    <section className="py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-8 sm:p-11">
          <div className={`flex h-12 w-12 items-center justify-center rounded-2xl glass-soft ${
            isPending ? 'text-amber-700' : 'text-green-700'
          }`}>
            {isPending ? <Clock3 className="h-6 w-6" /> : <FileText className="h-6 w-6" />}
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold text-stone-800 sm:text-3xl">
            {isPending
              ? 'Tu cuenta está en verificación'
              : needsCorrection
                ? 'Necesitamos actualizar tus documentos'
                : 'Verifica tu cuenta para empezar a vender'}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-500 sm:text-base">
            {isPending
              ? 'Recibimos tus documentos. El equipo de CropFind los está revisando; cuando se aprueben podrás administrar y publicar productos.'
              : needsCorrection
                ? verification.correctionNote || 'El equipo de CropFind solicitó cambios en tus documentos. Actualízalos para continuar con la verificación.'
                : 'Envía la documentación legal de tu empresa para que CropFind pueda revisar tu cuenta. La publicación de productos se habilitará cuando quede verificada.'}
          </p>
          {!isPending && (
            <button
              onClick={() => navigate('/mi-local?utility=documentacion')}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-green-600"
            >
              {needsCorrection ? 'Actualizar documentación' : 'Iniciar verificación'}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
