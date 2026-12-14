import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { createPortal } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { apiRequest, USE_API } from '@/shared/services/apiClient';
import FieldHint from '@/shared/components/ui/FieldHint';
import { onlyDigits, validateNumericLength, validateRequiredText } from '@/shared/utils/validators';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Building2,
  Check,
  ChevronRight,
  Clock3,
  ExternalLink,
  Eye,
  FileCheck2,
  FileText,
  Heart,
  Layers,
  LayoutDashboard,
  MapPin,
  Menu,
  Package,
  Plus,
  Receipt,
  Settings2,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '@/modules/auth/context/AuthContext';
import { useFollow } from '@/modules/following/context/FollowContext';
import { companies } from '@/shared/data/mockData';
import { buildTransactions, deliveryStatusMeta } from '@/modules/store/data/companyProfile';
import SafeImage from '@/shared/components/ui/SafeImage';
import VerificationBadge from '@/shared/components/ui/VerificationBadge';
import TransactionsPanel from '@/modules/store/components/TransactionsPanel';

const DOCUMENT_TYPES = [
  'Cámara de Comercio (Vigente)',
  'RUT / NIT Actualizado',
  'Registro Invima / Fitosanitario ICA',
  'Certificado de Buenas Prácticas Agrícolas (BPA)',
  'Certificación Orgánica / Rainforest Alliance',
];

const MOCK_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Café Especial Geisha Huila',
    category: 'Café Especial',
    price: '$32.000 COP',
    unit: 'kg',
    availableQty: '1.200 kg',
    status: 'Disponible',
    image: 'https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=600&q=80',
    views: 342,
    orders: 14,
  },
  {
    id: 'prod-2',
    name: 'Cacao Criollo en Grano Fermentado',
    category: 'Cacao',
    price: '$18.500 COP',
    unit: 'kg',
    availableQty: '4.500 kg',
    status: 'En Cosecha',
    image: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=600&q=80',
    views: 218,
    orders: 8,
  },
  {
    id: 'prod-3',
    name: 'Aguacate Hass Calibre Exportación',
    category: 'Frutas',
    price: '$7.800 COP',
    unit: 'kg',
    availableQty: '12.000 kg',
    status: 'Disponible',
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=600&q=80',
    views: 520,
    orders: 29,
  },
];

const formatMoney = (n) => `$${Math.round(n).toLocaleString('es-CO')}`;

// Catálogo del local con precios numéricos para el generador de transacciones.
const TX_PRODUCTS = MOCK_PRODUCTS.map((p) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  unit: p.unit,
  price: Number(String(p.price).replace(/[^0-9]/g, '')) || 18000,
}));

function loadDocuments(userId) {
  try {
    const saved = JSON.parse(localStorage.getItem(`cropfind_docs_${userId}`));
    return saved && typeof saved === 'object'
      ? { sent: false, docs: [], status: null, correctionNote: null, ...saved }
      : { sent: false, docs: [], status: null, correctionNote: null };
  } catch {
    return { sent: false, docs: [], status: null, correctionNote: null };
  }
}

function SectionHeading({ eyebrow, title, description, action, icon: Icon }) {
  return (
    <div className="mb-7 flex flex-col gap-4 border-b border-stone-200/80 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {(eyebrow || Icon) && (
          <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
            {Icon && <Icon className="h-3.5 w-3.5" />}
            <span>{eyebrow || 'Mi local'}</span>
          </div>
        )}
        <h2 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">{title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-500">{description}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────
