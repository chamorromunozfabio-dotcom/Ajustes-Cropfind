import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgePercent,
  Boxes,
  CalendarRange,
  Eye,
  Package,
  Pencil,
  Plus,
  ShieldCheck,
  Store,
  Tag,
  Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { companies, products } from '@/shared/data/mockData';
import { useAuth } from '@/modules/auth/context/AuthContext';
import { ProductCard } from '@/shared/components/ui/ProductCard';
import AddProductModal from '@/shared/components/ui/AddProductModal';
import { apiRequest, USE_API } from '@/shared/services/apiClient';

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

const formatMoney = (value) => `$${Number(value || 0).toLocaleString('es-CO')}`;

function formatDate(value) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
}

function SummaryStat({ icon: Icon, value, label, tone }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-2xl font-black text-stone-900">{value}</p>
          <p className="text-xs font-medium text-stone-500">{label}</p>
        </div>
      </div>
    </div>
  );
}

function GuideCard({ icon: Icon, title, text }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-sm font-bold text-stone-900">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-stone-500">{text}</p>
      </div>
    </div>
  );
}

function ManagedProductCard({ product, onEdit, onDelete }) {
  const hasDiscount = Number(product.discount) > 0;
  const discountedPrice = hasDiscount
    ? Math.round(Number(product.price) * (1 - Number(product.discount) / 100))
    : null;

  return (
    <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative">
        <ProductCard product={product} onEdit={onEdit} />
        {hasDiscount && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-black text-white shadow">
            -{product.discount}%
          </span>
        )}
      </div>

      <div className="border-t border-stone-100 p-4">
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-xl bg-stone-50 px-3 py-2">
            <p className="text-stone-400">Disponible</p>
            <p className="mt-0.5 font-bold text-stone-800">{Number(product.availableQty || 0).toLocaleString('es-CO')} {product.unit}</p>
          </div>
          <div className="rounded-xl bg-stone-50 px-3 py-2">
            <p className="text-stone-400">Mínimo de venta</p>
            <p className="mt-0.5 font-bold text-stone-800">{Number(product.minOrder || 100).toLocaleString('es-CO')} {product.unit}</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {hasDiscount ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800">
              <BadgePercent className="h-3 w-3" />
              {formatMoney(discountedPrice)} / {product.unit}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-semibold text-stone-600">
              <Tag className="h-3 w-3" />
              Sin descuento
            </span>
          )}
          {hasDiscount && (product.discountStart || product.discountEnd) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-medium text-stone-600">
              <CalendarRange className="h-3 w-3" />
              {formatDate(product.discountStart) || 'Inicio'} - {formatDate(product.discountEnd) || 'Fin'}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={() => onEdit(product)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-xs font-bold text-stone-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
          >
            <Pencil className="h-3.5 w-3.5" /> Editar
          </button>
          <button
            onClick={() => onDelete(product.id)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
            aria-label={`Eliminar ${product.name}`}
          >
            <Trash2 className="h-3.5 w-3.5" /> Quitar
          </button>
        </div>
      </div>
    </article>
  );
}

function DemoProductCard({ product }) {
  return (
    <div className="relative">
      <ProductCard product={product} />
      <span className="absolute left-3 top-3 z-10 rounded-full bg-stone-900/75 px-2.5 py-1 text-[10px] font-bold text-white">
        Producto demo
      </span>
    </div>
  );
}

export default function StoreManagementPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [editingProduct, setEditingProduct] = useState(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [userProducts, setUserProducts] = useState(() => {
    const saved = readJson(`cropfind_products_${user?.id}`);
    return Array.isArray(saved) ? saved : [];
  });

  // Si el usuario entra después de montar la página, recarga sus productos.
  useEffect(() => {
    if (USE_API && user?.id) {
      let cancelled = false;
      apiRequest('/products/mine')
        .then((res) => {
          if (!cancelled && Array.isArray(res?.items)) {
            setUserProducts(res.items);
          }
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }
    const saved = readJson(`cropfind_products_${user?.id}`);
    setUserProducts(Array.isArray(saved) ? saved : []);
    return undefined;
  }, [user?.id]);

  const userId = user?.id;
  const userSlug = user?.slug;
  const company = useMemo(
    () => companies.find((item) => item.id === userId || item.slug === userSlug),
    [userId, userSlug],
  );
  const demoProducts = useMemo(() => products.filter((product) => product.companyId === company?.id), [company]);

  const activeDiscounts = useMemo(
    () => userProducts.filter((product) => Number(product.discount) > 0).length,
    [userProducts],
  );

  const openAddProduct = useCallback(() => {
    setEditingProduct(null);
    setProductModalOpen(true);
  }, []);

  const closeProductModal = useCallback(() => {
    setProductModalOpen(false);
    setEditingProduct(null);
  }, []);

  const handleEdit = useCallback((item) => {
    setEditingProduct(item);
    setProductModalOpen(true);
  }, []);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
        <p className="text-sm text-stone-500">Inicia sesión para administrar tu vitrina.</p>
      </div>
    );
  }

  if (!user.verified) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F6F8F5] px-4 py-16">
        <section className="max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <ShieldCheck className="h-7 w-7" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold text-stone-900">Verifica tu cuenta para publicar</h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-500">
            Cuando CropFind apruebe la documentación de tu empresa, podrás administrar tu vitrina y publicar productos.
          </p>
          <button
            onClick={() => navigate('/mi-local?utility=documentacion')}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-700"
          >
            Ir a verificación
          </button>
        </section>
      </main>
    );
  }

  const persistProducts = (next) => {
    setUserProducts(next);
    try {
      localStorage.setItem(`cropfind_products_${user.id}`, JSON.stringify(next));
    } catch {
      toast.error('No se pudo guardar', { description: 'Tus productos superan el espacio local disponible.' });
    }
  };

  const handleSave = async (product) => {
    const exists = userProducts.some((item) => item.id === product.id);
    if (USE_API) {
      try {
        const payload = {
          name: product.name,
          category: product.category,
          price: Math.max(1, Math.round(Number(product.price) || 1)),
          unit: product.unit || 'kg',
          availableQty: Math.max(0, Math.round(Number(product.availableQty) || 0)),
          availability: product.availability || 'Disponible',
          description: product.description || '',
          ...(typeof product.cover === 'string' && /^https?:\/\//i.test(product.cover)
            ? { cover: product.cover }
            : {}),
          certifications: Array.isArray(product.certifications) ? product.certifications : [],
        };
        const res = exists
          ? await apiRequest(`/products/${product.id}`, { method: 'PATCH', body: payload })
          : await apiRequest('/products', { method: 'POST', body: payload });
        const saved = res?.product || product;
        const next = exists
          ? userProducts.map((item) => (item.id === product.id ? saved : item))
          : [saved, ...userProducts];
        setUserProducts(next);
        setProductModalOpen(false);
        setEditingProduct(null);
        toast.success(exists ? 'Producto actualizado' : 'Producto publicado en tu vitrina');
      } catch (err) {
        toast.error(err?.message || 'No se pudo guardar el producto.');
      }
      return;
    }

    const next = exists
      ? userProducts.map((item) => (item.id === product.id ? product : item))
      : [product, ...userProducts];
    persistProducts(next);
    setProductModalOpen(false);
    setEditingProduct(null);
    toast.success(exists ? 'Producto actualizado' : 'Producto publicado en tu vitrina');
  };

  const handleDelete = async (id) => {
    if (USE_API) {
      try {
        await apiRequest(`/products/${id}`, { method: 'DELETE' });
      } catch (err) {
        toast.error(err?.message || 'No se pudo eliminar el producto.');
        return;
      }
    }
    persistProducts(userProducts.filter((product) => product.id !== id));
    setProductModalOpen(false);
    setEditingProduct(null);
    toast.success('Producto eliminado de tu vitrina');
  };

  return (
    <main className="min-h-screen bg-[#F6F8F5] pb-16 pt-[calc(var(--header-h)_+_1rem)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Encabezado */}
        <div className="overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-sm">
          <div className="border-b border-stone-100 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-800 px-6 py-7 text-white sm:px-8">
            <button
              onClick={() => navigate('/mi-local')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-100/90 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Volver a Mi local
            </button>

            <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-100">
                  <Store className="h-3.5 w-3.5" />
                  Mi vitrina
                </div>
                <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  Administra tu vitrina
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-50/80">
                  Publica productos, actualiza precios y descripciones, y crea descuentos con fecha de inicio y fin. Todo lo que configures aquí lo verán tus compradores.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => navigate('/mi-local/inventario')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15"
                >
                  <Boxes className="h-4 w-4" /> Inventario
                </button>
                <button
                  onClick={openAddProduct}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-50"
                >
                  <Plus className="h-4 w-4" /> Agregar producto
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-3 px-6 py-5 sm:grid-cols-3 sm:px-8">
            <SummaryStat icon={Package} value={userProducts.length} label="Productos publicados" tone="bg-emerald-100 text-emerald-700" />
            <SummaryStat icon={BadgePercent} value={activeDiscounts} label="Con descuento activo" tone="bg-amber-100 text-amber-700" />
            <SummaryStat icon={Eye} value={demoProducts.length} label="Productos demo visibles" tone="bg-stone-200 text-stone-700" />
          </div>
        </div>

        {/* Guía rápida */}
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {[
            { icon: Package, title: 'Publica con claridad', text: 'Agrega foto, precio, descripción y cantidad disponible.' },
            { icon: Tag, title: 'Mínimo de venta', text: 'Los productos se publican desde 100 unidades/kilos en adelante.' },
            { icon: BadgePercent, title: 'Descuentos con fechas', text: 'Activa ofertas indicando porcentaje, fecha de inicio y fecha de fin.' },
          ].map(({ icon, title, text }) => (
            <GuideCard key={title} icon={icon} title={title} text={text} />
          ))}
        </div>

        {/* Mis productos */}
        <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 border-b border-stone-100 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">Tus productos</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-stone-900">Productos en tu vitrina</h2>
              <p className="mt-1.5 text-sm text-stone-500">Edita, elimina o agrega descuentos cuando lo necesites.</p>
            </div>
            <button
              onClick={openAddProduct}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600"
            >
              <Plus className="h-4 w-4" /> Agregar producto
            </button>
          </div>

          {userProducts.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-stone-50/60 px-6 py-14 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <Package className="h-7 w-7" />
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-stone-900">Tu vitrina aún no tiene productos</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-500">
                Publica tu primer producto para que los compradores puedan verlo. Recuerda: mínimo 100 unidades/kilos y puedes agregar descuento con fechas.
              </p>
              <button
                onClick={openAddProduct}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" /> Publicar mi primer producto
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {userProducts.map((product) => (
                <ManagedProductCard
                  key={product.id}
                  product={product}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </section>

        {/* Demos / referencia */}
        {demoProducts.length > 0 && (
          <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="border-b border-stone-100 pb-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-stone-400">Referencia</p>
              <h2 className="mt-1 font-display text-xl font-bold text-stone-900">Productos demo de tu empresa</h2>
              <p className="mt-1.5 text-sm text-stone-500">
                Estos son ejemplos de referencia. Tus compradores verán principalmente los productos que publiques en tu vitrina.
              </p>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {demoProducts.map((product) => (
                <DemoProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}
      </div>

      {productModalOpen && (
        <AddProductModal
          onClose={closeProductModal}
          onSave={handleSave}
          onDelete={editingProduct ? handleDelete : undefined}
          product={editingProduct}
          companyName={user.empresa}
          companyId={user.id}
        />
      )}
    </main>
  );
}
