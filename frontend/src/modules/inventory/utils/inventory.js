import { companies, products as mockProducts } from '@/shared/data/mockData';

export const INVENTORY_KEY_PREFIX = 'cropfind_inventory_v1_';
export const INVENTORY_VERSION = 1;
export const DEFAULT_WHATSAPP = '+57 300 000 0000';
export const MAX_ITEMS = 500;
export const MAX_HISTORY = 60;
export const MAX_WHATSAPP_MESSAGES = 80;

export const STOCK_STATUS = {
  ok: { label: 'Saludable', tone: 'emerald' },
  low: { label: 'Stock bajo', tone: 'amber' },
  out: { label: 'Sin stock', tone: 'rose' },
};

const AVAILABILITY_VALUES = new Set([
  'Disponible',
  'Bajo Pedido',
  'Temporada',
  'Agotado',
  'Próximamente',
]);

const toText = (value, max = 120) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const pickRemoteImage = (value) => {
  if (typeof value !== 'string') return '';
  const url = value.trim();
  return /^https?:\/\//i.test(url) ? url.slice(0, 1000) : '';
};

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const toStock = (value, fallback = 0) =>
  Math.max(0, Math.floor(toNumber(value, fallback)));

export const toThreshold = (value, fallback = 10) =>
  Math.max(1, Math.floor(toNumber(value, fallback)));

export function inventoryStorageKey(userId) {
  return `${INVENTORY_KEY_PREFIX}${userId}`;
}

import { readStorageJson, writeStorageJson } from '@/shared/utils/storage';
export { readStorageJson, writeStorageJson };

export function readUserProducts(userId) {
  if (userId == null) return [];
  const saved = readStorageJson(`cropfind_products_${userId}`);
  return Array.isArray(saved) ? saved : [];
}

export function buildInventoryCatalog(user) {
  if (!user) return [];
  const customProducts = readUserProducts(user.id);
  const demoProducts = mockProducts.filter(
    (product) => String(product.companyId) === String(user.id),
  );
  const catalog = new Map();

  [...demoProducts, ...customProducts].forEach((product) => {
    if (product?.id == null || !product?.name) return;
    catalog.set(String(product.id), {
      productId: product.id,
      source: customProducts.some((item) => String(item.id) === String(product.id))
        ? 'custom'
        : 'demo',
      name: toText(product.name, 120),
      category: toText(product.category, 60) || 'Agro',
      price: Math.max(0, toNumber(product.price, 0)),
      unit: toText(product.unit, 30) || 'unidad',
      availableQty: toStock(product.availableQty),
      image: pickRemoteImage(product.cover || product.photos?.[0] || product.image),
      baseAvailability: AVAILABILITY_VALUES.has(product.availability)
        ? product.availability
        : 'Disponible',
    });
  });

  return Array.from(catalog.values());
}

export function defaultThreshold(stock) {
  return Math.max(10, Math.ceil(toStock(stock) * 0.2));
}

export function createInventoryItem(product, { seedLow = false } = {}) {
  const originalStock = toStock(product.availableQty);
  let stock = originalStock;
  let threshold = defaultThreshold(originalStock);
  let demoSeededLow = false;

  if (seedLow && originalStock > 0) {
    stock = Math.max(1, Math.floor(originalStock * 0.08));
    threshold = Math.max(stock, Math.ceil(originalStock * 0.15));
    demoSeededLow = true;
  }

  const now = new Date().toISOString();
  return {
    productId: product.productId,
    source: product.source || 'demo',
    name: product.name,
    category: product.category,
    price: product.price,
    unit: product.unit,
    image: product.image,
    baseAvailability: product.baseAvailability || 'Disponible',
    stock,
    threshold,
    autoOutOfStock: false,
    outOfStock: false,
    lowAlerted: false,
    outAlerted: false,
    demoSeededLow,
    createdAt: now,
    updatedAt: now,
    history: [],
  };
}

