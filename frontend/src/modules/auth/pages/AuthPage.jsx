import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Leaf,
  Lock,
  LogIn,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sprout,
  Store,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth, testUsers } from '@/modules/auth/context/AuthContext';
import { useTimeout } from '@/shared/hooks/useTimeout';
import Logo from '@/shared/components/ui/Logo';
import SafeImage from '@/shared/components/ui/SafeImage';
import FieldHint from '@/shared/components/ui/FieldHint';
import {
  onlyDigits,
  stripSpaces,
  validateEmailField,
  validateNumericLength,
  validateRequiredText,
} from '@/shared/utils/validators';
import { companies } from '@/shared/data/mockData';

const sectorOptions = ['Café', 'Cacao', 'Frutas', 'Insumos', 'Maquinaria', 'Lácteos', 'Hortalizas', 'Otro'];

/* ── Estilos compartidos ─────────────────────────────────────── */
const inputClass =
  'w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder-stone-400 outline-none transition-all focus:border-lime-400/60 focus:bg-white/[0.1] focus:ring-2 focus:ring-lime-400/20';

const labelClass = 'mb-1.5 flex items-center gap-1 text-xs font-semibold text-stone-300';

/* ── Vista de inicio de sesión ───────────────────────────────── */
function LoginForm({ onDone }) {
  const { login } = useAuth();
  const schedule = useTimeout();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const emailError = validateEmailField(email);
  const passwordError = password.trim() ? '' : 'Ingresa tu contraseña.';
  const isFormValid = !emailError && !passwordError;

  const submit = (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setError('');
    if (!isFormValid || loading) return;

    setLoading(true);
    schedule(async () => {
      const result = await login(email.trim().toLowerCase(), password);
      setLoading(false);
      if (result.ok) onDone(result.user, false);
      else setError(result.error);
    }, 250);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {error && (
        <div className="animate-fade-in rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-200">
          {error}
        </div>
      )}

      <div>
        <label className={labelClass}>
          <Mail className="h-3.5 w-3.5 text-lime-300" /> Email corporativo <span className="text-red-300">*</span>
        </label>
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => { setEmail(stripSpaces(e.target.value)); setError(''); }}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            placeholder="empresa@correo.com"
            className={`${inputClass} pl-10 ${touched.email && emailError ? 'border-red-400/70' : ''}`}
          />
        </div>
        <FieldHint
          touched={touched.email}
          error={emailError}
          hint="Sin espacios · ej: empresa@correo.com"
          errorClassName="text-red-300"
          hintClassName="text-stone-400"
        />
      </div>

      <div>
        <label className={labelClass}>
          <Lock className="h-3.5 w-3.5 text-lime-300" /> Contraseña <span className="text-red-300">*</span>
        </label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type={showPw ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            placeholder="••••••••"
            className={`${inputClass} pl-10 pr-11 ${touched.password && passwordError ? 'border-red-400/70' : ''}`}
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 transition-colors hover:text-stone-200"
            aria-label={showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <FieldHint
          touched={touched.password}
          error={passwordError}
          errorClassName="text-red-300"
        />
      </div>

      <button
        type="submit"
        disabled={!isFormValid || loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 py-3 text-sm font-bold text-green-950 shadow-lg shadow-yellow-500/20 transition-all duration-200 hover:scale-[1.02] hover:shadow-yellow-400/35 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
      >
        <LogIn className="h-4 w-4" />
        {loading ? 'Verificando...' : 'Iniciar sesión'}
      </button>

      <div className="pt-2">
        <div className="mb-2.5 flex items-center gap-2">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Cuentas de prueba</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>
        <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
          {testUsers.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => {
                setEmail(u.email);
                setPassword(u.password);
                setTouched({ email: true, password: true });
                setError('');
              }}
              className="group flex w-full items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-left transition-all hover:border-lime-400/30 hover:bg-lime-400/10"
            >
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/10 text-sm text-lime-200">
                {u.empresa?.[0]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-stone-200">{u.empresa}</span>
                <span className="block truncate text-[10px] text-stone-500">{u.email}</span>
              </span>
              <BadgeCheck className="h-3.5 w-3.5 flex-shrink-0 text-lime-300/70" />
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}

/* ── Vista de registro ───────────────────────────────────────── */
function RegisterForm({ onDone }) {
  const { register } = useAuth();
  const schedule = useTimeout();
  const [tipo, setTipo] = useState('empresa');
  const [form, setForm] = useState({
    tipo: 'empresa', nombreCompleto: '', empresa: '', nit: '', sector: '',
    location: '', email: '', phone: '', employees: '', description: '',
    password: '', confirm: '',
  });
  const [touched, setTouched] = useState({});
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isPersona = tipo === 'persona';
  const touch = (key) => setTouched((t) => ({ ...t, [key]: true }));
  const set = (key, transform) => (e) => {
    const raw = e.target.value;
    const val = transform ? transform(raw) : raw;
    setForm((f) => ({ ...f, [key]: val }));
    setError('');
  };
  const switchTipo = (t) => { setTipo(t); setForm((f) => ({ ...f, tipo: t })); };

  const errors = useMemo(() => {
    const e = {};
    if (isPersona) {
      e.nombreCompleto = validateRequiredText(form.nombreCompleto, { label: 'tu nombre completo', min: 2 });
    } else {
      e.empresa = validateRequiredText(form.empresa, { label: 'el nombre de la empresa', min: 2 });
      e.nit = validateNumericLength(form.nit, { label: 'el NIT', min: 7, max: 15 });
    }
    e.sector = form.sector.trim() ? '' : 'Selecciona un sector.';
    e.location = validateRequiredText(form.location, { label: 'el departamento', min: 2 });
    e.email = validateEmailField(form.email);
    e.phone = validateNumericLength(form.phone, { label: 'tu teléfono o WhatsApp', min: 7, max: 12 });
    if (!form.password) e.password = 'Escribe una contraseña.';
    else if (form.password.length < 4) e.password = 'Mínimo 4 caracteres.';
    else e.password = '';
    if (!form.confirm) e.confirm = 'Confirma tu contraseña.';
    else if (form.confirm !== form.password) e.confirm = 'Las contraseñas no coinciden.';
    else e.confirm = '';
    e.terms = acceptedTerms ? '' : 'Debes aceptar los términos.';
    return e;
  }, [form, isPersona, acceptedTerms]);

  const isFormValid = useMemo(() => Object.values(errors).every((v) => !v), [errors]);

  const submit = (e) => {
    e.preventDefault();
    setTouched({
      nombreCompleto: true, empresa: true, nit: true, sector: true,
      location: true, email: true, phone: true, password: true, confirm: true, terms: true,
    });
    setError('');
    if (!isFormValid || loading) return;

    setLoading(true);
    schedule(async () => {
      const result = await register({ ...form, email: form.email.trim().toLowerCase() });
      setLoading(false);
      if (result.ok) onDone(result.user, true);
      else setError(result.error);
    }, 250);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      {error && (
        <div className="animate-fade-in rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {[
          { id: 'empresa', icon: Building2, label: 'Empresa' },
          { id: 'persona', icon: User, label: 'Persona natural' },
        ].map(({ id, icon: Icon, label }) => {
          const active = tipo === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => switchTipo(id)}
              className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition-all ${
                active
                  ? 'border-lime-400/60 bg-lime-400/15 text-white'
                  : 'border-white/10 bg-white/[0.04] text-stone-400 hover:border-white/20'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {isPersona ? (
          <div className="sm:col-span-2">
            <label className={labelClass}><User className="h-3.5 w-3.5 text-lime-300" /> Nombre completo <span className="text-red-300">*</span></label>
            <input
              value={form.nombreCompleto}
              onChange={set('nombreCompleto')}
              onBlur={() => touch('nombreCompleto')}
              placeholder="Ej: Carlos Ramírez"
              required
              maxLength={60}
              className={`${inputClass} ${touched.nombreCompleto && errors.nombreCompleto ? 'border-red-400/70' : ''}`}
            />
            <FieldHint touched={touched.nombreCompleto} error={errors.nombreCompleto} hint="Mínimo 2 caracteres" errorClassName="text-red-300" />
          </div>
        ) : (
          <>
            <div className="sm:col-span-2">
              <label className={labelClass}><Building2 className="h-3.5 w-3.5 text-lime-300" /> Nombre de la empresa <span className="text-red-300">*</span></label>
              <input
                value={form.empresa}
                onChange={set('empresa')}
                onBlur={() => touch('empresa')}
                placeholder="Ej: Café La Esperanza SAS"
                required
                maxLength={60}
                className={`${inputClass} ${touched.empresa && errors.empresa ? 'border-red-400/70' : ''}`}
              />
              <FieldHint touched={touched.empresa} error={errors.empresa} hint="Mínimo 2 caracteres" errorClassName="text-red-300" />
            </div>
            <div>
              <label className={labelClass}><FileText className="h-3.5 w-3.5 text-lime-300" /> NIT <span className="text-red-300">*</span></label>
              <input
                type="text"
                inputMode="numeric"
                value={form.nit}
                onChange={set('nit', (v) => onlyDigits(v, 15))}
                onBlur={() => touch('nit')}
                placeholder="900123456"
                required
                maxLength={15}
                className={`${inputClass} ${touched.nit && errors.nit ? 'border-red-400/70' : ''}`}
              />
              <FieldHint touched={touched.nit} error={errors.nit} hint="Solo números · 7 a 15 dígitos" errorClassName="text-red-300" />
            </div>
          </>
        )}

        <div>
          <label className={labelClass}><Sprout className="h-3.5 w-3.5 text-lime-300" /> {isPersona ? 'Actividad / sector' : 'Sector agropecuario'} <span className="text-red-300">*</span></label>
          <select
            value={form.sector}
            onChange={set('sector')}
            onBlur={() => touch('sector')}
            required
            className={`${inputClass} [&>option]:text-stone-900 ${touched.sector && errors.sector ? 'border-red-400/70' : ''}`}
          >
            <option value="" disabled>Selecciona un sector</option>
            {sectorOptions.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <FieldHint touched={touched.sector} error={errors.sector} errorClassName="text-red-300" />
        </div>

        <div>
          <label className={labelClass}><MapPin className="h-3.5 w-3.5 text-lime-300" /> Ubicación (departamento) <span className="text-red-300">*</span></label>
          <input
            value={form.location}
            onChange={set('location')}
            onBlur={() => touch('location')}
            placeholder="Ej: Huila"
            required
            maxLength={40}
            className={`${inputClass} ${touched.location && errors.location ? 'border-red-400/70' : ''}`}
          />
          <FieldHint touched={touched.location} error={errors.location} errorClassName="text-red-300" />
        </div>

        {!isPersona && (
          <div>
            <label className={labelClass}><Users className="h-3.5 w-3.5 text-lime-300" /> Número de empleados</label>
            <select value={form.employees} onChange={set('employees')} className={`${inputClass} [&>option]:text-stone-900`}>
              <option value="" disabled>Selecciona</option>
              {['1-5', '5-10', '10-20', '20-50', '50-100', '100+'].map((n) => (
                <option key={n} value={n}>{n} empleados</option>
              ))}
            </select>
          </div>
        )}

        <div className={isPersona ? 'sm:col-span-2' : ''}>
          <label className={labelClass}><Globe className="h-3.5 w-3.5 text-lime-300" /> {isPersona ? 'Email personal' : 'Email corporativo'} <span className="text-red-300">*</span></label>
          <input
            type="email"
            value={form.email}
            onChange={set('email', stripSpaces)}
            onBlur={() => touch('email')}
            placeholder="usuario@correo.com"
            required
            maxLength={80}
            className={`${inputClass} ${touched.email && errors.email ? 'border-red-400/70' : ''}`}
          />
          <FieldHint touched={touched.email} error={errors.email} hint="Sin espacios · formato nombre@dominio.com" errorClassName="text-red-300" />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}><Phone className="h-3.5 w-3.5 text-lime-300" /> {isPersona ? 'Teléfono / WhatsApp' : 'WhatsApp empresarial'} <span className="text-red-300">*</span></label>
          <input
            type="text"
            inputMode="numeric"
            value={form.phone}
            onChange={set('phone', (v) => onlyDigits(v, 12))}
            onBlur={() => touch('phone')}
            placeholder="3000000000"
            required
            maxLength={12}
            className={`${inputClass} ${touched.phone && errors.phone ? 'border-red-400/70' : ''}`}
          />
          <FieldHint touched={touched.phone} error={errors.phone} hint="Solo números · 7 a 12 dígitos" errorClassName="text-red-300" />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}><Leaf className="h-3.5 w-3.5 text-lime-300" /> {isPersona ? '¿A qué te dedicas en el agro?' : '¿A qué se dedica tu empresa?'}</label>
          <textarea value={form.description} onChange={set('description')} rows={2} maxLength={200}
            placeholder={isPersona ? 'Contanos brevemente qué producís o comercializás...' : 'Contanos brevemente qué producen o exportan...'}
            className={`${inputClass} resize-none`} />
        </div>

        <div>
          <label className={labelClass}><Lock className="h-3.5 w-3.5 text-lime-300" /> Contraseña <span className="text-red-300">*</span></label>
          <input
            type="password"
            value={form.password}
            onChange={set('password')}
            onBlur={() => touch('password')}
            placeholder="Mínimo 4 caracteres"
            required
            maxLength={40}
            className={`${inputClass} ${touched.password && errors.password ? 'border-red-400/70' : ''}`}
          />
          <FieldHint touched={touched.password} error={errors.password} hint="Mínimo 4 caracteres" errorClassName="text-red-300" />
        </div>
        <div>
          <label className={labelClass}><Lock className="h-3.5 w-3.5 text-lime-300" /> Confirmar contraseña <span className="text-red-300">*</span></label>
          <input
            type="password"
            value={form.confirm}
            onChange={set('confirm')}
            onBlur={() => touch('confirm')}
            placeholder="Repite la contraseña"
            required
            maxLength={40}
            className={`${inputClass} ${touched.confirm && errors.confirm ? 'border-red-400/70' : ''}`}
          />
          <FieldHint touched={touched.confirm} error={errors.confirm} errorClassName="text-red-300" />
        </div>
      </div>

      <div>
        <div className="flex items-start gap-2 pt-1">
          <input
            type="checkbox"
            required
            id="terms"
            checked={acceptedTerms}
            onChange={(e) => { setAcceptedTerms(e.target.checked); touch('terms'); }}
            className="mt-0.5 accent-lime-400"
          />
          <label htmlFor="terms" className="text-[11px] leading-snug text-stone-400">
            Acepto los <span className="font-medium text-lime-300">Términos de Uso</span> y la{' '}
            <span className="font-medium text-lime-300">Política de Privacidad</span> de CropFind. <span className="text-red-300">*</span>
          </label>
        </div>
        <FieldHint touched={touched.terms} error={errors.terms} errorClassName="text-red-300" />
      </div>

      <button
        type="submit"
        disabled={!isFormValid || loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 py-3 text-sm font-bold text-green-950 shadow-lg shadow-yellow-500/20 transition-all duration-200 hover:scale-[1.02] hover:shadow-yellow-400/35 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
      >
        <UserPlus className="h-4 w-4" />
        {loading ? 'Creando tu cuenta...' : isPersona ? 'Crear mi cuenta gratis' : 'Crear mi Local Gratis'}
      </button>
    </form>
  );
}

/* ── Pantalla completa ───────────────────────────────────────── */
const HIGHLIGHTS = [
  { icon: Store, title: 'Compra y vende directo', text: 'Sin intermediarios, con condiciones claras.' },
  { icon: ShieldCheck, title: 'Proveedores verificados', text: 'Confianza respaldada por verificación documental.' },
  { icon: Leaf, title: 'Todo el agro colombiano', text: 'Café, cacao, frutas, granos, insumos y más.' },
];

/* Banner de bienvenida tras iniciar sesión. Vive hasta que la persona hace
   scroll o toca la pantalla; cualquier clic lo cierra y, si es sobre el
   banner, además navega a Mi Local. Se monta dentro del <Toaster> (sonner). */
function WelcomeToast({ id, empresa, slug, onOpen }) {
  useEffect(() => {
    // El scroll de la página lo retira; capture cubre contenedores con scroll
    // propio. Cualquier toque/clic en la pantalla también lo cierra.
    const dismiss = () => toast.dismiss(id);
    const onScroll = () => dismiss();
    const onPointerDown = () => dismiss();
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('pointerdown', onPointerDown, { capture: true });
    return () => {
      window.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
    };
  }, [id]);

  const go = () => { toast.dismiss(id); onOpen(); };

  // El logo real vive en el directorio de empresas (mockData), no en la sesión.
  const company = companies.find((c) => c.slug === slug) || companies.find((c) => c.name === empresa);
  const logo = company?.logo;
  const hasImageLogo = typeof logo === 'string' && (logo.startsWith('http://') || logo.startsWith('https://'));

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={go}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') go(); }}
      className="flex w-[440px] max-w-[92vw] cursor-pointer items-center gap-4 rounded-2xl border border-stone-200 bg-stone-50 p-4 shadow-2xl shadow-black/25"
    >
      <span
        className="flex h-14 w-14 flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 bg-green-600 text-lime-200"
        style={{ borderColor: company?.logoColor || '#166534' }}
      >
        {hasImageLogo ? (
          <SafeImage src={logo} alt={empresa || 'Empresa'} width={56} height={56} loading="eager" decoding="async" className="h-full w-full object-cover" fallback="Empresa" />
        ) : typeof logo === 'string' && logo ? (
          <span className="text-2xl">{logo}</span>
        ) : (
          <Sprout className="h-6 w-6" strokeWidth={1.9} />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="font-display text-xs font-semibold uppercase tracking-wide text-green-700">
          ¡Bienvenido de vuelta!
        </p>
        <p className="truncate font-display text-base font-extrabold leading-tight text-green-950">
          {empresa}
        </p>
        <p className="mt-1 text-xs leading-snug text-stone-600">
          Entra a tu local y mira cómo le fue mientras estabas fuera.
        </p>
      </div>

      <span className="group flex flex-shrink-0 items-center gap-1.5 rounded-full bg-green-700 px-4 py-2.5 text-xs font-bold text-stone-50 transition-all hover:bg-green-600">
        Mi Local
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2.2} />
      </span>
    </div>
  );
}

export default function AuthPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const mode = params.get('mode') === 'register' ? 'register' : 'login';
  const setMode = (m) => setParams({ mode: m }, { replace: true });

  const heading = useMemo(
    () => (mode === 'login'
      ? { title: 'Hola de nuevo', text: 'Ingresa y sigue construyendo tu red agroindustrial.' }
      : { title: 'Crea tu cuenta en CropFind', text: 'Empresas y personas del agro, en una sola vitrina.' }),
    [mode],
  );

  const handleDone = (authedUser, isNew) => {
    // Aviso de bienvenida: banner horizontal que vive hasta que la persona
    // haga scroll o toque cualquier parte de la pantalla. Al tocarlo lleva a
    // Mi Local. Se controla con un componente propio para poder enganchar los
    // listeners de scroll/click mientras está visible.
    toast.custom(
      (id) => <WelcomeToast id={id} empresa={authedUser?.empresa} slug={authedUser?.slug} onOpen={() => navigate('/mi-local')} />,
      { position: 'top-right', duration: Infinity, unstyled: true },
    );
    navigate(isNew ? '/mi-local' : '/', { replace: true });
  };

  return (
    <main className="relative min-h-screen bg-gradient-to-b from-green-950 via-emerald-950 to-earth-950 lg:grid lg:grid-cols-2">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_10%,rgba(255,195,0,0.16),transparent_45%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_85%,rgba(176,199,68,0.18),transparent_45%)]"
      />

      {/* ── Panel izquierdo: imagen agro + marca ─────────────── */}
      <aside className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between">
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=75"
          alt="Campos de cultivo colombianos"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-green-950/95 via-green-950/70 to-emerald-950/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-green-950/90 via-transparent to-green-950/40" />

        <div className="relative z-10 p-10 xl:p-14">
          <Link to="/" className="group inline-flex items-center gap-3">
            <Logo className="h-11 w-11 rounded-xl shadow-lg" />
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl font-extrabold text-white">
                Crop<span className="text-lime-300">Find</span>
              </span>
              <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-stone-300">
                Centro comercial digital del agro
              </span>
            </div>
          </Link>
        </div>

        <div className="relative z-10 p-10 xl:p-14">
          <h2 className="max-w-md font-display text-3xl font-extrabold leading-tight tracking-[-0.02em] text-white xl:text-4xl">
            El campo colombiano,{' '}
            <span className="bg-gradient-to-r from-lime-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
              conectado al mercado
            </span>
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-200/90">
            Únete al centro comercial digital donde empresas y productores compran, venden y cierran acuerdos sin intermediarios.
          </p>

          <ul className="mt-8 space-y-4">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-lime-300 backdrop-blur-sm">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block text-sm font-bold text-white">{title}</span>
                  <span className="block text-xs text-stone-300">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* ── Panel derecho: formulario ────────────────────────── */}
      <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-8 lg:min-h-0">
        {/* En móvil, marca compacta arriba (el panel de imagen se oculta) */}
        <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
          <Logo className="h-9 w-9 rounded-xl" />
          <span className="font-display text-lg font-extrabold text-white">
            Crop<span className="text-lime-300">Find</span>
          </span>
        </Link>

        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
          <div className="mb-6">
            <Link
              to="/"
              className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-400 transition-colors hover:text-stone-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Volver al inicio
            </Link>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">{heading.title}</h1>
            <p className="mt-1.5 text-sm text-stone-300">{heading.text}</p>
          </div>

          {/* Selector login / registro */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-black/20 p-1">
            {[
              { id: 'login', icon: LogIn, label: 'Iniciar sesión' },
              { id: 'register', icon: UserPlus, label: 'Registro' },
            ].map(({ id, icon: Icon, label }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  aria-pressed={active}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 text-green-950 shadow'
                      : 'text-stone-400 hover:text-stone-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              );
            })}
          </div>

          {mode === 'login' ? <LoginForm onDone={handleDone} /> : <RegisterForm onDone={handleDone} />}
        </div>

        <p className="mt-6 flex items-center gap-2 text-center text-[11px] text-stone-500">
          <ShieldCheck className="h-3.5 w-3.5 text-lime-300/70" />
          Tus datos se usan solo para tu perfil público en CropFind.
        </p>
      </section>
    </main>
  );
}
