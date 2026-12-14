import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Bot,
  Boxes,
  Check,
  CircleDollarSign,
  Clock3,
  Eye,
  EyeOff,
  History,
  MessageCircle,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';
import { useAuth } from '@/modules/auth/context/AuthContext';
import { useInventory } from '@/modules/inventory/context/InventoryContext';
import {
  STOCK_STATUS,
  getStockStatus,
  sanitizeWhatsappNumber,
} from '@/modules/inventory/utils/inventory';
import SafeImage from '@/shared/components/ui/SafeImage';
import StockMovementModal from '@/modules/inventory/components/StockMovementModal';
import InventoryAgentDrawer from '@/modules/inventory/components/InventoryAgentDrawer';
import WhatsAppDemoModal from '@/modules/inventory/components/WhatsAppDemoModal';

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('es-CO');

const dateFormatter = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const STATUS_TONE = {
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-700',
  rose: 'border-rose-200 bg-rose-50 text-rose-700',
};

const STATUS_BAR = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
};

const STATUS_ORDER = { out: 0, low: 1, ok: 2 };

const FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'low', label: 'Stock bajo' },
  { id: 'out', label: 'Agotados' },
  { id: 'ok', label: 'Saludables' },
];

const MOVEMENT_META = {
  entrada: { label: 'Entrada', icon: ArrowDownLeft, tone: 'text-emerald-700 bg-emerald-50' },
  salida: { label: 'Salida', icon: ArrowUpRight, tone: 'text-rose-700 bg-rose-50' },
  ajuste: { label: 'Ajuste', icon: SlidersHorizontal, tone: 'text-sky-700 bg-sky-50' },
  agotado: { label: 'Agotado', icon: AlertTriangle, tone: 'text-amber-700 bg-amber-50' },
};

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className='flex items-start justify-between gap-3 rounded-xl border border-stone-200 bg-white px-3.5 py-3'>
      <div className='min-w-0'>
        <p className='text-xs font-bold text-stone-800'>{label}</p>
        <p className='mt-0.5 text-[10px] leading-relaxed text-stone-500'>{description}</p>
      </div>
      <button
        type='button'
        role='switch'
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
          checked ? 'bg-emerald-600' : 'bg-stone-300'
        }`}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

function InventoryRow({ item, onAgent, onAdjust, onSimulate, onToggleOut }) {
  const statusKey = getStockStatus(item);
  const status = STOCK_STATUS[statusKey] || STOCK_STATUS.ok;
  const barWidth = Math.max(
    statusKey === 'out' ? 0 : 6,
    Math.min(100, Math.round((item.stock / Math.max(item.threshold * 4, 1)) * 100)),
  );
  const isOut = statusKey === 'out';

  return (
    <article
      className={`rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md ${
        isOut
          ? 'border-rose-200/80'
          : statusKey === 'low'
            ? 'border-amber-200/80'
            : 'border-stone-200'
      }`}
    >
      <div className='flex flex-col gap-4 lg:flex-row lg:items-center'>
        <div className='flex min-w-0 flex-1 items-center gap-3'>
          <div className='relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-stone-100'>
            {item.image ? (
              <SafeImage
                src={item.image}
                alt={item.name}
                width={96}
                height={96}
                loading='lazy'
                className='h-full w-full object-cover'
                fallback=''
              />
            ) : (
              <div className='flex h-full w-full items-center justify-center text-stone-400'>
                <Package className='h-5 w-5' />
              </div>
            )}
          </div>
          <div className='min-w-0 flex-1'>
            <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
              <h3 className='truncate text-sm font-bold text-stone-900'>{item.name}</h3>
              {item.source === 'custom' && (
                <span className='rounded-full bg-sky-50 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-sky-700'>
                  Nuevo
                </span>
              )}
            </div>
            <p className='mt-0.5 truncate text-[11px] text-stone-500'>
              {item.category} · {currencyFormatter.format(item.price)} / {item.unit}
            </p>
            <div className='mt-2 flex items-center gap-2'>
              <div className='h-1.5 w-full max-w-40 overflow-hidden rounded-full bg-stone-100'>
                <div
                  className={`h-full rounded-full transition-all ${STATUS_BAR[status.tone]}`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              <span className='shrink-0 text-[9px] font-semibold text-stone-400'>
                umbral {item.threshold}
              </span>
            </div>
          </div>
        </div>

        <div className='flex flex-wrap items-center gap-x-5 gap-y-2 lg:w-[390px] lg:shrink-0'>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_TONE[status.tone]}`}
          >
            {statusKey === 'out' ? (
              <EyeOff className='h-3 w-3' />
            ) : statusKey === 'low' ? (
              <AlertTriangle className='h-3 w-3' />
            ) : (
              <Check className='h-3 w-3' />
            )}
            {status.label}
          </span>
          <div className='min-w-16'>
            <p className='text-[9px] font-bold uppercase tracking-wide text-stone-400'>Stock</p>
            <p className='text-sm font-black text-stone-800'>
              {numberFormatter.format(item.stock)}{' '}
              <span className='text-[10px] font-medium text-stone-500'>{item.unit}</span>
            </p>
          </div>
          <div className='min-w-20'>
            <p className='text-[9px] font-bold uppercase tracking-wide text-stone-400'>Valor</p>
            <p className='text-xs font-bold text-stone-700'>
              {currencyFormatter.format(item.stock * item.price)}
            </p>
          </div>
          <div className='hidden min-w-24 sm:block'>
            <p className='text-[9px] font-bold uppercase tracking-wide text-stone-400'>Auto agotado</p>
            <p className={`text-[11px] font-bold ${item.autoOutOfStock ? 'text-emerald-700' : 'text-stone-400'}`}>
              {item.autoOutOfStock ? 'Activado' : 'Desactivado'}
            </p>
          </div>
        </div>

        <div className='flex shrink-0 items-center gap-1.5 lg:justify-end'>
          <button
            type='button'
            onClick={() => onAgent(item.productId)}
            title='Abrir agente AgroStock AI'
            aria-label={`Abrir agente para ${item.name}`}
            className='flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100'
          >
            <Bot className='h-4 w-4' />
          </button>
          <button
            type='button'
            onClick={() => onAdjust(item.productId)}
            title='Ajustar stock o umbral'
            aria-label={`Ajustar ${item.name}`}
            className='flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-500 transition hover:border-stone-300 hover:bg-stone-50'
          >
            <SlidersHorizontal className='h-4 w-4' />
          </button>
          <button
            type='button'
            onClick={() => onSimulate(item.productId)}
            disabled={item.stock <= 0}
            title='Simular una venta'
            aria-label={`Simular venta de ${item.name}`}
            className='flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-500 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700 disabled:cursor-not-allowed disabled:opacity-30'
          >
            <Zap className='h-4 w-4' />
          </button>
          <button
            type='button'
            onClick={() => onToggleOut(item)}
            title={item.outOfStock ? 'Volver a publicar' : 'Marcar como agotado'}
            aria-label={item.outOfStock ? `Volver a publicar ${item.name}` : `Marcar ${item.name} como agotado`}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
              item.outOfStock
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'border-stone-200 bg-white text-stone-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600'
            }`}
          >
            {item.outOfStock ? <Eye className='h-4 w-4' /> : <EyeOff className='h-4 w-4' />}
          </button>
        </div>
      </div>
      <p className='mt-3 border-t border-stone-100 pt-2.5 text-[10px] text-stone-400'>
        {statusKey === 'out'
          ? 'Sin existencias. El marketplace lo muestra como Agotado cuando la publicación está marcada.'
          : statusKey === 'low'
            ? `Quedan ${item.stock} ${item.unit}; el agente ya envió la alerta y espera tu decisión.`
            : `Inventario saludable. El agente avisará cuando baje a ${item.threshold} ${item.unit} o menos.`}
      </p>
    </article>
  );
}

export default function InventoryPage() {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();
  const {
    items,
    summary,
    alerts,
    isReady,
    whatsappNumber,
    whatsappEnabled,
    inAppEnabled,
    waMessages,
    syncCatalog,
    updateSettings,
    resetDemo,
    simulateSale,
    markOutOfStock,
    markAvailable,
  } = useInventory();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [movementItemId, setMovementItemId] = useState(null);
  const [agentOpen, setAgentOpen] = useState(false);
  const [agentItemId, setAgentItemId] = useState(null);
  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const [whatsappDraft, setWhatsappDraft] = useState(whatsappNumber || '');
  const syncedRef = useRef(false);

  useEffect(() => {
    setWhatsappDraft(whatsappNumber || '');
  }, [whatsappNumber]);

  useEffect(() => {
    if (!isReady || syncedRef.current) return;
    syncedRef.current = true;
    syncCatalog();
  }, [isReady, syncCatalog]);

  useEffect(() => {
    if (!isReady || !user?.id || alerts.length === 0) return undefined;
    const key = `cropfind_inventory_agent_seen_${user.id}`;
    let seen = false;
    try {
      seen = sessionStorage.getItem(key) === '1';
    } catch {
      seen = false;
    }
    if (seen) return undefined;

    const timer = setTimeout(() => {
      const openDemo = () => {
        setAgentItemId(String(alerts[0].productId));
        setAgentOpen(true);
      };
      try {
        sessionStorage.setItem(key, '1');
      } catch {
        openDemo();
        return;
      }
      openDemo();
    }, 900);
    return () => clearTimeout(timer);
  }, [isReady, user?.id, alerts]);

  const categories = useMemo(
    () =>
      Array.from(new Set(items.map((item) => item.category).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, 'es'),
      ),
    [items],
  );

  const filteredItems = useMemo(() => {
    const search = query.trim().toLowerCase();
    return items
      .filter((item) => {
        const status = getStockStatus(item);
        if (statusFilter !== 'all' && status !== statusFilter) return false;
        if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
        if (!search) return true;
        return `${item.name} ${item.category}`.toLowerCase().includes(search);
      })
      .sort(
        (a, b) =>
          STATUS_ORDER[getStockStatus(a)] - STATUS_ORDER[getStockStatus(b)] ||
          a.name.localeCompare(b.name, 'es'),
      );
  }, [items, query, statusFilter, categoryFilter]);

  const recentHistory = useMemo(
    () =>
      items
        .flatMap((item) =>
          (item.history || []).map((entry) => ({
            ...entry,
            itemName: item.name,
            unit: item.unit,
          })),
        )
        .sort((a, b) => (new Date(b.at).getTime() || 0) - (new Date(a.at).getTime() || 0))
        .slice(0, 8),
    [items],
  );

  const movementItem = useMemo(
    () => items.find((item) => String(item.productId) === String(movementItemId)) || null,
    [items, movementItemId],
  );

  const agentItem = useMemo(() => {
    const selected = items.find((item) => String(item.productId) === String(agentItemId));
    return selected || alerts[0] || null;
  }, [items, agentItemId, alerts]);

  const openAgent = (productId) => {
    if (productId != null) {
      setAgentItemId(String(productId));
    } else if (alerts[0]) {
      setAgentItemId(String(alerts[0].productId));
    } else {
      setAgentItemId(null);
    }
    setAgentOpen(true);
  };

  const handleSync = () => {
    const next = syncCatalog();
    if (next) {
      toast.success('Catálogo sincronizado', {
        description: `${next.items.length} producto(s) vinculados al inventario.`,
      });
    }
  };

  const handleSimulate = (productId) => {
    const result = simulateSale(productId);
    if (!result?.ok) {
      toast.error(result?.error || 'No se pudo simular la venta');
      return;
    }
    toast.success('Venta simulada', {
      description: `«${result.item.name}» quedó con ${result.item.stock} ${result.item.unit}. El agente evaluó el nuevo estado.`,
    });
  };

  const handleToggleOut = (item) => {
    if (item.outOfStock) {
      const result = markAvailable(item.productId);
      if (!result?.ok) {
        toast.error(result?.error || 'No se pudo publicar el producto');
        return;
      }
      toast.success('Producto publicado', {
        description: `«${item.name}» vuelve a mostrarse disponible en el marketplace.`,
      });
      return;
    }
    markOutOfStock(item.productId);
    toast.success('Producto marcado como agotado', {
      description: `«${item.name}» se ocultará de las compras hasta que lo repongas.`,
    });
  };

  const handleSaveWhatsApp = () => {
    const digits = sanitizeWhatsappNumber(whatsappDraft);
    if (digits.length < 10) {
      toast.error('Número de WhatsApp inválido', {
        description: 'Ingresa el número con indicativo de país, por ejemplo +57 300 000 0000.',
      });
      return;
    }
    updateSettings({ whatsappNumber: whatsappDraft.trim() });
    toast.success('WhatsApp del agente actualizado');
  };

  const handleReset = () => {
    if (!window.confirm('Esto restablecerá el inventario demo, el historial y los mensajes. ¿Continuar?')) {
      return;
    }
    resetDemo();
    setAgentOpen(false);
    setWhatsappOpen(false);
    setMovementItemId(null);
    toast.success('Demo restablecida', {
      description: 'El inventario volvió a su estado inicial con una alerta de ejemplo.',
    });
  };

  if (!user) {
    return (
      <main className='flex min-h-[calc(100dvh_-_var(--header-h))] items-center justify-center bg-stone-50 px-4 py-20'>
        <section className='w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-xl shadow-stone-900/5'>
          <span className='mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800'>
            <Boxes className='h-8 w-8' />
          </span>
          <h1 className='mt-5 font-display text-2xl font-bold text-stone-900'>
            Inventario inteligente
          </h1>
          <p className='mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-500'>
            Inicia sesión para controlar tus existencias, recibir alertas del agente
            AgroStock AI y reponer tus productos.
          </p>
          <button
            type='button'
            onClick={() => openAuth('login')}
            className='mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700'
          >
            Iniciar sesión <ArrowLeft className='h-4 w-4 rotate-180' />
          </button>
        </section>
      </main>
    );
  }

  if (!user.verified) {
    return (
      <main className='flex min-h-[calc(100dvh_-_var(--header-h))] items-center justify-center bg-stone-50 px-4 py-20'>
        <section className='w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-xl shadow-stone-900/5'>
          <span className='mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700'>
            <ShieldCheck className='h-8 w-8' />
          </span>
          <h1 className='mt-5 font-display text-2xl font-bold text-stone-900'>
            Verifica tu empresa para gestionar inventario
          </h1>
          <p className='mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-500'>
            Cuando CropFind apruebe tu documentación, podrás vincular tus productos,
            controlar el stock y activar las alertas del agente.
          </p>
          <button
            type='button'
            onClick={() => navigate('/mi-local?utility=documentacion')}
            className='mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700'
          >
            Ir a documentación <ArrowLeft className='h-4 w-4 rotate-180' />
          </button>
        </section>
      </main>
    );
  }

  if (!isReady) {
    return (
      <main className='flex min-h-[calc(100dvh_-_var(--header-h))] items-center justify-center bg-[#f8faf7]'>
        <div className='flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-4 text-sm font-semibold text-stone-600 shadow-sm'>
          <RefreshCw className='h-4 w-4 animate-spin text-emerald-700' />
          Preparando tu inventario...
        </div>
      </main>
    );
  }

  const latestAlert = alerts[0];

  return (
    <main className='min-h-screen bg-[#f8faf7] pb-24 pt-[calc(var(--header-h)_+_1.5rem)] sm:pt-[calc(var(--header-h)_+_2rem)]'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <button
          type='button'
          onClick={() => navigate('/mi-local')}
          className='mb-4 inline-flex items-center gap-2 text-xs font-bold text-stone-500 transition hover:text-emerald-800'
        >
          <ArrowLeft className='h-4 w-4' />
          Volver a Mi Local
        </button>

        <header className='relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-green-950 via-emerald-950 to-stone-900 p-6 text-white shadow-xl sm:p-8'>
          <div className='pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl' />
          <div className='pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-lime-400/10 blur-3xl' />
          <div className='relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
            <div className='max-w-2xl'>
              <div className='inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-200'>
                <Sparkles className='h-3.5 w-3.5' />
                AgroStock AI · Demo funcional
              </div>
              <h1 className='mt-4 font-display text-3xl font-black tracking-tight sm:text-4xl'>
                Inventario inteligente
              </h1>
              <p className='mt-2 max-w-xl text-sm leading-relaxed text-emerald-100/70'>
                Controla existencias de {user.empresa}, recibe alertas del agente cuando
                un producto esté por agotarse y repón con una o varias cantidades.
              </p>
            </div>
            <div className='flex flex-wrap gap-2'>
              <button
                type='button'
                onClick={() => openAgent(null)}
                className='inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-emerald-950 shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-400 active:scale-[0.98]'
              >
                <Bot className='h-4 w-4' />
                Abrir agente
                {alerts.length > 0 && (
                  <span className='rounded-full bg-emerald-950 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-200'>
                    {alerts.length}
                  </span>
                )}
              </button>
              <button
                type='button'
                onClick={() => setWhatsappOpen(true)}
                className='inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15'
              >
                <MessageCircle className='h-4 w-4 text-[#25D366]' />
                WhatsApp demo
                {waMessages.length > 0 && (
                  <span className='rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-extrabold'>
                    {waMessages.length}
                  </span>
                )}
              </button>
              <button
                type='button'
                onClick={() => navigate('/mi-local/tienda')}
                className='inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15'
              >
                <Store className='h-4 w-4' />
                Catálogo
              </button>
            </div>
          </div>
        </header>

        {latestAlert ? (
          <div className='mt-5 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5'>
            <div className='flex items-start gap-3'>
              <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700'>
                <AlertTriangle className='h-5 w-5' />
              </span>
              <div>
                <h2 className='text-sm font-bold text-stone-900'>
                  {alerts.length} producto(s) requieren atención
                </h2>
                <p className='mt-0.5 text-xs leading-relaxed text-stone-600'>
                  «{latestAlert.name}» está en {STOCK_STATUS[getStockStatus(latestAlert)].label.toLowerCase()}.
                  AgroStock AI ya registró la alerta y el mensaje de WhatsApp demo.
                </p>
              </div>
            </div>
            <div className='flex shrink-0 gap-2'>
              <button
                type='button'
                onClick={() => openAgent(latestAlert.productId)}
                className='inline-flex items-center gap-1.5 rounded-xl bg-amber-800 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-amber-700'
              >
                <Bot className='h-3.5 w-3.5' />
                Revisar con agente
              </button>
              <button
                type='button'
                onClick={() => setWhatsappOpen(true)}
                className='inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-white px-3.5 py-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-50'
              >
                <MessageCircle className='h-3.5 w-3.5' />
                Ver mensaje
              </button>
            </div>
          </div>
        ) : (
          <div className='mt-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-5 py-4'>
            <span className='flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700'>
              <Check className='h-5 w-5' />
            </span>
            <div>
              <h2 className='text-sm font-bold text-emerald-900'>Inventario bajo control</h2>
              <p className='mt-0.5 text-xs text-emerald-800/70'>
                Ningún producto cruzó su umbral. El agente sigue monitoreando en segundo plano.
              </p>
            </div>
          </div>
        )}

        <section className='mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4'>
          {[
            { label: 'Productos', value: numberFormatter.format(summary.total), icon: Boxes, tone: 'bg-sky-50 text-sky-700' },
            { label: 'Stock bajo', value: numberFormatter.format(summary.low), icon: AlertTriangle, tone: 'bg-amber-50 text-amber-700' },
            { label: 'Agotados', value: numberFormatter.format(summary.out), icon: EyeOff, tone: 'bg-rose-50 text-rose-700' },
            {
              label: 'Valor inventario',
              value: currencyFormatter.format(summary.value),
              icon: CircleDollarSign,
              tone: 'bg-emerald-50 text-emerald-700',
            },
          ].map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className='rounded-2xl border border-stone-200 bg-white p-4 shadow-sm'>
              <div className='flex items-center justify-between gap-2'>
                <p className='text-[10px] font-bold uppercase tracking-wide text-stone-400'>{label}</p>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                  <Icon className='h-4 w-4' />
                </span>
              </div>
              <p className='mt-2 truncate font-display text-xl font-black text-stone-900 sm:text-2xl'>
                {value}
              </p>
            </div>
          ))}
        </section>

        <section className='mt-6 rounded-3xl border border-stone-200 bg-white shadow-sm'>
          <div className='flex flex-col gap-3 border-b border-stone-100 p-4 sm:p-5'>
            <div className='flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between'>
              <div>
                <h2 className='font-display text-xl font-bold text-stone-900'>Existencias</h2>
                <p className='mt-0.5 text-xs text-stone-500'>
                  {filteredItems.length} de {items.length} producto(s) · umbral y estado en tiempo real
                </p>
              </div>
              <div className='flex flex-wrap gap-2'>
                <button
                  type='button'
                  onClick={handleSync}
                  className='inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-[11px] font-bold text-stone-600 transition hover:bg-stone-50'
                >
                  <RefreshCw className='h-3.5 w-3.5' />
                  Sincronizar catálogo
                </button>
                <button
                  type='button'
                  onClick={() => setWhatsappOpen(true)}
                  className='inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-100'
                >
                  <History className='h-3.5 w-3.5' />
                  Historial WhatsApp
                </button>
              </div>
            </div>

            <div className='flex flex-col gap-2.5 lg:flex-row lg:items-center'>
              <label className='relative min-w-0 flex-1'>
                <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400' />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder='Buscar producto o categoría...'
                  className='w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-xs text-stone-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15'
                />
              </label>
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className='rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-xs font-semibold text-stone-600 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15'
              >
                <option value='all'>Todas las categorías</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <div className='flex gap-1 overflow-x-auto rounded-xl bg-stone-100 p-1'>
                {FILTERS.map((filter) => {
                  const count =
                    filter.id === 'all'
                      ? items.length
                      : filter.id === 'ok'
                        ? summary.total - summary.low - summary.out
                        : summary[filter.id];
                  return (
                    <button
                      key={filter.id}
                      type='button'
                      onClick={() => setStatusFilter(filter.id)}
                      className={`shrink-0 rounded-lg px-3 py-1.5 text-[10px] font-bold transition ${
                        statusFilter === filter.id
                          ? 'bg-white text-emerald-900 shadow-sm'
                          : 'text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      {filter.label} · {count}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className='space-y-2.5 p-3 sm:p-4'>
            {filteredItems.length === 0 ? (
              <div className='rounded-2xl border border-dashed border-stone-300 px-6 py-12 text-center'>
                <Package className='mx-auto h-8 w-8 text-stone-300' />
                <h3 className='mt-3 text-sm font-bold text-stone-700'>
                  {items.length === 0 ? 'Tu catálogo está vacío' : 'No hay productos con ese filtro'}
                </h3>
                <p className='mx-auto mt-1 max-w-sm text-xs leading-relaxed text-stone-500'>
                  {items.length === 0
                    ? 'Publica tu primer producto en el catálogo o sincroniza los productos demo de tu empresa.'
                    : 'Prueba con otra búsqueda, categoría o estado de stock.'}
                </p>
                <button
                  type='button'
                  onClick={items.length === 0 ? handleSync : () => {
                    setQuery('');
                    setStatusFilter('all');
                    setCategoryFilter('all');
                  }}
                  className='mt-4 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600'
                >
                  {items.length === 0 ? 'Sincronizar catálogo' : 'Limpiar filtros'}
                </button>
              </div>
            ) : (
              filteredItems.map((item) => (
                <InventoryRow
                  key={item.productId}
                  item={item}
                  onAgent={openAgent}
                  onAdjust={setMovementItemId}
                  onSimulate={handleSimulate}
                  onToggleOut={handleToggleOut}
                />
              ))
            )}
          </div>
        </section>

        <section className='mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]'>
          <div className='rounded-3xl border border-stone-200 bg-white p-5 shadow-sm'>
            <div className='flex items-center justify-between gap-3'>
              <div>
                <h2 className='font-display text-lg font-bold text-stone-900'>Movimientos recientes</h2>
                <p className='text-xs text-stone-500'>Entradas, salidas y ajustes guardados por el agente.</p>
              </div>
              <span className='flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 text-stone-500'>
                <Clock3 className='h-4 w-4' />
              </span>
            </div>
            {recentHistory.length === 0 ? (
              <div className='mt-5 rounded-2xl border border-dashed border-stone-200 px-5 py-8 text-center'>
                <p className='text-xs text-stone-500'>
                  Aún no hay movimientos. Usa el botón de rayo para simular una venta o abre el agente.
                </p>
              </div>
            ) : (
              <div className='mt-4 divide-y divide-stone-100'>
                {recentHistory.map((entry, index) => {
                  const meta = MOVEMENT_META[entry.type] || MOVEMENT_META.ajuste;
                  const Icon = meta.icon;
                  const quantity =
                    entry.type === 'ajuste'
                      ? `${entry.qty} ${entry.unit}`
                      : `${entry.type === 'salida' ? '-' : '+'}${entry.qty} ${entry.unit}`;
                  return (
                    <div key={`${entry.itemName}-${entry.at}-${index}`} className='flex items-start gap-3 py-3'>
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.tone}`}>
                        <Icon className='h-4 w-4' />
                      </span>
                      <div className='min-w-0 flex-1'>
                        <div className='flex flex-wrap items-center justify-between gap-2'>
                          <p className='truncate text-xs font-bold text-stone-800'>{entry.itemName}</p>
                          <span className='text-[10px] font-bold text-stone-600'>{quantity}</span>
                        </div>
                        <p className='mt-0.5 truncate text-[10px] text-stone-500'>
                          {meta.label} · {entry.note || 'Sin nota'}
                        </p>
                        <p className='mt-0.5 text-[9px] text-stone-400'>
                          {dateFormatter.format(new Date(entry.at))}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className='rounded-3xl border border-stone-200 bg-white p-5 shadow-sm'>
            <div className='flex items-start justify-between gap-3'>
              <div>
                <h2 className='font-display text-lg font-bold text-stone-900'>Configuración del agente</h2>
                <p className='text-xs text-stone-500'>Canal de alertas y número de WhatsApp demo.</p>
              </div>
              <span className='flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700'>
                <SlidersHorizontal className='h-4 w-4' />
              </span>
            </div>

            <div className='mt-4 space-y-3'>
              <label className='block text-[11px] font-bold text-stone-700'>
                WhatsApp del responsable
                <div className='mt-1.5 flex gap-2'>
                  <input
                    value={whatsappDraft}
                    onChange={(event) => setWhatsappDraft(event.target.value)}
                    placeholder='+57 300 000 0000'
                    className='min-w-0 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs text-stone-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15'
                  />
                  <button
                    type='button'
                    onClick={handleSaveWhatsApp}
                    className='rounded-xl bg-emerald-700 px-3.5 py-2.5 text-[11px] font-bold text-white transition hover:bg-emerald-600'
                  >
                    Guardar
                  </button>
                </div>
              </label>

              <ToggleRow
                label='Notificaciones en la plataforma'
                description='Muestra las alertas del agente en la campana del sitio.'
                checked={inAppEnabled}
                onChange={() => updateSettings({ inAppEnabled: !inAppEnabled })}
              />
              <ToggleRow
                label='Mensajes de WhatsApp demo'
                description='Genera el texto que se enviaría por WhatsApp al cruzar el umbral.'
                checked={whatsappEnabled}
                onChange={() => updateSettings({ whatsappEnabled: !whatsappEnabled })}
              />

              <div className='rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-3 text-[10px] leading-relaxed text-emerald-900/75'>
                <p className='flex items-center gap-1.5 font-bold text-emerald-800'>
                  <MessageCircle className='h-3.5 w-3.5' />
                  Modo demo
                </p>
                <p className='mt-1'>
                  Los mensajes se guardan en este navegador y se abren en WhatsApp con el texto
                  precargado. El envío automático real necesita un backend con WhatsApp Cloud API.
                </p>
              </div>

              <div className='flex flex-wrap gap-2'>
                <button
                  type='button'
                  onClick={() => setWhatsappOpen(true)}
                  className='inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-[11px] font-bold text-stone-600 transition hover:bg-stone-50'
                >
                  <MessageCircle className='h-3.5 w-3.5 text-[#25D366]' />
                  Ver WhatsApp
                </button>
                <button
                  type='button'
                  onClick={handleReset}
                  className='inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100'
                >
                  Reiniciar demo
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <StockMovementModal
        key={movementItem?.productId || 'none'}
        item={movementItem}
        onClose={() => setMovementItemId(null)}
      />
      <InventoryAgentDrawer
        open={agentOpen}
        item={agentItem}
        alerts={alerts}
        onSelectItem={(productId) => setAgentItemId(String(productId))}
        onOpenWhatsApp={() => {
          setAgentOpen(false);
          setWhatsappOpen(true);
        }}
        onClose={() => setAgentOpen(false)}
      />
      <WhatsAppDemoModal open={whatsappOpen} onClose={() => setWhatsappOpen(false)} />
    </main>
  );
}