function mergeItemWithCatalog(item, product) {
  return {
    ...item,
    source: product.source,
    name: product.name,
    category: product.category,
    price: product.price,
    unit: product.unit,
    image: product.image,
    baseAvailability: product.baseAvailability,
  };
}

export function syncInventoryItems(items, catalog) {
  const current = Array.isArray(items) ? items : [];
  const byId = new Map(current.map((item) => [String(item.productId), item]));

  return catalog.map((product) => {
    const existing = byId.get(String(product.productId));
    return existing
      ? mergeItemWithCatalog(existing, product)
      : createInventoryItem(product);
  });
}

export function createInventoryState(user, catalog) {
  const company = companies.find((item) => String(item.id) === String(user?.id));
  const items = (Array.isArray(catalog) ? catalog : []).map((product, index) =>
    createInventoryItem(product, { seedLow: index === 0 }),
  );

  return {
    version: INVENTORY_VERSION,
    userId: user?.id ?? null,
    whatsappNumber:
      toText(user?.phone, 30) || company?.whatsapp || DEFAULT_WHATSAPP,
    whatsappEnabled: true,
    inAppEnabled: true,
    items,
    waMessages: [],
    seededAt: new Date().toISOString(),
    demoSeededLow: items.some((item) => item.demoSeededLow),
  };
}

function sanitizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry) => entry && typeof entry === 'object')
    .slice(0, MAX_HISTORY)
    .map((entry) => ({
      type: ['entrada', 'salida', 'ajuste', 'agotado'].includes(entry.type)
        ? entry.type
        : 'ajuste',
      qty: Math.max(0, Math.floor(toNumber(entry.qty, 0))),
      note: toText(entry.note, 140),
      at: toText(entry.at, 40) || new Date().toISOString(),
    }));
}

function sanitizeItem(raw) {
  if (!raw || typeof raw !== 'object' || raw.productId == null) return null;
  return {
    productId: raw.productId,
    source: raw.source === 'custom' ? 'custom' : 'demo',
    name: toText(raw.name, 120),
    category: toText(raw.category, 60) || 'Agro',
    price: Math.max(0, toNumber(raw.price, 0)),
    unit: toText(raw.unit, 30) || 'unidad',
    image: pickRemoteImage(raw.image),
    baseAvailability: AVAILABILITY_VALUES.has(raw.baseAvailability)
      ? raw.baseAvailability
      : 'Disponible',
    stock: toStock(raw.stock),
    threshold: toThreshold(raw.threshold),
    autoOutOfStock: raw.autoOutOfStock === true,
    outOfStock: raw.outOfStock === true,
    lowAlerted: raw.lowAlerted === true,
    outAlerted: raw.outAlerted === true,
    demoSeededLow: raw.demoSeededLow === true,
    createdAt: toText(raw.createdAt, 40) || new Date().toISOString(),
    updatedAt: toText(raw.updatedAt, 40) || new Date().toISOString(),
    history: sanitizeHistory(raw.history),
  };
}

function sanitizeWhatsappMessage(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.text !== 'string') return null;
  return {
    id: toText(raw.id, 80) || createId('wa'),
    at: toText(raw.at, 40) || new Date().toISOString(),
    productId: raw.productId ?? null,
    productName: toText(raw.productName, 120),
    kind: ['low', 'out', 'restock', 'auto_out'].includes(raw.kind)
      ? raw.kind
      : 'low',
    text: raw.text.slice(0, 1500),
    status: 'demo',
  };
}

export function sanitizeInventoryState(raw, user) {
  if (!raw || typeof raw !== 'object' || user?.id == null) return null;
  if (String(raw.userId) !== String(user.id)) return null;

  const seen = new Set();
  const items = [];
  (Array.isArray(raw.items) ? raw.items : []).forEach((entry) => {
    const item = sanitizeItem(entry);
    if (!item || seen.has(String(item.productId))) return;
    seen.add(String(item.productId));
    items.push(item);
  });

  const waMessages = (Array.isArray(raw.waMessages) ? raw.waMessages : [])
    .map(sanitizeWhatsappMessage)
    .filter(Boolean)
    .slice(-MAX_WHATSAPP_MESSAGES);

  return {
    version: INVENTORY_VERSION,
    userId: user.id,
    whatsappNumber:
      toText(raw.whatsappNumber, 30) || toText(user.phone, 30) || DEFAULT_WHATSAPP,
    whatsappEnabled: raw.whatsappEnabled !== false,
    inAppEnabled: raw.inAppEnabled !== false,
    items: items.slice(0, MAX_ITEMS),
    waMessages,
    seededAt: toText(raw.seededAt, 40) || new Date().toISOString(),
    demoSeededLow: raw.demoSeededLow === true,
  };
}

