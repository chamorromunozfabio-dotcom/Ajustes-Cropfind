import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from '@/modules/auth/context/AuthContext';
import { useFollow } from '@/modules/following/context/FollowContext';
import { apiRequest, USE_API } from '@/shared/services/apiClient';
import {
  MAX_HISTORY,
  MAX_WHATSAPP_MESSAGES,
  buildInventoryCatalog,
  buildWhatsAppMessage,
  collectInventoryAlerts,
  createInventoryState,
  getStockStatus,
  inventoryStorageKey,
  inventorySummary,
  loadInventoryState,
  resolveInventoryProduct,
  syncInventoryItems,
  toStock,
  toThreshold,
  writeStorageJson,
} from '@/modules/inventory/utils/inventory';

const InventoryContext = createContext(null);

const EMPTY_STATE = {
  version: 1,
  userId: null,
  whatsappNumber: '',
  whatsappEnabled: true,
  inAppEnabled: true,
  items: [],
  waMessages: [],
  seededAt: null,
  demoSeededLow: false,
};

const nowIso = () => new Date().toISOString();

const findItem = (items, productId) =>
  (Array.isArray(items) ? items : []).find(
    (item) => String(item.productId) === String(productId),
  );

const appendHistory = (item, entry) => [
  entry,
  ...(Array.isArray(item.history) ? item.history : []),
].slice(0, MAX_HISTORY);

