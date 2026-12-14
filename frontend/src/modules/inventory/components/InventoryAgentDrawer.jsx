import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  MessageCircle,
  Package,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useInventory } from '@/modules/inventory/context/InventoryContext';
import {
  STOCK_STATUS,
  createId,
  getStockStatus,
  parseQuantities,
  parseYesNo,
  wantsMultipleQuantities,
  wantsSingleQuantity,
} from '@/modules/inventory/utils/inventory';

const timeFormatter = new Intl.DateTimeFormat('es-CO', {
  hour: '2-digit',
  minute: '2-digit',
});

const STATUS_TONE = {
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-700',
  rose: 'border-rose-200 bg-rose-50 text-rose-700',
};

const makeMessage = (role, text) => ({
  id: createId('agent-msg'),
  role,
  text,
  at: new Date().toISOString(),
});

function initialMessage(item) {
  if (item.stock <= 0) {
    return `Detecté que «${item.name}» está sin stock. ¿Quieres que te ayude a reponerlo ahora?`;
  }
  if (item.stock <= item.threshold) {
    return `Hola, soy AgroStock AI. «${item.name}» está por agotarse: quedan ${item.stock} ${item.unit} y tu umbral de alerta es ${item.threshold}. ¿Quieres reponerlo ahora?`;
  }
  return `Hola, soy AgroStock AI. «${item.name}» está saludable, con ${item.stock} ${item.unit} disponibles. ¿Quieres registrar una entrada de stock?`;
}

function autoOutQuestion(item) {
  if (item.stock <= 0) {
    return `Entendido. «${item.name}» ya está sin stock. ¿Quieres que lo marque como Agotado en el marketplace ahora y deje activo el agotado automático para el futuro?`;
  }
  return `Entendido. ¿Quieres que configure «${item.name}» para marcarse como Agotado automáticamente cuando el stock llegue a 0 ${item.unit}?`;
}