export function loadInventoryState(user) {
  if (!user?.id) return null;
  const raw = readStorageJson(inventoryStorageKey(user.id));
  return sanitizeInventoryState(raw, user);
}

export function getStockStatus(item) {
  if (!item) return 'out';
  if (item.stock <= 0 || item.outOfStock) return 'out';
  if (item.stock <= item.threshold) return 'low';
  return 'ok';
}

export function resolveInventoryProduct(product, item) {
  if (!product || !item) return product;
  return {
    ...product,
    availableQty: item.stock,
    availability: item.outOfStock ? 'Agotado' : (item.baseAvailability || product.availability),
    inventoryStatus: getStockStatus(item),
    inventoryTracked: true,
  };
}

export function inventorySummary(items) {
  const list = Array.isArray(items) ? items : [];
  return list.reduce(
    (summary, item) => {
      const status = getStockStatus(item);
      summary.total += 1;
      summary.value += Math.max(0, item.stock) * Math.max(0, item.price);
      if (status === 'low') summary.low += 1;
      if (status === 'out') summary.out += 1;
      return summary;
    },
    { total: 0, low: 0, out: 0, value: 0 },
  );
}

export function createId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function buildWhatsAppText(user, item, kind) {
  const company = toText(user?.empresa, 80) || 'tu empresa';
  const unit = item?.unit || 'unidad';

  if (kind === 'restock') {
    return [
      '🌱 *AgroStock AI · CropFind*',
      '',
      `Hola, ${company}.`,
      `✅ Reposición registrada para *${item?.name || 'producto'}*.`,
      '',
      `📦 Nuevo stock: *${item?.stock ?? 0} ${unit}*`,
      `⚠️ Umbral mínimo: ${item?.threshold ?? 0} ${unit}`,
      '',
      'El inventario de la plataforma ya fue actualizado.',
    ].join('\n');
  }

  if (kind === 'auto_out') {
    return [
      '🌱 *AgroStock AI · CropFind*',
      '',
      `Hola, ${company}.`,
      `✅ Activaste el agotado automático para *${item?.name || 'producto'}*.`,
      '',
      `Cuando el stock llegue a 0 ${unit}, el producto se marcará como *Agotado* en el marketplace.`,
    ].join('\n');
  }

  if (kind === 'out') {
    return [
      '🌱 *AgroStock AI · CropFind*',
      '',
      `Hola, ${company}.`,
      `🔴 El producto *${item?.name || 'producto'}* se quedó sin stock.`,
      '',
      `📦 Stock actual: *0 ${unit}*`,
      `Estado en el marketplace: *Agotado*`,
      '',
      'Puedes reponerlo desde el gestor de inventario cuando quieras.',
    ].join('\n');
  }

  return [
    '🌱 *AgroStock AI · CropFind*',
    '',
    `Hola, ${company}.`,
    `⚠️ El producto *${item?.name || 'producto'}* está por agotarse.`,
    '',
    `📦 Stock actual: *${item?.stock ?? 0} ${unit}*`,
    `⚠️ Umbral mínimo: ${item?.threshold ?? 0} ${unit}`,
    '',
    '¿Qué quieres hacer?',
    '1️⃣ Reponer ahora',
    '2️⃣ Marcarlo como agotado al llegar a 0',
    '',
    'Abre el agente en la plataforma para completar la acción.',
  ].join('\n');
}