// Pestaña: Mis Productos / Catálogo
// ─────────────────────────────────────────────
function ProductsPanel({ navigate }) {
  return (
    <section>
      <SectionHeading
        eyebrow="Catálogo y vitrina"
        title="Mis productos"
        description="Administra los lotes que vendes. Lo que publiques aquí se mostrará en tu vitrina para que los compradores te encuentren."
        icon={Package}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => navigate('/mi-local/tienda')}
              className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <Store className="h-4 w-4" /> Ver mi vitrina
            </button>
            <button
              onClick={() => navigate('/mi-local/tienda')}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-600"
            >
              <Plus className="h-4 w-4" /> Publicar producto
            </button>
          </div>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {MOCK_PRODUCTS.map((prod, index) => (
          <motion.article
            key={prod.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all hover:border-emerald-300 hover:shadow-lg"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
              <img
                src={prod.image}
                alt={prod.name}
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-md ${
                prod.status === 'Disponible'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-500 text-white'
              }`}>
                {prod.status}
              </span>
              <span className="absolute bottom-3 right-3 rounded-xl bg-stone-900/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-md">
                {prod.price} <span className="text-[10px] font-normal text-stone-300">/ {prod.unit}</span>
              </span>
            </div>

            <div className="p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                {prod.category}
              </span>
              <h3 className="mt-1 font-bold text-stone-900 group-hover:text-emerald-800 transition-colors">
                {prod.name}
              </h3>

              <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
                <span className="flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-stone-400" />
                  Stock: <b className="text-stone-700">{prod.availableQty}</b>
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5 text-stone-400" />
                  {prod.views} vistas
                </span>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => navigate('/mi-local/tienda')}
                  className="flex-1 rounded-xl border border-stone-200 bg-stone-50 py-2 text-center text-xs font-semibold text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200"
                >
                  Editar Lote
                </button>
                <button
                  onClick={() => toast.info('Enlace copiado al portapapeles')}
                  className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-stone-600 transition hover:bg-stone-100"
                  title="Compartir ficha técnica"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────
// Pestaña: Empresas que Sigues (Following)
// ─────────────────────────────────────────────
function FollowingPanel({ followedCompanies, onOpenCompany, onUnfollow, onBrowse }) {
  return (
    <section>
      <SectionHeading
        eyebrow="Tu Red Comercial"
        title="Empresas y Aliados que Sigues"
        description="Mantén contacto cercano con productores, distribuidores y aliados de tu sector."
        icon={Heart}
      />
      {followedCompanies.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {followedCompanies.map((company, index) => (
            <motion.article
              key={company.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.3 }}
              className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all hover:border-emerald-300 hover:shadow-lg"
            >
              <button onClick={() => onOpenCompany(company)} className="block w-full text-left">
                <div className={`h-20 bg-gradient-to-r ${company.coverColor}`} />
                <div className="px-5 pb-5">
                  <div className="-mt-7 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border-4 bg-white shadow-sm" style={{ borderColor: company.logoColor }}>
                    {company.logo?.startsWith('http') ? (
                      <SafeImage src={company.logo} alt="" width={56} height={56} loading="lazy" decoding="async" className="h-full w-full object-cover" fallback="Empresa" />
                    ) : <span className="text-2xl">{company.logo}</span>}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <h3 className="truncate font-bold text-stone-800 group-hover:text-emerald-800 transition-colors">{company.name}</h3>
                    {company.verified && <VerificationBadge status="verified" size="xs" />}
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                    <MapPin className="h-3.5 w-3.5" /> {company.location}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                    <span className="rounded-full bg-stone-100 px-2.5 py-1 font-medium text-stone-600">{company.sector}</span>
                    <span className="text-stone-500">{company.stats?.products ?? 0} productos</span>
                  </div>
                </div>
              </button>
              <div className="px-5 pb-4 flex justify-between items-center border-t border-stone-50 pt-3">
                <button
                  onClick={() => onOpenCompany(company)}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
                >
                  Ver Catálogo <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => onUnfollow(company)} className="text-xs font-medium text-stone-400 transition-colors hover:text-red-600">
                  Dejar de seguir
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Heart className="h-8 w-8" />
          </span>
          <h3 className="mt-4 font-display text-xl font-bold text-stone-900">Tu red comercial empieza aquí</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
            Explora el directorio agroindustrial, sigue a productores certificados y recibe alertas cuando publiquen nuevos lotes.
          </p>
          <button
            onClick={onBrowse}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
          >
            Explorar empresas <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}

// ─────────────────────────────────────────────
// Pestaña: Documentación y Verificación
// ─────────────────────────────────────────────
function DocumentsPanel({ user, documents, onSave }) {
  const [documentType, setDocumentType] = useState('');
  const [fileName, setFileName] = useState('');
  const [nit, setNit] = useState(documents?.nit || '');
  const needsCorrection = documents?.status === 'correction';
  const isPending = documents?.sent && !needsCorrection && !user?.verified;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!documentType || !fileName.trim() || !nit.trim()) return;

    onSave({
      sent: true,
      status: 'pending',
      correctionNote: null,
      nit: nit.trim(),
      docs: [...(documents?.docs || []), {
        type: documentType,
        file: fileName.trim(),
        at: new Date().toISOString(),
      }],
    });
    setDocumentType('');
    setFileName('');
  };

  return (
    <section>
      <SectionHeading
        eyebrow="Confianza y cumplimiento"
        title="Verificación y documentos"
        description="Sube los documentos de tu negocio para obtener el sello de verificación y generar más confianza en los compradores."
        icon={FileCheck2}
      />

      <div className={`rounded-3xl border bg-white p-6 shadow-sm sm:p-8 ${
        user?.verified ? 'border-emerald-200' : isPending ? 'border-amber-200' : 'border-stone-200'
      }`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
            user?.verified ? 'bg-emerald-100 text-emerald-800' : isPending ? 'bg-amber-100 text-amber-800' : 'bg-stone-100 text-stone-600'
          }`}>
            {user?.verified ? <ShieldCheck className="h-7 w-7" /> : isPending ? <Clock3 className="h-7 w-7" /> : <FileText className="h-7 w-7" />}
          </span>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-xl font-bold text-stone-900">
                {user?.verified ? 'Cuenta Verificada Oficialmente' : isPending ? 'Documentos en Revisión Técnica' : needsCorrection ? 'Se Requieren Correcciones' : 'Inicia la Verificación de tu Negocio'}
              </h3>
              {user?.verified && <VerificationBadge status="verified" size="sm" />}
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-stone-600">
              {user?.verified
                ? 'Tu empresa cuenta con el sello verde de verificación. Tus productos aparecen destacados con mayor visibilidad en el marketplace.'
                : isPending
                  ? 'Hemos recibido tus documentos. Nuestro equipo de cumplimiento normativo los está revisando en un plazo estimado de 24 a 48 horas.'
                  : needsCorrection
                    ? documents.correctionNote || 'Por favor vuelve a cargar los documentos señalados para continuar.'
                    : 'Carga los certificados de tu empresa para desbloquear ventas B2B, emitir facturas y activar la logística integrada.'}
            </p>
          </div>
        </div>

        {documents?.docs?.length > 0 && (
          <div className="mt-8 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">Documentos Cargados</h4>
            {documents.docs.map((document, index) => (
              <div key={`${document.type}-${document.at}-${index}`} className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50/80 px-4 py-3.5">
                <FileText className="h-5 w-5 shrink-0 text-emerald-600" />
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-stone-800">{document.file}</span>
                  <span className="text-xs text-stone-400">{document.type}</span>
                </div>
                <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  user?.verified ? 'bg-emerald-100 text-emerald-800' : isPending ? 'bg-amber-100 text-amber-800' : 'bg-stone-200 text-stone-700'
                }`}>
                  {user?.verified ? 'Aprobado' : isPending ? 'En revisión' : 'Actualizar'}
                </span>
              </div>
            ))}
          </div>
        )}

        {!user?.verified && !isPending && (
          <VerificationUploadForm
            initialNit={nit}
            documentType={documentType}
            setDocumentType={setDocumentType}
            fileName={fileName}
            setFileName={setFileName}
            onNitChange={setNit}
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </section>
  );
}

function VerificationUploadForm({
  initialNit,
  documentType,
  setDocumentType,
  fileName,
  setFileName,
  onNitChange,
  onSubmit,
}) {
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const nitError = validateNumericLength(initialNit, { label: 'el NIT', min: 7, max: 15 });
  const typeError = documentType ? '' : 'Selecciona el tipo de documento.';
  const fileError = fileName.trim() ? '' : 'Adjunta un archivo PDF o imagen.';
  const isValid = !nitError && !typeError && !fileError;

  const submitForm = async (event) => {
    event.preventDefault();
    setTouched({ nit: true, type: true, file: true });
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit(event);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submitForm} noValidate className="mt-8 grid gap-5 border-t border-stone-100 pt-6 sm:grid-cols-2">
      <div>
        <label className="text-xs font-bold text-stone-700">
          NIT / Identificación de la Empresa <span className="text-red-500">*</span>
          <input
            type="text"
            inputMode="numeric"
            value={initialNit}
            onChange={(event) => onNitChange(onlyDigits(event.target.value, 15))}
            onBlur={() => setTouched((t) => ({ ...t, nit: true }))}
            required
            maxLength={15}
            placeholder="901458789"
            className={`mt-2 w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-stone-900 outline-none transition focus:ring-2 ${
              touched.nit && nitError
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                : 'border-stone-200 focus:border-emerald-600 focus:ring-emerald-600/15'
            }`}
          />
        </label>
        <FieldHint touched={touched.nit} error={nitError} hint="Solo números · 7 a 15 dígitos" />
      </div>
      <div>
        <label className="text-xs font-bold text-stone-700">
          Tipo de Certificado / Documento <span className="text-red-500">*</span>
          <select
            value={documentType}
            onChange={(event) => { setDocumentType(event.target.value); setTouched((t) => ({ ...t, type: true })); }}
            onBlur={() => setTouched((t) => ({ ...t, type: true }))}
            required
            className={`mt-2 w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-stone-900 outline-none transition focus:ring-2 ${
              touched.type && typeError
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                : 'border-stone-200 focus:border-emerald-600 focus:ring-emerald-600/15'
            }`}
          >
            <option value="">Selecciona un tipo</option>
            {DOCUMENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <FieldHint touched={touched.type} error={typeError} />
      </div>
      <div className="sm:col-span-2">
        <label className="text-xs font-bold text-stone-700">
          Adjuntar Archivo Digital (PDF / Imagen) <span className="text-red-500">*</span>
          <span className={`mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed p-4 text-sm text-stone-600 transition hover:border-emerald-500 hover:bg-emerald-50/30 ${
            touched.file && fileError ? 'border-red-400 bg-red-50/20' : 'border-stone-300'
          }`}>
            <Upload className="h-5 w-5 text-emerald-600 shrink-0" />
            <span className="truncate">{fileName || 'Haga clic para seleccionar archivo (PDF, JPG, PNG)'}</span>
            <input
              type="file"
              accept=".pdf,image/*"
              className="sr-only"
              onChange={(event) => {
                setFileName(event.target.files?.[0]?.name || '');
                setTouched((t) => ({ ...t, file: true }));
                event.target.value = '';
              }}
            />
          </span>
        </label>
        <FieldHint touched={touched.file} error={fileError} hint="Formato PDF, JPG o PNG" />
      </div>
      <button
        type="submit"
        disabled={!isValid || submitting}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400 disabled:shadow-none sm:col-span-2 sm:justify-self-start"
      >
        {submitting ? 'Enviando...' : 'Enviar para Revisión'} <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}

// ─────────────────────────────────────────────
// Pestaña: Configuración y Datos del Perfil
// ─────────────────────────────────────────────
function SettingsPanel({ user, onSave }) {
  const initialSnapshot = useMemo(
    () => ({
      empresa: user?.empresa || '',
      sector: user?.sector || '',
      location: user?.location || '',
      phone: onlyDigits(user?.phone || '', 12),
      capacity: user?.capacity || '',
    }),
    [user?.empresa, user?.sector, user?.location, user?.phone, user?.capacity],
  );
  const [form, setForm] = useState(initialSnapshot);
  const [touched, setTouched] = useState({});
  const [saving, setSaving] = useState(false);

  const hasChanges = JSON.stringify(form) !== JSON.stringify(initialSnapshot);
  const errors = useMemo(() => ({
    empresa: validateRequiredText(form.empresa, { label: 'la razón social o nombre', min: 2 }),
    sector: validateRequiredText(form.sector, { label: 'el sector agroindustrial', min: 2 }),
    location: validateRequiredText(form.location, { label: 'la ubicación', min: 2 }),
    phone: validateNumericLength(form.phone, { label: 'el teléfono comercial', min: 7, max: 12 }),
  }), [form]);
  const isValid = Object.values(errors).every((v) => !v);

  const update = (key, transform) => (event) => {
    const val = transform ? transform(event.target.value) : event.target.value;
    setForm((current) => ({ ...current, [key]: val }));
  };
  const touch = (key) => setTouched((t) => ({ ...t, [key]: true }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched({ empresa: true, sector: true, location: true, phone: true });
    if (!isValid || !hasChanges || saving) return;
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <SectionHeading
        eyebrow="Datos del Perfil"
        title="Configuración de tu Empresa"
        description="Mantén al día la información operativa, capacidad de producción y datos de contacto."
        icon={Settings2}
      />
      <form onSubmit={handleSubmit} noValidate className="max-w-3xl rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-stone-700">
              {user?.tipo === 'persona' ? 'Nombre del Productor' : 'Razón Social o Nombre Comercial'} <span className="text-red-500">*</span>
              <input
                value={form.empresa}
                onChange={update('empresa')}
                onBlur={() => touch('empresa')}
                required
                maxLength={70}
                className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm text-stone-900 outline-none transition focus:ring-2 ${
                  touched.empresa && errors.empresa
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-stone-200 focus:border-emerald-600 focus:ring-emerald-600/15'
                }`}
              />
            </label>
            <FieldHint touched={touched.empresa} error={errors.empresa} hint="Mínimo 2 caracteres" />
          </div>
          <div>
            <label className="text-xs font-bold text-stone-700">
              Sector Agroindustrial Principal <span className="text-red-500">*</span>
              <input
                value={form.sector}
                onChange={update('sector')}
                onBlur={() => touch('sector')}
                placeholder="Ej. Café, Cacao, Frutas, Lácteos"
                className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm text-stone-900 outline-none transition focus:ring-2 ${
                  touched.sector && errors.sector
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-stone-200 focus:border-emerald-600 focus:ring-emerald-600/15'
                }`}
              />
            </label>
            <FieldHint touched={touched.sector} error={errors.sector} />
          </div>
          <div>
            <label className="text-xs font-bold text-stone-700">
              Ubicación (Municipio / Departamento) <span className="text-red-500">*</span>
              <input
                value={form.location}
                onChange={update('location')}
                onBlur={() => touch('location')}
                placeholder="Ej. Pitalito, Huila"
                className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm text-stone-900 outline-none transition focus:ring-2 ${
                  touched.location && errors.location
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-stone-200 focus:border-emerald-600 focus:ring-emerald-600/15'
                }`}
              />
            </label>
            <FieldHint touched={touched.location} error={errors.location} />
          </div>
          <div>
            <label className="text-xs font-bold text-stone-700">
              Teléfono de Contacto / WhatsApp Comercial <span className="text-red-500">*</span>
              <input
                type="text"
                inputMode="numeric"
                value={form.phone}
                onChange={update('phone', (v) => onlyDigits(v, 12))}
                onBlur={() => touch('phone')}
                placeholder="3000000000"
                maxLength={12}
                className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm text-stone-900 outline-none transition focus:ring-2 ${
                  touched.phone && errors.phone
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-stone-200 focus:border-emerald-600 focus:ring-emerald-600/15'
                }`}
              />
            </label>
            <FieldHint touched={touched.phone} error={errors.phone} hint="Solo números · 7 a 12 dígitos" />
          </div>
          <label className="text-xs font-bold text-stone-700">
            Capacidad de Despacho Estimada
            <input
              value={form.capacity}
              onChange={update('capacity')}
              placeholder="Ej. 20 Toneladas / Mes"
              className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </label>
          <div className="sm:col-span-2">
            <p className="text-xs font-bold text-stone-700">Correo Electrónico de la Cuenta</p>
            <p className="mt-2 rounded-xl bg-stone-50 px-4 py-3 text-sm text-stone-600 font-mono">{user?.email}</p>
          </div>
        </div>
        <button
          type="submit"
          disabled={!isValid || !hasChanges || saving}
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400 disabled:shadow-none"
        >
          <Check className="h-4 w-4" /> {saving ? 'Guardando...' : 'Guardar Cambios'}
        </button>
      </form>
    </section>
  );
}

// ─────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────
const SECTIONS = ['overview', 'products', 'transactions', 'following', 'documents', 'settings'];

// Resuelve la pestaña activa a partir de la URL (?utility=documentacion o ?tab=).
const sectionFromParams = (params) => {
  if (params.get('utility') === 'documentacion') return 'documents';
  const tab = params.get('tab');
  return SECTIONS.includes(tab) ? tab : 'overview';
};

export default function MyLocalPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, openAuth, updateUser } = useAuth();
  const { followedSlugs, toggleFollow } = useFollow();
  const userId = user?.id;
  const [activeSection, setActiveSection] = useState(() => sectionFromParams(searchParams));
  const [menuOpen, setMenuOpen] = useState(false);
  const [documents, setDocuments] = useState(() => user ? loadDocuments(user.id) : null);
  const menuRef = useRef(null);

  // Si el usuario entra después de montar la página, recarga su documentación.
  useEffect(() => {
    if (USE_API && userId) {
      let cancelled = false;
      apiRequest('/verification/status')
        .then((res) => {
          if (cancelled || !res) return;
          if (res.status && res.status !== 'not_submitted') {
            setDocuments({
              sent: true,
              status: res.status,
              correctionNote: res.correctionNote || '',
              docs: Array.isArray(res.docs) ? res.docs : [],
            });
          } else {
            setDocuments(loadDocuments(userId));
          }
        })
        .catch(() => {
          if (!cancelled) setDocuments(loadDocuments(userId));
        });
      return () => {
        cancelled = true;
      };
    }
    setDocuments(userId ? loadDocuments(userId) : null);
    return undefined;
  }, [userId]);

  // Si la URL cambia estando ya en la página (p. ej. desde Mi Local / tienda),
  // sincroniza la pestaña activa con ?utility= o ?tab=.
  useEffect(() => {
    setActiveSection(sectionFromParams(searchParams));
  }, [searchParams]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeMenu = (event) => {
      if (event.type === 'keydown' && event.key === 'Escape') {
        setMenuOpen(false);
      } else if (event.type === 'pointerdown' && !menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', closeMenu);
    document.addEventListener('pointerdown', closeMenu);
    return () => {
      document.removeEventListener('keydown', closeMenu);
      document.removeEventListener('pointerdown', closeMenu);
    };
  }, [menuOpen]);

  const followedCompanies = useMemo(
    () => companies.filter((company) => followedSlugs.includes(company.slug)),
    [followedSlugs],
  );

  // Compras y ventas demo del local (facturas + estado de entrega).
  const transactions = useMemo(
    () => buildTransactions(
      { id: user?.id ?? 0, name: user?.empresa || 'Mi Local', location: user?.location || 'Colombia' },
      TX_PRODUCTS,
    ),
    [user?.id, user?.empresa, user?.location],
  );

  const recentMovements = useMemo(
    () => [...transactions.sales, ...transactions.purchases].sort((a, b) => a.daysAgo - b.daysAgo).slice(0, 4),
    [transactions],
  );

  const monthSalesTotal = useMemo(
    () => transactions.sales.reduce((sum, tx) => sum + tx.total, 0),
    [transactions],
  );

  const saveDocuments = async (next) => {
    if (USE_API && Array.isArray(next?.docs) && next.docs.length > 0) {
      try {
        const docsPayload = next.docs.map((doc, index) => ({
          name: String(doc?.name || doc?.label || `Documento ${index + 1}`).trim(),
          type: String(doc?.type || 'documento').trim(),
          fileName: String(doc?.fileName || doc?.file || doc?.name || `archivo_${index + 1}`).trim(),
          ...(typeof doc?.url === 'string' && doc.url.trim() ? { url: doc.url.trim() } : {}),
        }));
        const res = await apiRequest('/verification/documents', {
          method: 'POST',
          body: { docs: docsPayload },
        });
        const submission = res?.submission;
        const synced = {
          ...next,
          sent: true,
          status: submission?.status || 'pending',
          correctionNote: submission?.correctionNote || '',
        };
        setDocuments(synced);
        toast.success('Documentación enviada', { description: 'Tu solicitud quedó en revisión por CropFind.' });
        return;
      } catch (err) {
        toast.error('No se pudieron enviar los documentos', { description: err?.message });
        return;
      }
    }

    try {
      localStorage.setItem(`cropfind_docs_${user.id}`, JSON.stringify(next));
      setDocuments(next);
      toast.success('Documentación guardada', { description: 'El estado de revisión se guardó correctamente.' });
    } catch {
      toast.error('Error al guardar documentos');
    }
  };

  const saveSettings = (form) => {
    updateUser({
      empresa: form.empresa.trim(),
      sector: form.sector.trim(),
      location: form.location.trim(),
      phone: form.phone.trim(),
      capacity: form.capacity.trim(),
    });
    toast.success('Perfil actualizado correctamente');
  };

  const selectSection = (section) => {
    setActiveSection(section);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!user) {
    return (
      <main className="flex min-h-[calc(100dvh_-_var(--header-h))] items-center justify-center bg-stone-50 px-4 py-20">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-xl shadow-stone-900/5"
        >
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
            <Store className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold text-stone-900">Tu Local en CropFind</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-500">
            Inicia sesión o regístrate para gestionar tu catálogo agroindustrial, revisar tus compras y ventas y verificar tu empresa.
          </p>
          <button
            onClick={() => openAuth('login')}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
          >
            Iniciar sesión <ArrowRight className="h-4 w-4" />
          </button>
        </motion.section>
      </main>
    );
  }

  const navGroups = [
    {
      label: 'Mi negocio',
      items: [
        { id: 'overview', label: 'Resumen', icon: LayoutDashboard, description: 'Vista general de tu local' },
        { id: 'products', label: 'Mis productos', icon: Package, description: 'Lotes y catálogo', badge: MOCK_PRODUCTS.length },
        { id: 'store', label: 'Mi vitrina', icon: Store, description: 'Cómo te ven los compradores', href: '/mi-local/tienda', external: true },
        { id: 'inventory', label: 'Inventario', icon: Boxes, description: 'Stock y agente', href: '/mi-local/inventario', external: true },
      ],
    },
    {
      label: 'Operación',
      items: [
        { id: 'transactions', label: 'Compras y ventas', icon: Receipt, description: 'Facturas y entregas' },
        { id: 'following', label: 'Red comercial', icon: Heart, description: 'Empresas que sigues', badge: followedCompanies.length },
      ],
    },
    {
      label: 'Cuenta',
      items: [
        { id: 'documents', label: 'Verificación', icon: FileCheck2, description: 'Documentos y sello verde' },
        { id: 'settings', label: 'Configuración', icon: Settings2, description: 'Datos de tu empresa' },
      ],
    },
  ];

  const flatNavItems = navGroups.flatMap((group) => group.items);
  const activeMeta = flatNavItems.find((item) => item.id === activeSection) || flatNavItems[0];

  const handleNavClick = (item) => {
    if (item.href) {
      setMenuOpen(false);
      navigate(item.href);
      return;
    }
    selectSection(item.id);
  };

  return (
    <main className="min-h-screen bg-[#F6F8F5] pb-32 pt-[calc(var(--header-h)_+_1rem)] sm:pt-[calc(var(--header-h)_+_1.5rem)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Encabezado del espacio */}
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-[2rem] border border-stone-200/70 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-100/70 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 left-1/3 h-40 w-40 rounded-full bg-amber-100/60 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" />
                Espacio de trabajo
              </div>

              <div className="mt-4 flex items-start gap-4">
                <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 to-emerald-900 text-white shadow-lg shadow-emerald-900/20 sm:flex">
                  <Building2 className="h-7 w-7" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-400">Mi local</p>
                  <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
                    {user.empresa || 'Mi local agroindustrial'}
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-500">
                    Administra tu negocio en CropFind desde un solo lugar: productos, vitrina, inventario, ventas y verificación.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700">
                  <Store className="h-3.5 w-3.5 text-emerald-700" />
                  {user.tipo === 'persona' ? 'Productor individual' : 'Empresa agroindustrial'}
                </span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                  user.verified
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border border-amber-200 bg-amber-50 text-amber-800'
                }`}>
                  {user.verified ? <ShieldCheck className="h-3.5 w-3.5" /> : <Clock3 className="h-3.5 w-3.5" />}
                  {user.verified ? 'Empresa verificada' : documents?.sent ? 'Verificación en revisión' : 'Verificación pendiente'}
                </span>
                {user.location && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-600">
                    <MapPin className="h-3.5 w-3.5 text-stone-400" /> {user.location}
                  </span>
                )}
              </div>
            </div>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[240px]">
              <button
                onClick={() => navigate('/mi-local/tienda')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-900/10 transition hover:bg-emerald-700"
              >
                <Store className="h-4 w-4" />
                Abrir mi vitrina
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => navigate('/mi-local/inventario')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <Boxes className="h-4 w-4 text-emerald-700" />
                Inventario y agente
              </button>
            </div>
          </div>
        </motion.header>

        <div className="mt-8 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">

          {/* Navegación móvil */}
          <nav aria-label="Secciones de Mi local" className="lg:hidden -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {flatNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = !item.href && activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2.5 text-xs font-semibold transition ${
                      isActive
                        ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                        : 'border-stone-200 bg-white text-stone-600 hover:border-emerald-300 hover:text-emerald-800'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-white' : 'text-stone-400'}`} />
                    <span>{item.label}</span>
                    {item.external && <ExternalLink className={`h-3 w-3 ${isActive ? 'text-white/70' : 'text-stone-300'}`} />}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Navegación lateral */}
          <aside className="hidden lg:sticky lg:top-[calc(var(--header-h)_+_1rem)] lg:block">
            <nav aria-label="Secciones de Mi local" className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
              <div className="border-b border-stone-100 px-5 py-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">Navegación</p>
                <p className="mt-1 text-sm font-bold text-stone-900">Gestiona tu local</p>
              </div>

              <div className="space-y-5 p-3">
                {navGroups.map((group) => (
                  <div key={group.label}>
                    <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-stone-400">
                      {group.label}
                    </p>
                    <div className="space-y-1">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = !item.href && activeSection === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleNavClick(item)}
                            aria-current={isActive ? 'page' : undefined}
                            className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition ${
                              isActive
                                ? 'bg-emerald-700 text-white shadow-sm shadow-emerald-900/15'
                                : 'text-stone-700 hover:bg-stone-50'
                            }`}
                          >
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              isActive ? 'bg-white/15 text-white' : 'bg-stone-100 text-stone-500 group-hover:bg-emerald-50 group-hover:text-emerald-700'
                            }`}>
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-2">
                                <span className={`block truncate text-sm font-semibold ${isActive ? 'text-white' : 'text-stone-800'}`}>
                                  {item.label}
                                </span>
                                {typeof item.badge === 'number' && item.badge > 0 && (
                                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                                    isActive ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'
                                  }`}>
                                    {item.badge}
                                  </span>
                                )}
                              </span>
                              <span className={`block truncate text-[11px] ${isActive ? 'text-emerald-100' : 'text-stone-400'}`}>
                                {item.description}
                              </span>
                            </span>
                            {item.external ? (
                              <ExternalLink className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-white/70' : 'text-stone-300 group-hover:text-emerald-600'}`} />
                            ) : isActive ? (
                              <ChevronRight className="h-4 w-4 shrink-0 text-white/80" />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-stone-100 bg-stone-50/70 p-4">
                <p className="text-[11px] leading-relaxed text-stone-500">
                  <span className="font-semibold text-stone-700">Consejo:</span> mantén tu vitrina y verificación al día para generar más confianza.
                </p>
              </div>
            </nav>
          </aside>

          {/* Contenido */}
          <section className="min-w-0">
            {/* Cabecera de sección activa */}
            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  {activeMeta?.icon ? <activeMeta.icon className="h-5 w-5" /> : <LayoutDashboard className="h-5 w-5" />}
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-stone-400">Sección actual</p>
                  <h2 className="truncate font-display text-lg font-bold text-stone-900">{activeMeta?.label || 'Resumen'}</h2>
                </div>
              </div>
              <p className="text-xs text-stone-500 sm:text-right">{activeMeta?.description}</p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                {activeSection === 'overview' && (
                  <div className="space-y-8">
                    {/* Accesos rápidos */}
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {[
                        { label: 'Publicar producto', desc: 'Agrega un lote a tu vitrina', icon: Plus, onClick: () => navigate('/mi-local/tienda'), tone: 'bg-emerald-700 text-white hover:bg-emerald-600' },
                        { label: 'Ver mi vitrina', desc: 'Administra tu catálogo', icon: Store, onClick: () => navigate('/mi-local/tienda'), tone: 'bg-white text-stone-800 border border-stone-200 hover:border-emerald-300 hover:bg-emerald-50' },
                        { label: 'Inventario', desc: 'Controla stock y agente', icon: Boxes, onClick: () => navigate('/mi-local/inventario'), tone: 'bg-white text-stone-800 border border-stone-200 hover:border-emerald-300 hover:bg-emerald-50' },
                        { label: 'Verificación', desc: 'Sube documentos y certificados', icon: FileCheck2, onClick: () => selectSection('documents'), tone: 'bg-white text-stone-800 border border-stone-200 hover:border-emerald-300 hover:bg-emerald-50' },
                      ].map((action) => {
                        const Icon = action.icon;
                        return (
                          <button
                            key={action.label}
                            type="button"
                            onClick={action.onClick}
                            className={`flex items-start gap-3 rounded-2xl p-4 text-left shadow-sm transition ${action.tone}`}
                          >
                            <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${action.label === 'Publicar producto' ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-700'}`}>
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="min-w-0">
                              <span className={`block text-sm font-bold ${action.label === 'Publicar producto' ? 'text-white' : 'text-stone-900'}`}>{action.label}</span>
                              <span className={`mt-0.5 block text-[11px] leading-relaxed ${action.label === 'Publicar producto' ? 'text-emerald-100' : 'text-stone-500'}`}>{action.desc}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Métricas */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <motion.div whileHover={{ y: -2 }} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Visitas a tu local</span>
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Eye className="h-4 w-4" /></span>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                          <span className="font-display text-3xl font-extrabold text-stone-900">1.080</span>
                          <span className="text-xs font-bold text-emerald-600">+18%</span>
                        </div>
                      </motion.div>

                      <motion.div whileHover={{ y: -2 }} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Ventas del mes</span>
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><TrendingUp className="h-4 w-4" /></span>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                          <span className="font-display text-3xl font-extrabold text-stone-900">{formatMoney(monthSalesTotal)}</span>
                          <span className="text-xs font-semibold text-stone-500">{transactions.sales.length} facturas</span>
                        </div>
                      </motion.div>

                      <motion.div whileHover={{ y: -2 }} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Productos publicados</span>
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Package className="h-4 w-4" /></span>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                          <span className="font-display text-3xl font-extrabold text-stone-900">{MOCK_PRODUCTS.length}</span>
                          <span className="text-xs font-semibold text-emerald-600">en vitrina</span>
                        </div>
                      </motion.div>

                      <motion.div whileHover={{ y: -2 }} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Red comercial</span>
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-700"><Heart className="h-4 w-4" /></span>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                          <span className="font-display text-3xl font-extrabold text-stone-900">{followedCompanies.length}</span>
                          <span className="text-xs font-semibold text-stone-500">empresas</span>
                        </div>
                      </motion.div>
                    </div>

                    {!user.verified && (
                      <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <div className="flex items-start gap-3.5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                            <ShieldAlert className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-stone-900">
                              {documents?.sent ? 'Tu documentación está siendo revisada' : 'Aumenta la confianza con el sello de verificación'}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-stone-600">
                              {documents?.sent
                                ? 'Nuestro equipo está validando tus documentos. Te avisaremos cuando tu cuenta quede verificada.'
                                : 'Sube tu RUT y Cámara de Comercio para que los compradores identifiquen tu negocio como confiable.'}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => selectSection('documents')}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-800 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-700"
                        >
                          {documents?.sent ? 'Ver estado' : 'Verificar mi empresa'} <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="grid gap-6 xl:grid-cols-2">
                      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
                        <div className="flex items-start justify-between gap-4 mb-5">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">Mi vitrina</p>
                            <h3 className="mt-1 font-display text-xl font-bold text-stone-900">Productos destacados</h3>
                            <p className="mt-1 text-xs text-stone-500">Una vista rápida de lo que estás ofreciendo.</p>
                          </div>
                          <button
                            onClick={() => selectSection('products')}
                            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                          >
                            Ver todos <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="space-y-3">
                          {MOCK_PRODUCTS.slice(0, 3).map((prod) => (
                            <div key={prod.id} className="flex items-center gap-3.5 rounded-2xl border border-stone-100 p-3 transition hover:border-emerald-200 hover:bg-emerald-50/30">
                              <img src={prod.image} alt={prod.name} width={56} height={56} loading="lazy" decoding="async" className="h-14 w-14 rounded-xl object-cover bg-stone-100" />
                              <div className="min-w-0 flex-1">
                                <h4 className="truncate text-sm font-bold text-stone-900">{prod.name}</h4>
                                <p className="mt-0.5 text-xs text-stone-500">{prod.availableQty} · {prod.price}</p>
                              </div>
                              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${prod.status === 'Disponible' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                {prod.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
                        <div className="flex items-start justify-between gap-4 mb-5">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">Actividad</p>
                            <h3 className="mt-1 font-display text-xl font-bold text-stone-900">Movimientos recientes</h3>
                            <p className="mt-1 text-xs text-stone-500">Tus últimas compras y ventas en un vistazo.</p>
                          </div>
                          <button
                            onClick={() => selectSection('transactions')}
                            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                          >
                            Ver todo <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="space-y-3">
                          {recentMovements.map((tx) => {
                            const meta = deliveryStatusMeta(tx.status);
                            const sale = tx.kind === 'venta';
                            return (
                              <button
                                key={tx.id}
                                type="button"
                                onClick={() => selectSection('transactions')}
                                className="flex w-full items-center gap-3.5 rounded-2xl border border-stone-100 p-3.5 text-left transition hover:border-emerald-200 hover:bg-emerald-50/30"
                              >
                                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${sale ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                  {sale ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownLeft className="h-5 w-5" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-stone-900">{tx.invoice} · {sale ? 'Venta' : 'Compra'}</span>
                                    <span className="text-xs font-bold text-stone-900">{formatMoney(tx.total)}</span>
                                  </div>
                                  <p className="mt-0.5 truncate text-xs text-stone-500">{tx.counterparty}</p>
                                </div>
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-stone-100 px-2 py-1 text-[10px] font-bold text-stone-600">
                                  <Truck className="h-3 w-3" /> {meta.short}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeSection === 'products' && <ProductsPanel navigate={navigate} />}
                {activeSection === 'transactions' && <TransactionsPanel transactions={transactions} />}
                {activeSection === 'following' && (
                  <FollowingPanel
                    followedCompanies={followedCompanies}
                    onOpenCompany={(company) => navigate(`/empresa/${company.slug}`)}
                    onUnfollow={(company) => toggleFollow(company.name, company.slug)}
                    onBrowse={() => navigate('/empresas')}
                  />
                )}
                {activeSection === 'documents' && (
                  <DocumentsPanel user={user} documents={documents} onSave={saveDocuments} />
                )}
                {activeSection === 'settings' && (
                  <SettingsPanel user={user} onSave={saveSettings} />
                )}
              </motion.div>
            </AnimatePresence>
          </section>
        </div>
      </div>

      {/* Acceso rápido flotante */}
      {createPortal(
        <div
          ref={menuRef}
          className="fixed flex flex-col items-end gap-3"
          style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 120, width: 'min(21rem, calc(100vw - 2rem))' }}
        >
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                id="mi-local-quick-menu"
                role="menu"
                initial={{ opacity: 0, y: 14, scale: 0.96, transformOrigin: 'bottom right' }}
                animate={{ opacity: 1, y: 0, scale: 1, transformOrigin: 'bottom right' }}
                exit={{ opacity: 0, y: 10, scale: 0.97, transformOrigin: 'bottom right' }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="max-h-[min(28rem,calc(100dvh-8rem))] w-full overflow-y-auto overscroll-contain rounded-[1.5rem] border border-stone-200 bg-white p-2.5 shadow-2xl"
              >
                <div className="mb-2 flex items-center justify-between rounded-2xl bg-gradient-to-r from-stone-900 to-emerald-950 px-4 py-3 text-white">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">Mi local</p>
                    <p className="mt-0.5 truncate text-[11px] text-emerald-200/90">{user.empresa || user.email}</p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <Store className="h-4 w-4" />
                  </span>
                </div>

                {navGroups.map((group) => (
                  <div key={group.label} className="mb-2 last:mb-0">
                    <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-stone-400">{group.label}</p>
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = !item.href && activeSection === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick(item)}
                          className={`mt-1 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                            isActive ? 'bg-emerald-50 text-emerald-900' : 'text-stone-700 hover:bg-stone-50'
                          }`}
                        >
                          <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-700' : 'text-stone-400'}`} />
                          <span className="flex-1">{item.label}</span>
                          {item.external ? <ExternalLink className="h-3.5 w-3.5 text-stone-300" /> : isActive ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : null}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            aria-label="Abrir menú de Mi local"
            aria-expanded={menuOpen}
            aria-controls="mi-local-quick-menu"
            className="inline-flex h-14 items-center gap-2.5 rounded-full bg-emerald-800 px-5 text-white shadow-xl shadow-emerald-950/25 transition hover:bg-emerald-700"
          >
            <AnimatePresence mode="wait" initial={false}>
              {menuOpen ? (
                <motion.span key="close" initial={{ rotate: -45, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 45, opacity: 0 }}>
                  <X className="h-5 w-5" />
                </motion.span>
              ) : (
                <motion.span key="menu" initial={{ rotate: 45, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -45, opacity: 0 }}>
                  <Menu className="h-5 w-5" />
                </motion.span>
              )}
            </AnimatePresence>
            <span className="text-sm font-bold">Mi local</span>
          </motion.button>
        </div>,
        document.body,
      )}
    </main>
  );
}