function QuickReply({ children, onClick, primary = false }) {
  return (
    <button
      type='button'
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-[11px] font-bold transition active:scale-[0.98] ${
        primary
          ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm hover:bg-emerald-600'
          : 'border-stone-200 bg-white text-stone-600 hover:border-emerald-300 hover:bg-emerald-50/60'
      }`}
    >
      {children}
    </button>
  );
}

function AgentChat({ item, alerts, onSelectNext, onOpenWhatsApp, onClose }) {
  const { restock, setAutoOutOfStock } = useInventory();
  const [messages, setMessages] = useState(() => [
    makeMessage('agent', initialMessage(item)),
  ]);
  const [step, setStep] = useState('start');
  const [single, setSingle] = useState('');
  const [lots, setLots] = useState(['', '']);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, step]);

  const pushMessage = (role, text) => {
    setMessages((previous) => [...previous, makeMessage(role, text)]);
  };
  const say = (text) => pushMessage('agent', text);

  const askMode = () => {
    setStep('mode');
    say(
      'Perfecto. ¿Prefieres reponer con una sola cantidad o registrar varias entradas con cantidades diferentes?',
    );
  };

  const askAutoOut = () => {
    setStep('auto_out');
    say(autoOutQuestion(item));
  };

  const chooseStart = (wantsRestock) => {
    if (wantsRestock) {
      pushMessage('user', 'Sí, quiero reponerlo');
      askMode();
    } else {
      pushMessage('user', 'No, gracias');
      askAutoOut();
    }
  };

  const chooseMode = (mode) => {
    if (mode === 'multiple') {
      pushMessage('user', 'Varias cantidades');
      setLots(['', '']);
      setStep('multiple');
      say(
        'Agrega hasta 5 lotes. Cada línea es una entrada distinta y yo sumaré el total al stock.',
      );
      return;
    }
    pushMessage('user', 'Una cantidad');
    setStep('single');
    say(`¿Cuántas ${item.unit} vas a ingresar?`);
  };

  const finishRestock = (result, description) => {
    if (!result?.ok) {
      say(result?.error || 'No pude registrar la entrada. Intenta de nuevo.');
      return;
    }
    const updated = result.item;
    const healthy = updated.stock > updated.threshold;
    say(
      `Listo. ${description} «${updated.name}» ahora tiene ${updated.stock} ${updated.unit}. ${
        healthy
          ? 'Salió del estado de stock bajo, así que la alerta queda resuelta.'
          : `Sigue por debajo del umbral de ${updated.threshold} ${updated.unit}, pero la entrada quedó registrada.`
      } También generé el mensaje de WhatsApp demo con el resumen de la reposición.`,
    );
    setStep('done');
  };

  const executeSingle = (quantity, userText) => {
    const qty = quantity || parseQuantities(single)[0];
    if (!qty) {
      say('Necesito una cantidad mayor que cero para registrar la entrada.');
      return;
    }
    pushMessage('user', userText || `${qty} ${item.unit}`);
    const result = restock(item.productId, qty, {
      note: 'Reposición indicada al agente AgroStock AI',
      notify: true,
    });
    finishRestock(result, `Registré una entrada de ${qty} ${item.unit}.`);
  };

  const executeMultiple = (quantities, userText) => {
    const valid = quantities.filter((quantity) => quantity > 0);
    if (valid.length === 0) {
      say('Agrega al menos un lote con cantidad mayor que cero.');
      return;
    }
    const total = valid.reduce((sum, quantity) => sum + quantity, 0);
    pushMessage(
      'user',
      userText || `Lotes: ${valid.map((quantity) => `${quantity} ${item.unit}`).join(' + ')}`,
    );
    const result = restock(item.productId, total, {
      note: `Reposición por ${valid.length} lote(s) indicada al agente`,
      notify: true,
    });
    finishRestock(
      result,
      `Registré ${valid.length} lote(s) por un total de ${total} ${item.unit}.`,
    );
  };

  const handleTextSubmit = (event) => {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem('agent-input');
    const text = input?.value?.trim();
    if (!text) return;

    if (step === 'start') {
      const answer = parseYesNo(text);
      if (answer === null) {
        pushMessage('user', text);
        say('Puedes decirme «sí» para reponer o «no» si prefieres otra opción.');
        return;
      }
      input.value = '';
      if (answer) {
        pushMessage('user', text);
        askMode();
      } else {
        pushMessage('user', text);
        askAutoOut();
      }
      return;
    }

    if (step === 'mode') {
      input.value = '';
      if (wantsMultipleQuantities(text)) {
        pushMessage('user', text);
        setLots(['', '']);
        setStep('multiple');
        say(
          'Agrega hasta 5 lotes. Cada línea es una entrada distinta y yo sumaré el total al stock.',
        );
      } else if (wantsSingleQuantity(text)) {
        pushMessage('user', text);
        setStep('single');
        say(`¿Cuántas ${item.unit} vas a ingresar?`);
      } else {
        const quantities = parseQuantities(text);
        if (quantities.length === 1) {
          executeSingle(quantities[0], text);
        } else if (quantities.length > 1) {
          executeMultiple(quantities, text);
        } else {
          pushMessage('user', text);
          say(
            'Puedes elegir «una cantidad» o «varias cantidades». También puedes escribir el número directamente.',
          );
        }
      }
      return;
    }

    if (step === 'auto_out') {
      const answer = parseYesNo(text);
      if (answer === null) {
        pushMessage('user', text);
        say('Responde «sí» si quieres activar el agotado automático o «no» para dejarlo como está.');
        return;
      }
      input.value = '';
      chooseAutoOut(answer);
    }
  };

  const chooseAutoOut = (enabled) => {
    if (enabled) {
      pushMessage('user', 'Sí, marcarlo como agotado');
      const result = setAutoOutOfStock(item.productId, true, { notify: true });
      if (result?.ok) {
        const updated = result.item;
        say(
          `Hecho. Dejé «${updated.name}» configurado para marcarse como Agotado cuando llegue a 0 ${updated.unit}. ${
            updated.outOfStock
              ? 'Como ya no tiene stock, el marketplace lo muestra como Agotado desde ahora.'
              : 'Mientras tenga existencias seguirá visible como disponible.'
          } También generé el mensaje de WhatsApp demo de esta configuración.`,
        );
      } else {
        say('No pude activar el agotado automático. Intenta de nuevo.');
      }
    } else {
      pushMessage('user', 'No, dejarlo así');
      if (item.autoOutOfStock) setAutoOutOfStock(item.productId, false);
      say(
        'Entendido. No marcaré el producto como agotado automáticamente. Puedes activarlo cuando quieras desde el gestor de inventario.',
      );
    }
    setStep('done');
  };

  const handleSingleSubmit = (event) => {
    event.preventDefault();
    const quantity = parseQuantities(single)[0];
    if (!quantity) {
      say('Necesito una cantidad mayor que cero para registrar la entrada.');
      return;
    }
    executeSingle(quantity);
  };

  const handleMultipleSubmit = (event) => {
    event.preventDefault();
    const quantities = lots.flatMap((lot) => parseQuantities(lot));
    executeMultiple(quantities);
  };

  const updateLot = (index, value) => {
    setLots((previous) =>
      previous.map((lot, lotIndex) => (lotIndex === index ? value : lot)),
    );
  };

  const removeLot = (index) => {
    setLots((previous) =>
      previous.length > 1
        ? previous.filter((_, lotIndex) => lotIndex !== index)
        : previous,
    );
  };

  const totalLots = lots.reduce(
    (sum, lot) => sum + parseQuantities(lot).reduce((inner, value) => inner + value, 0),
    0,
  );
  const otherAlerts = alerts.filter(
    (alert) => String(alert.productId) !== String(item.productId),
  );
  const status = STOCK_STATUS[getStockStatus(item)] || STOCK_STATUS.ok;

  return (
    <div className='flex min-h-0 flex-1 flex-col'>
      <div className='border-b border-stone-200 bg-white px-4 py-3'>
        <div className='flex items-center gap-3'>
          <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700'>
            <Package className='h-5 w-5' />
          </span>
          <div className='min-w-0 flex-1'>
            <p className='truncate text-sm font-bold text-stone-800'>{item.name}</p>
            <p className='text-[11px] text-stone-500'>
              {item.stock} {item.unit} en stock · umbral {item.threshold}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_TONE[status.tone]}`}
          >
            {status.label}
          </span>
        </div>
        {otherAlerts.length > 0 && (
          <div className='mt-3 flex items-center gap-2'>
            <span className='shrink-0 text-[10px] font-bold uppercase tracking-wide text-stone-400'>
              Otras alertas
            </span>
            <div className='flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5'>
              {otherAlerts.slice(0, 5).map((alert) => (
                <button
                  key={alert.productId}
                  type='button'
                  onClick={() => onSelectNext(alert.productId)}
                  className='shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-800 transition hover:bg-amber-100'
                >
                  {alert.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className='min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4'>
        {messages.map((message) =>
          message.role === 'agent' ? (
            <div key={message.id} className='flex items-start gap-2'>
              <span className='mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700'>
                <Bot className='h-4 w-4' />
              </span>
              <div className='max-w-[86%] rounded-2xl rounded-tl-md border border-stone-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-stone-700 shadow-sm'>
                <p className='whitespace-pre-line'>{message.text}</p>
                <p className='mt-1 text-right text-[9px] text-stone-400'>
                  {timeFormatter.format(new Date(message.at))}
                </p>
              </div>
            </div>
          ) : (
            <div key={message.id} className='flex justify-end'>
              <div className='max-w-[86%] rounded-2xl rounded-tr-md bg-emerald-700 px-3.5 py-2.5 text-xs leading-relaxed text-white shadow-sm'>
                <p className='whitespace-pre-line'>{message.text}</p>
                <p className='mt-1 text-right text-[9px] text-emerald-100/70'>
                  {timeFormatter.format(new Date(message.at))}
                </p>
              </div>
            </div>
          ),
        )}

        {step === 'done' && (
          <div className='rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4'>
            <div className='flex items-center gap-2 text-emerald-800'>
              <CheckCircle2 className='h-5 w-5' />
              <p className='text-sm font-bold'>Acción completada</p>
            </div>
            <p className='mt-1 text-xs leading-relaxed text-emerald-900/75'>
              Stock actual de «{item.name}»: {item.stock} {item.unit}. El movimiento
              quedó guardado en el historial y la alerta se actualizó.
            </p>
            <div className='mt-3 flex flex-wrap gap-2'>
              <button
                type='button'
                onClick={onOpenWhatsApp}
                className='inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2 text-[11px] font-bold text-white shadow-sm transition hover:bg-[#20b858]'
              >
                <MessageCircle className='h-3.5 w-3.5' />
                Ver WhatsApp demo
              </button>
              {otherAlerts.length > 0 && (
                <button
                  type='button'
                  onClick={() => onSelectNext(otherAlerts[0].productId)}
                  className='inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-50'
                >
                  <ArrowRight className='h-3.5 w-3.5' />
                  Atender otra alerta
                </button>
              )}
              <button
                type='button'
                onClick={onClose}
                className='rounded-xl border border-stone-200 bg-white px-3 py-2 text-[11px] font-bold text-stone-600 transition hover:bg-stone-50'
              >
                Cerrar
              </button>
            </div>
          </div>
        )}

        {step === 'start' && (
          <div className='flex flex-wrap gap-2 pl-9'>
            <QuickReply primary onClick={() => chooseStart(true)}>
              Sí, reponer
            </QuickReply>
            <QuickReply onClick={() => chooseStart(false)}>No, gracias</QuickReply>
          </div>
        )}

        {step === 'mode' && (
          <div className='flex flex-wrap gap-2 pl-9'>
            <QuickReply primary onClick={() => chooseMode('single')}>
              Una cantidad
            </QuickReply>
            <QuickReply onClick={() => chooseMode('multiple')}>
              Varias cantidades
            </QuickReply>
          </div>
        )}

        {step === 'auto_out' && (
          <div className='flex flex-wrap gap-2 pl-9'>
            <QuickReply primary onClick={() => chooseAutoOut(true)}>
              Sí, marcarlo como agotado
            </QuickReply>
            <QuickReply onClick={() => chooseAutoOut(false)}>
              No, dejarlo así
            </QuickReply>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className='border-t border-stone-200 bg-white px-4 py-3'>
        {step === 'single' && (
          <form onSubmit={handleSingleSubmit} className='flex gap-2'>
            <input
              autoFocus
              type='number'
              min='1'
              step='1'
              value={single}
              onChange={(event) => setSingle(event.target.value)}
              placeholder={`Cantidad en ${item.unit}`}
              className='min-w-0 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs text-stone-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15'
            />
            <button
              type='submit'
              className='inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600'
            >
              Registrar
              <Send className='h-3.5 w-3.5' />
            </button>
          </form>
        )}

        {step === 'multiple' && (
          <form onSubmit={handleMultipleSubmit} className='space-y-2'>
            <div className='flex items-center justify-between'>
              <p className='text-[11px] font-bold text-stone-600'>Lotes de entrada</p>
              <p className='text-[10px] text-stone-400'>
                Total: {totalLots} {item.unit}
              </p>
            </div>
            {lots.map((lot, index) => (
              <div key={index} className='flex gap-2'>
                <input
                  type='number'
                  min='1'
                  step='1'
                  value={lot}
                  onChange={(event) => updateLot(index, event.target.value)}
                  placeholder={`Lote ${index + 1}`}
                  className='min-w-0 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15'
                />
                <button
                  type='button'
                  onClick={() => removeLot(index)}
                  disabled={lots.length === 1}
                  className='rounded-xl border border-stone-200 px-2.5 text-stone-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30'
                  aria-label={`Eliminar lote ${index + 1}`}
                >
                  <Trash2 className='h-3.5 w-3.5' />
                </button>
              </div>
            ))}
            <div className='flex gap-2'>
              <button
                type='button'
                onClick={() => setLots((previous) => [...previous, ''])}
                disabled={lots.length >= 5}
                className='inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-2 text-[11px] font-bold text-stone-600 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40'
              >
                <Plus className='h-3.5 w-3.5' />
                Añadir lote
              </button>
              <button
                type='submit'
                className='inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-emerald-600'
              >
                Registrar lotes
                <Send className='h-3.5 w-3.5' />
              </button>
            </div>
          </form>
        )}

        {(step === 'start' || step === 'mode' || step === 'auto_out') && (
          <form onSubmit={handleTextSubmit} className='flex gap-2'>
            <input
              name='agent-input'
              autoFocus={step !== 'start'}
              type='text'
              placeholder={
                step === 'start'
                  ? 'Escribe sí o no...'
                  : step === 'mode'
                    ? 'Una cantidad, varias cantidades...'
                    : 'Sí o no...'
              }
              className='min-w-0 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs text-stone-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15'
            />
            <button
              type='submit'
              className='inline-flex items-center justify-center rounded-xl bg-emerald-700 px-3.5 py-2.5 text-white transition hover:bg-emerald-600'
              aria-label='Enviar mensaje'
            >
              <Send className='h-4 w-4' />
            </button>
          </form>
        )}

        {step === 'done' && (
          <button
            type='button'
            onClick={onClose}
            className='w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-stone-600 transition hover:bg-stone-50'
          >
            Cerrar conversación
          </button>
        )}

        <p className='mt-2 flex items-center justify-center gap-1.5 text-[9px] text-stone-400'>
          <Sparkles className='h-3 w-3 text-amber-500' />
          Agente demo determinista · sin LLM ni envío real de WhatsApp
        </p>
      </div>
    </div>
  );
}

export default function InventoryAgentDrawer({
  open,
  onClose,
  item,
  alerts = [],
  onSelectItem,
  onOpenWhatsApp,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className='fixed inset-0 z-[210]'>
      <div
        className='absolute inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in'
        onClick={onClose}
      />
      <aside
        className='absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-stone-50 shadow-2xl animate-slide-in-right'
        role='dialog'
        aria-modal='true'
        aria-label='Agente de inventario AgroStock AI'
      >
        <header className='flex items-center gap-3 bg-gradient-to-r from-green-950 via-emerald-900 to-green-900 px-4 py-4 text-white'>
          <div className='relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10'>
            <Bot className='h-5 w-5' />
            <span className='absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-green-950 bg-emerald-300' />
          </div>
          <div className='min-w-0 flex-1'>
            <div className='flex items-center gap-2'>
              <h2 className='truncate text-sm font-bold'>AgroStock AI</h2>
              <span className='rounded-full border border-white/15 bg-white/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-emerald-100'>
                Demo
              </span>
            </div>
            <p className='text-[10px] text-emerald-100/70'>
              Agente de inventario · {alerts.length} alerta(s) activa(s)
            </p>
          </div>
          <button
            type='button'
            onClick={onClose}
            className='rounded-full p-2 text-white/75 transition hover:bg-white/10 hover:text-white'
            aria-label='Cerrar agente'
          >
            <X className='h-4 w-4' />
          </button>
        </header>

        {item ? (
          <AgentChat
            key={item.productId}
            item={item}
            alerts={alerts}
            onSelectNext={onSelectItem}
            onOpenWhatsApp={onOpenWhatsApp}
            onClose={onClose}
          />
        ) : (
          <div className='flex flex-1 flex-col items-center justify-center px-8 text-center'>
            <span className='flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700'>
              <CheckCircle2 className='h-7 w-7' />
            </span>
            <h3 className='mt-4 text-sm font-bold text-stone-800'>Todo en orden</h3>
            <p className='mt-1 text-xs leading-relaxed text-stone-500'>
              No hay productos con stock bajo ni agotados. El agente volverá a
              avisarte cuando algún producto cruce su umbral.
            </p>
            <button
              type='button'
              onClick={onClose}
              className='mt-5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600'
            >
              Entendido
            </button>
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
}