export function buildWhatsAppMessage(user, item, kind) {
  return {
    id: createId('wa'),
    at: new Date().toISOString(),
    productId: item?.productId ?? null,
    productName: item?.name || '',
    kind,
    text: buildWhatsAppText(user, item, kind),
    status: 'demo',
  };
}

function buildInAppNotification(user, item, kind, whatsappEnabled) {
  const unit = item?.unit || 'unidad';
  const whatsappNote = whatsappEnabled
    ? ' También se generó un mensaje de WhatsApp (demo).'
    : '';

  if (kind === 'out') {
    return {
      icon: '🔴',
      title: 'Producto agotado',
      message: `«${item?.name || 'Producto'}» llegó a 0 ${unit} y se marcó como Agotado en el marketplace.${whatsappNote}`,
    };
  }

  return {
    icon: '⚠️',
    title: 'Stock bajo detectado',
    message: `«${item?.name || 'Producto'}» está por agotarse: quedan ${item?.stock ?? 0} ${unit} (umbral ${item?.threshold ?? 0} ${unit}). Abre el agente AgroStock AI para reponerlo.${whatsappNote}`,
  };
}

export function collectInventoryAlerts(state, user) {
  const notifications = [];
  const whatsappMessages = [];
  const inAppEnabled = state?.inAppEnabled !== false;
  const whatsappEnabled = state?.whatsappEnabled !== false;

  const items = (Array.isArray(state?.items) ? state.items : []).map((item) => {
    let next = item;

    if (next.stock > next.threshold && (next.lowAlerted || next.outAlerted)) {
      next = { ...next, lowAlerted: false, outAlerted: false };
    }

    if (next.stock <= 0) {
      if (next.autoOutOfStock && !next.outOfStock) {
        next = { ...next, outOfStock: true, updatedAt: new Date().toISOString() };
      }

      if (next.outOfStock && !next.outAlerted) {
        next = {
          ...next,
          outAlerted: true,
          lowAlerted: true,
          updatedAt: new Date().toISOString(),
        };
        if (inAppEnabled) {
          notifications.push(
            buildInAppNotification(user, next, 'out', whatsappEnabled),
          );
        }
        if (whatsappEnabled) {
          whatsappMessages.push(buildWhatsAppMessage(user, next, 'out'));
        }
      }
      return next;
    }

    if (next.stock <= next.threshold && !next.lowAlerted) {
      next = {
        ...next,
        lowAlerted: true,
        updatedAt: new Date().toISOString(),
      };
      if (inAppEnabled) {
        notifications.push(
          buildInAppNotification(user, next, 'low', whatsappEnabled),
        );
      }
      if (whatsappEnabled) {
        whatsappMessages.push(buildWhatsAppMessage(user, next, 'low'));
      }
    }

    return next;
  });

  return { items, notifications, whatsappMessages };
}

export { sanitizeWhatsappNumber, buildWhatsAppLink } from '@/shared/utils/whatsapp';

export function parseYesNo(text) {
  const value = String(text ?? '').trim().toLowerCase();
  if (/^(s[ií]|claro|dale|ok|okay|de acuerdo|reponer|repon|yes|y)$/.test(value)) {
    return true;
  }
  if (/^(no|nop|nel|dejalo|d[eé]jalo|despu[eé]s|no gracias|n)$/.test(value)) {
    return false;
  }
  return null;
}

export function wantsMultipleQuantities(text) {
  const value = String(text ?? '').trim().toLowerCase();
  return /(varias|varios|lote|lotes|diferentes|multi|por partes)/.test(value);
}

export function wantsSingleQuantity(text) {
  const value = String(text ?? '').trim().toLowerCase();
  return /(una|única|unica|sola|solo|simple|cantidad única|cantidad unica)/.test(value);
}

export function parseQuantities(text) {
  const matches = String(text ?? '')
    .replace(/\./g, '')
    .match(/\d+/g);
  if (!matches) return [];
  return matches
    .map((value) => Math.floor(Number(value)))
    .filter((value) => Number.isFinite(value) && value > 0)
    .slice(0, 20);
}
