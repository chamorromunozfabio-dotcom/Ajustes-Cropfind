import { createContext, useContext, useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { products } from '@/shared/data/mockData';
import { apiRequest, USE_API } from '@/shared/services/apiClient';

const STORAGE_KEY = 'cropfind_cart';

const CartContext = createContext(null);

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(raw)) return [];
    return raw
      .map(({ productId, qty }) => {
        const product = products.find((p) => p.id === Number(productId));
        if (!product) return null;
        return { product, qty: Math.max(1, Math.floor(Number(qty) || 1)) };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

function persist(items) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(items.map(({ product, qty }) => ({ productId: product.id, qty })))
  );
}

// Carrito 100% demo: guarda solo productId + qty en localStorage y el objeto
// producto se resuelve desde mockData, así nunca se persiste data obsoleta.

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const [open, setOpen] = useState(false);
  const itemsRef = useRef(items);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const notify = useCallback((type, description) => {
    const opts = { description, duration: 2500 };
    if (type === 'success') toast.success('Carrito', opts);
    else toast.info('Carrito', opts);
  }, []);

  const addToCart = useCallback(
    (product, qty = 1) => {
      const quantity = Math.max(1, Math.floor(Number(qty) || 1));
      const prev = itemsRef.current;
      const existing = prev.find((item) => item.product.id === product.id);
      const next = existing
        ? prev.map((item) =>
            item.product.id === product.id ? { ...item, qty: item.qty + quantity } : item
          )
        : [...prev, { product, qty: quantity }];
      itemsRef.current = next;
      setItems(next);
      persist(next);
      notify('success', `Añadiste ${product.name} al carrito.`);
    },
    [notify]
  );

  const removeFromCart = useCallback(
    (productId) => {
      const prev = itemsRef.current;
      const target = prev.find((item) => item.product.id === productId);
      if (!target) return;
      const next = prev.filter((item) => item.product.id !== productId);
      itemsRef.current = next;
      setItems(next);
      persist(next);
      notify('info', `Eliminaste ${target.product.name} del carrito.`);
    },
    [notify]
  );

  const setQty = useCallback((productId, qty) => {
    const quantity = Math.max(1, Math.floor(Number(qty) || 1));
    const prev = itemsRef.current;
    const next = prev.map((item) =>
      item.product.id === productId ? { ...item, qty: quantity } : item
    );
    itemsRef.current = next;
    setItems(next);
    persist(next);
  }, []);

  const clearCart = useCallback(() => {
    itemsRef.current = [];
    setItems([]);
    persist([]);
  }, []);

  const submitOrder = useCallback(async (notes) => {
    const current = itemsRef.current;
    if (!current.length) {
      return { ok: false, error: 'Tu carrito está vacío.' };
    }
    if (!USE_API) {
      clearCart();
      return { ok: true, demo: true };
    }
    try {
      const res = await apiRequest('/orders', {
        method: 'POST',
        body: {
          items: current.map(({ product, qty }) => ({
            productId: Number(product.id),
            qty: Number(qty),
          })),
          ...(notes ? { notes: String(notes).trim().slice(0, 300) } : {}),
        },
      });
      clearCart();
      return { ok: true, order: res?.order };
    } catch (err) {
      return { ok: false, error: err?.message || 'No se pudo enviar el pedido.' };
    }
  }, [clearCart]);

  const count = useMemo(() => items.reduce((sum, item) => sum + item.qty, 0), [items]);
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.qty, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      count,
      subtotal,
      open,
      setOpen,
      addToCart,
      removeFromCart,
      setQty,
      clearCart,
      submitOrder,
    }),
    [items, count, subtotal, open, addToCart, removeFromCart, setQty, clearCart, submitOrder]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}