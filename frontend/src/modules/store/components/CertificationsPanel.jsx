import { useState } from 'react';
import { ShieldCheck, Download, X, Calendar, BadgeCheck, FileText } from 'lucide-react';

function CertificateModal({ cert, companyName, onClose }) {
  if (!cert) return null;
  const vigente = cert.status === 'vigente';

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 p-4 animate-fade-in" onClick={onClose}>
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-stone-100 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${cert.accent}18`, color: cert.accent }}>
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-stone-900">{cert.label}</h3>
              <p className="truncate text-xs text-stone-500">{cert.issuer}</p>
            </div>
          </div>
          <button onClick={onClose} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-stone-700" aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-stone-100 p-4 sm:p-6">
          <img src={cert.documentUrl} alt={`Certificado ${cert.label} de ${companyName}`} className="mx-auto w-full max-w-lg rounded-xl border border-stone-200 bg-white shadow-lg" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 px-5 py-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-stone-500">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-stone-400" /> Emitido: <b className="text-stone-700">{cert.issuedAt}</b>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="h-3.5 w-3.5 text-stone-400" /> Estado:
              <b style={{ color: vigente ? '#294e2f' : '#a56316' }}>{vigente ? 'Vigente' : 'Por renovar'}</b>
            </span>
          </div>
          <a
            href={cert.documentUrl}
            download={`certificado-${cert.code}-${companyName}.svg`}
            className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-green-900/20 transition hover:bg-green-600 active:scale-95"
          >
            <Download className="h-4 w-4" /> Descargar documento
          </a>
        </div>
      </div>
    </div>
  );
}

/**
 * Módulo 2 — Certificaciones e Inocuidad.
 * Tarjetas interactivas que abren el documento del certificado.
 */
export default function CertificationsPanel({ companyName, certifications = [] }) {
  const [selected, setSelected] = useState(null);

  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <ShieldCheck className="h-4.5 w-4.5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-stone-800">Certificaciones e Inocuidad</h3>
          <p className="text-xs text-stone-400">Haz clic en un certificado para ver o descargar el documento.</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {certifications.map((cert) => {
          const vigente = cert.status === 'vigente';
          return (
            <button
              key={cert.id}
              onClick={() => setSelected(cert)}
              className="group flex flex-col rounded-2xl border border-stone-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-green-300 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${cert.accent}18`, color: cert.accent }}>
                  <ShieldCheck className="h-5.5 w-5.5" strokeWidth={2.2} />
                </div>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                  style={vigente ? { backgroundColor: '#e0ede1', color: '#294e2f' } : { backgroundColor: '#faedd0', color: '#824b16' }}
                >
                  {vigente ? 'Vigente' : 'Por renovar'}
                </span>
              </div>
              <h4 className="mt-3 text-sm font-bold leading-snug text-stone-800 group-hover:text-green-800">{cert.label}</h4>
              <p className="mt-0.5 text-[11px] text-stone-500">{cert.issuer}</p>
              <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-[11px]">
                <span className="text-stone-400">Hasta {cert.expiresAt}</span>
                <span className="inline-flex items-center gap-1 font-bold text-green-700 group-hover:underline">
                  <FileText className="h-3.5 w-3.5" /> Ver documento
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <CertificateModal cert={selected} companyName={companyName} onClose={() => setSelected(null)} />
    </section>
  );
}