export function InventoryProvider({ children }) {
  const { user } = useAuth();
  const { addNotification } = useFollow();
  const [state, setState] = useState(EMPTY_STATE);
  const stateRef = useRef(EMPTY_STATE);
  const initializedRef = useRef(null);

  const commit = useCallback((next) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const notifyAll = useCallback(
    (notifications) => {
      (Array.isArray(notifications) ? notifications : []).forEach(addNotification);
    },
    [addNotification],
  );

  useEffect(() => {
    if (!user?.id) {
      initializedRef.current = null;
      commit(EMPTY_STATE);
      return;
    }

    if (String(initializedRef.current) === String(user.id)) return;

    const catalog = buildInventoryCatalog(user);
    const stored = loadInventoryState(user);
    const base = stored
      ? { ...stored, items: syncInventoryItems(stored.items, catalog) }
      : createInventoryState(user, catalog);
    const collected = collectInventoryAlerts(base, user);
    const next = {
      ...base,
      items: collected.items,
      waMessages: [
        ...(base.waMessages || []),
        ...collected.whatsappMessages,
      ].slice(-MAX_WHATSAPP_MESSAGES),
    };

    initializedRef.current = user.id;
    commit(next);
    notifyAll(collected.notifications);

    if (USE_API) {
      let cancelled = false;
      apiRequest('/inventory')
        .then((res) => {
          if (cancelled || !Array.isArray(res?.items) || res.items.length === 0) return;
          const mappedItems = res.items.map((row) => ({
            productId: row.productId,
            source: 'api',
            name: row.product?.name || 'Producto',
            category: row.product?.category || 'Agro',
            price: Number(row.product?.price || 0),
            unit: row.product?.unit || 'kg',
            image: row.product?.cover || '',
            baseAvailability: row.product?.availability || 'Disponible',
            stock: Number(row.stock ?? 0),
            threshold: Number(row.threshold ?? 10),
            autoOutOfStock: Boolean(row.autoOutOfStock),
            outOfStock: Boolean(row.autoOutOfStock) && Number(row.stock ?? 0) <= 0,
            outAlerted: false,
            lowAlerted: false,
            updatedAt: row.updatedAt || nowIso(),
            history: Array.isArray(row.movements)
              ? row.movements.map((m) => ({
                  id: m.id,
                  type: m.type === 'IN' ? 'entrada' : m.type === 'OUT' ? 'salida' : 'ajuste',
                  qty: m.quantity,
                  note: m.note || '',
                  at: m.createdAt,
                }))
              : [],
          }));
          commit({ ...next, items: mappedItems });
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }
    return undefined;
  }, [user, commit, notifyAll]);

  useEffect(() => {
    if (!user?.id || state.userId == null) return;
    if (String(state.userId) !== String(user.id)) return;
    writeStorageJson(inventoryStorageKey(user.id), state);
  }, [state, user]);

  const applyMutation = useCallback(
    (mutator, extras = {}) => {
      const previous = stateRef.current;
      const draft = mutator(previous);
      const collected = collectInventoryAlerts(draft, user);
      const withItems = { ...draft, items: collected.items };
      const extraNotifications =
        typeof extras.extraNotifications === 'function'
          ? extras.extraNotifications(withItems)
          : extras.extraNotifications;
      const extraMessages =
        typeof extras.extraMessages === 'function'
          ? extras.extraMessages(withItems)
          : extras.extraMessages;
      const next = {
        ...withItems,
        waMessages: [
          ...(draft.waMessages || []),
          ...collected.whatsappMessages,
          ...(Array.isArray(extraMessages) ? extraMessages : []),
        ].slice(-MAX_WHATSAPP_MESSAGES),
      };

      commit(next);
      notifyAll(collected.notifications);
      notifyAll(extraNotifications);
      return next;
    },
    [user, commit, notifyAll],
  );

  const restock = useCallback(
    (productId, quantity, options = {}) => {
      const qty = toStock(quantity);
      const current = findItem(stateRef.current.items, productId);
      if (!current) return { ok: false, error: 'Producto no encontrado.' };
      if (qty <= 0) {
        return { ok: false, error: 'Ingresa una cantidad mayor que cero.' };
      }

      const note = options.note || 'Reposición de inventario';
      const next = applyMutation(
        (prev) => ({
          ...prev,
          items: prev.items.map((item) => {
            if (String(item.productId) !== String(productId)) return item;
            const at = nowIso();
            return {
              ...item,
              stock: item.stock + qty,
              outOfStock: false,
              outAlerted: false,
              lowAlerted:
                item.stock + qty > item.threshold ? false : item.lowAlerted,
              updatedAt: at,
              history: appendHistory(item, {
                type: 'entrada',
                qty,
                note,
                at,
              }),
            };
          }),
        }),
        {
          extraNotifications: options.notify
            ? (nextState) => {
                const updated = findItem(nextState.items, productId);
                if (!updated) return [];
                return [
                  {
                    icon: '📦',
                    title: 'Inventario repuesto',
                    message: `«${updated.name}» ahora tiene ${updated.stock} ${updated.unit}. El agente registró la entrada correctamente.`,
                  },
                ];
              }
            : [],
          extraMessages: (nextState) => {
            if (!nextState.whatsappEnabled) return [];
            const updated = findItem(nextState.items, productId);
            return updated
              ? [buildWhatsAppMessage(user, updated, 'restock')]
              : [];
          },
        },
      );

      if (USE_API) {
        apiRequest(`/inventory/${productId}/movements`, {
          method: 'POST',
          body: { type: 'IN', quantity: qty, note },
        }).catch(() => {});
      }

      return { ok: true, item: findItem(next.items, productId) };
    },
    [applyMutation, user],
  );

  const consume = useCallback(
    (productId, quantity, options = {}) => {
      const qty = toStock(quantity);
      const current = findItem(stateRef.current.items, productId);
      if (!current) return { ok: false, error: 'Producto no encontrado.' };
      if (qty <= 0) {
        return { ok: false, error: 'Ingresa una cantidad mayor que cero.' };
      }

      const note = options.note || 'Salida de inventario';
      const next = applyMutation((prev) => ({
        ...prev,
        items: prev.items.map((item) => {
          if (String(item.productId) !== String(productId)) return item;
          const at = nowIso();
          const stock = Math.max(0, item.stock - qty);
          return {
            ...item,
            stock,
            outOfStock:
              stock === 0 && item.autoOutOfStock ? true : item.outOfStock,
            updatedAt: at,
            history: appendHistory(item, {
              type: 'salida',
              qty: Math.min(qty, item.stock),
              note,
              at,
            }),
          };
        }),
      }));

      if (USE_API) {
        apiRequest(`/inventory/${productId}/movements`, {
          method: 'POST',
          body: { type: 'OUT', quantity: Math.min(qty, current.stock), note },
        }).catch(() => {});
      }

      return { ok: true, item: findItem(next.items, productId) };
    },
    [applyMutation],
  );

  const setStock = useCallback(
    (productId, value, note = 'Ajuste manual de stock') => {
      const nextStock = toStock(value);
      const current = findItem(stateRef.current.items, productId);
      if (!current) return { ok: false, error: 'Producto no encontrado.' };

      const next = applyMutation((prev) => ({
        ...prev,
        items: prev.items.map((item) => {
          if (String(item.productId) !== String(productId)) return item;
          const at = nowIso();
          return {
            ...item,
            stock: nextStock,
            outOfStock:
              nextStock === 0 && item.autoOutOfStock
                ? true
                : nextStock > 0
                  ? false
                  : item.outOfStock,
            outAlerted: nextStock > 0 ? false : item.outAlerted,
            lowAlerted:
              nextStock > item.threshold ? false : item.lowAlerted,
            updatedAt: at,
            history: appendHistory(item, {
              type: 'ajuste',
              qty: nextStock,
              note,
              at,
            }),
          };
        }),
      }));

      if (USE_API) {
        apiRequest(`/inventory/${productId}/movements`, {
          method: 'POST',
          body: { type: 'ADJUST', quantity: nextStock, note },
        }).catch(() => {});
      }

      return { ok: true, item: findItem(next.items, productId) };
    },
    [applyMutation],
  );

  const setThreshold = useCallback(
    (productId, value) => {
      const nextThreshold = toThreshold(value);
      const current = findItem(stateRef.current.items, productId);
      if (!current) return { ok: false, error: 'Producto no encontrado.' };

      const next = applyMutation((prev) => ({
        ...prev,
        items: prev.items.map((item) => {
          if (String(item.productId) !== String(productId)) return item;
          return {
            ...item,
            threshold: nextThreshold,
            lowAlerted:
              item.stock > nextThreshold ? false : item.lowAlerted,
            updatedAt: nowIso(),
          };
        }),
      }));

      if (USE_API) {
        apiRequest(`/inventory/${productId}`, {
          method: 'PATCH',
          body: { threshold: nextThreshold },
        }).catch(() => {});
      }

      return { ok: true, item: findItem(next.items, productId) };
    },
    [applyMutation],
  );

  const setAutoOutOfStock = useCallback(
    (productId, enabled, options = {}) => {
      const next = applyMutation(
        (prev) => ({
          ...prev,
          items: prev.items.map((item) => {
            if (String(item.productId) !== String(productId)) return item;
            return {
              ...item,
              autoOutOfStock: Boolean(enabled),
              outOfStock:
                enabled && item.stock <= 0 ? true : item.outOfStock,
              updatedAt: nowIso(),
            };
          }),
        }),
        {
          extraNotifications: options.notify
            ? (nextState) => {
                const updated = findItem(nextState.items, productId);
                if (!updated) return [];
                return [
                  {
                    icon: '⚙️',
                    title: enabled
                      ? 'Agotado automático activado'
                      : 'Agotado automático desactivado',
                    message: enabled
                      ? `«${updated.name}» se marcará como Agotado cuando el stock llegue a 0 ${updated.unit}.`
                      : `«${updated.name}» ya no se marcará automáticamente como Agotado.`,
                  },
                ];
              }
            : [],
          extraMessages: (nextState) => {
            if (!enabled || !nextState.whatsappEnabled) return [];
            const updated = findItem(nextState.items, productId);
            return updated
              ? [buildWhatsAppMessage(user, updated, 'auto_out')]
              : [];
          },
        },
      );

      return { ok: true, item: findItem(next.items, productId) };
    },
    [applyMutation, user],
  );

  const markOutOfStock = useCallback(
    (productId) => {
      const current = findItem(stateRef.current.items, productId);
      if (!current) return { ok: false, error: 'Producto no encontrado.' };

      const next = applyMutation((prev) => ({
        ...prev,
        items: prev.items.map((item) => {
          if (String(item.productId) !== String(productId)) return item;
          return {
            ...item,
            outOfStock: true,
            updatedAt: nowIso(),
          };
        }),
      }));

      return { ok: true, item: findItem(next.items, productId) };
    },
    [applyMutation],
  );

  const markAvailable = useCallback(
    (productId) => {
      const current = findItem(stateRef.current.items, productId);
      if (!current) return { ok: false, error: 'Producto no encontrado.' };
      if (current.stock <= 0) {
        return {
          ok: false,
          error: 'Primero registra una entrada de stock para volver a publicarlo.',
        };
      }

      const next = applyMutation((prev) => ({
        ...prev,
        items: prev.items.map((item) => {
          if (String(item.productId) !== String(productId)) return item;
          return {
            ...item,
            outOfStock: false,
            outAlerted: false,
            updatedAt: nowIso(),
          };
        }),
      }));

      return { ok: true, item: findItem(next.items, productId) };
    },
    [applyMutation],
  );

  const simulateSale = useCallback(
    (productId) => {
      const current = findItem(stateRef.current.items, productId);
      if (!current) return { ok: false, error: 'Producto no encontrado.' };
      if (current.stock <= 0) {
        return { ok: false, error: 'El producto ya no tiene stock.' };
      }

      const qty =
        current.stock > current.threshold
          ? Math.max(1, current.stock - current.threshold + 1)
          : Math.max(1, Math.ceil(current.stock * 0.1));

      return consume(productId, qty, { note: 'Venta simulada para demo' });
    },
    [consume],
  );

  const syncCatalog = useCallback(() => {
    if (!user?.id) return null;
    const catalog = buildInventoryCatalog(user);
    return applyMutation((prev) => ({
      ...prev,
      items: syncInventoryItems(prev.items, catalog),
    }));
  }, [applyMutation, user]);

  const updateSettings = useCallback(
    (patch) => {
      const next = {
        ...stateRef.current,
        ...patch,
        whatsappEnabled:
          patch.whatsappEnabled ?? stateRef.current.whatsappEnabled,
        inAppEnabled: patch.inAppEnabled ?? stateRef.current.inAppEnabled,
      };
      commit(next);
    },
    [commit],
  );

  const resetDemo = useCallback(() => {
    if (!user?.id) return null;
    const catalog = buildInventoryCatalog(user);
    const seed = createInventoryState(user, catalog);
    const collected = collectInventoryAlerts(seed, user);
    const next = {
      ...seed,
      items: collected.items,
      waMessages: collected.whatsappMessages.slice(-MAX_WHATSAPP_MESSAGES),
    };
    initializedRef.current = user.id;
    commit(next);
    writeStorageJson(inventoryStorageKey(user.id), next);
    notifyAll(collected.notifications);
    return next;
  }, [user, commit, notifyAll]);

  const clearWhatsappMessages = useCallback(() => {
    const next = { ...stateRef.current, waMessages: [] };
    commit(next);
  }, [commit]);

  const itemMap = useMemo(
    () =>
      new Map(
        (Array.isArray(state.items) ? state.items : []).map((item) => [
          String(item.productId),
          item,
        ]),
      ),
    [state.items],
  );

  const resolveProduct = useCallback(
    (product) => {
      if (!product) return product;
      return resolveInventoryProduct(
        product,
        itemMap.get(String(product.id)),
      );
    },
    [itemMap],
  );

  const summary = useMemo(() => inventorySummary(state.items), [state.items]);
  const lowStockItems = useMemo(
    () => state.items.filter((item) => getStockStatus(item) === 'low'),
    [state.items],
  );
  const outOfStockItems = useMemo(
    () => state.items.filter((item) => getStockStatus(item) === 'out'),
    [state.items],
  );
  const alerts = useMemo(
    () => [...outOfStockItems, ...lowStockItems],
    [outOfStockItems, lowStockItems],
  );
  const isReady =
    Boolean(user?.id) && String(state.userId) === String(user.id);

  const value = useMemo(
    () => ({
      state,
      items: state.items,
      waMessages: state.waMessages,
      whatsappNumber: state.whatsappNumber,
      whatsappEnabled: state.whatsappEnabled,
      inAppEnabled: state.inAppEnabled,
      summary,
      lowStockItems,
      outOfStockItems,
      alerts,
      isReady,
      resolveProduct,
      restock,
      consume,
      setStock,
      setThreshold,
      setAutoOutOfStock,
      markOutOfStock,
      markAvailable,
      simulateSale,
      syncCatalog,
      updateSettings,
      resetDemo,
      clearWhatsappMessages,
    }),
    [
      state,
      summary,
      lowStockItems,
      outOfStockItems,
      alerts,
      isReady,
      resolveProduct,
      restock,
      consume,
      setStock,
      setThreshold,
      setAutoOutOfStock,
      markOutOfStock,
      markAvailable,
      simulateSale,
      syncCatalog,
      updateSettings,
      resetDemo,
      clearWhatsappMessages,
    ],
  );

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) {
    throw new Error('useInventory debe usarse dentro de InventoryProvider');
  }
  return ctx;
}
