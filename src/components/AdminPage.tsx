import {useCallback, useEffect, useState} from 'react';
import {
  AlertCircle,
  Edit3,
  LogOut,
  Minus,
  Package,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  POSTER_CATEGORIES,
  type OrderRecord,
  type Product,
  type SizeOption,
} from '../types';
import {formatINR} from '../utils/format';
import {PosterVisual} from './PosterVisual';

interface AdminDashboardProps {
  token: string;
  onSignOut: () => void;
  onCatalogMutated: () => void;
}

interface ProductFormState {
  id?: string;
  name: string;
  category: string;
  price: string;
  stockCount: string;
  description: string;
  imageUrl: string;
  inStock: boolean;
  sizes: SizeOption[];
}

const DEFAULT_SIZES: SizeOption[] = [
  {label: 'A4 (8.3 × 11.7 in)', priceDelta: 0},
  {label: 'A3 (11.7 × 16.5 in)', priceDelta: 100},
  {label: '18 × 24 in Gallery', priceDelta: 220},
];

const EMPTY_PRODUCT_FORM: ProductFormState = {
  name: '',
  category: POSTER_CATEGORIES[0],
  price: '199',
  stockCount: '20',
  description: '',
  imageUrl: '',
  inStock: true,
  sizes: DEFAULT_SIZES,
};

export function AdminDashboard({token, onSignOut, onCatalogMutated}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [formState, setFormState] = useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [updatingStockId, setUpdatingStockId] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    setDashboardError(null);
    try {
      const [prodRes, ordRes] = await Promise.all([
        fetch('/api/admin/products', {
          headers: {Authorization: `Bearer ${token}`},
        }),
        fetch('/api/admin/orders', {
          headers: {Authorization: `Bearer ${token}`},
        }),
      ]);

      if (prodRes.status === 401 || ordRes.status === 401) {
        onSignOut();
        setLoadingData(false);
        return;
      }

      const prodData = (await prodRes.json()) as {products?: Product[]; error?: string};
      const ordData = (await ordRes.json()) as {orders?: OrderRecord[]; error?: string};

      if (!prodRes.ok) throw new Error(prodData.error || 'Failed to load products.');
      if (!ordRes.ok) throw new Error(ordData.error || 'Failed to load orders.');

      setProducts(prodData.products || []);
      setOrders(ordData.orders || []);
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Unable to load admin data.');
    } finally {
      setLoadingData(false);
    }
  }, [token, onSignOut]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const openCreateForm = () => {
    setFormState(EMPTY_PRODUCT_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setFormState({
      id: product.id,
      name: product.name,
      category: product.category,
      price: String(product.price),
      stockCount: String(product.stockCount),
      description: product.description,
      imageUrl: product.imageUrl,
      inStock: product.inStock,
      sizes: product.sizes.length > 0 ? product.sizes : DEFAULT_SIZES,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleQuickStockChange = async (product: Product, nextStock: number) => {
    if (nextStock < 0) return;
    setUpdatingStockId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}/stock`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({stockCount: nextStock}),
      });
      if (res.ok) {
        const data = (await res.json()) as {product?: Product};
        if (data.product) {
          setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product! : p)));
          onCatalogMutated();
        }
      }
    } catch {
      setDashboardError('Failed to update stock count.');
    } finally {
      setUpdatingStockId(null);
    }
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setFormError('Please select a PNG, JPG, or WebP image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFormError('Image file must be 2MB or smaller.');
      return;
    }

    setUploadingImage(true);
    setFormError(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read file'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({filename: file.name, dataUrl}),
      });
      const data = (await res.json()) as {imageUrl?: string; error?: string};
      if (!res.ok || !data.imageUrl) {
        setFormError(data.error || 'Image upload failed.');
        return;
      }
      setFormState((prev) => ({...prev, imageUrl: data.imageUrl!}));
    } catch {
      setFormError('Failed to upload image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedPrice = Number(formState.price);
    const parsedStock = Number(formState.stockCount);
    if (!formState.name.trim()) {
      setFormError('Please enter a poster name.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 49) {
      setFormError('Please enter a valid price in ₹ (minimum ₹49).');
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setFormError('Stock count must be a whole number (0 or greater).');
      return;
    }
    if (!formState.description.trim() || formState.description.trim().length < 6) {
      setFormError('Please provide a short description (at least 6 characters).');
      return;
    }
    if (!formState.imageUrl.trim()) {
      setFormError('Please upload a poster image or paste an image URL.');
      return;
    }

    setSavingProduct(true);
    try {
      const isEdit = Boolean(formState.id);
      const url = isEdit ? `/api/admin/products/${formState.id}` : '/api/admin/products';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formState.name.trim(),
          category: formState.category,
          price: Math.round(parsedPrice),
          stockCount: parsedStock,
          description: formState.description.trim(),
          imageUrl: formState.imageUrl.trim(),
          inStock: formState.inStock,
          sizes: formState.sizes,
        }),
      });

      const data = (await res.json()) as {product?: Product; error?: string};
      if (!res.ok || !data.product) {
        setFormError(data.error || 'Could not save poster.');
        setSavingProduct(false);
        return;
      }

      setFormOpen(false);
      await loadAdminData();
      onCatalogMutated();
    } catch {
      setFormError('Network error saving poster.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${token}`},
      });
      if (res.ok) {
        setConfirmDeleteId(null);
        await loadAdminData();
        onCatalogMutated();
      }
    } catch {
      setDashboardError('Failed to delete poster.');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, fulfillmentStatus: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({fulfillmentStatus}),
      });
      if (res.ok) {
        await loadAdminData();
      }
    } catch {
      setDashboardError('Failed to update order status.');
    }
  };

  const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
  const paidRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const lowOrOutCount = products.filter((p) => p.stockCount <= 5).length;

  return (
    <main className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-200">
        <div>
          <p className="text-xs font-medium text-neutral-500">Store Owner Dashboard</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
            Admin &amp; Inventory
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openCreateForm}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] bg-neutral-950 text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Poster</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[42px] border border-neutral-300 text-neutral-700 text-sm font-medium rounded-lg hover:border-neutral-950 hover:text-neutral-950 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-5">
          <p className="text-xs text-neutral-500">Catalog Posters</p>
          <p className="font-display text-xl sm:text-2xl font-bold text-neutral-950 tabular-nums mt-1">
            {products.length}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-5">
          <p className="text-xs text-neutral-500">Low / Out of Stock</p>
          <p className="font-display text-xl sm:text-2xl font-bold text-neutral-950 tabular-nums mt-1">
            {lowOrOutCount}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-5">
          <p className="text-xs text-neutral-500">Paid Orders</p>
          <p className="font-display text-xl sm:text-2xl font-bold text-neutral-950 tabular-nums mt-1">
            {paidOrders.length}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-5">
          <p className="text-xs text-neutral-500">Verified Revenue</p>
          <p className="font-display text-xl sm:text-2xl font-bold text-neutral-950 tabular-nums mt-1">
            {formatINR(paidRevenue)}
          </p>
        </div>
      </div>

      {dashboardError && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{dashboardError}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-200 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'products'
              ? 'border-neutral-950 text-neutral-950'
              : 'border-transparent text-neutral-500 hover:text-neutral-900'
          }`}
        >
          Inventory &amp; Products ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'orders'
              ? 'border-neutral-950 text-neutral-950'
              : 'border-transparent text-neutral-500 hover:text-neutral-900'
          }`}
        >
          Orders ({orders.length})
        </button>
      </div>

      {loadingData ? (
        <p className="text-sm text-neutral-500 py-8">Loading store records...</p>
      ) : activeTab === 'products' ? (
        <>
          {/* Mobile Product Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-neutral-200 rounded-lg p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 aspect-[3/4] rounded overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0">
                    <PosterVisual imageUrl={product.imageUrl} alt={product.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-neutral-500">{product.category}</p>
                    <p className="font-display font-semibold text-neutral-950 truncate">
                      {product.name}
                    </p>
                    <p className="text-sm font-bold tabular-nums text-neutral-950 mt-0.5">
                      {formatINR(product.price)}
                    </p>
                    <p
                      className={`text-xs font-medium mt-1 ${
                        product.stockCount === 0
                          ? 'text-red-700'
                          : product.stockCount <= 5
                            ? 'text-amber-700'
                            : 'text-emerald-800'
                      }`}
                    >
                      {product.stockCount === 0
                        ? 'Out of Stock'
                        : `${product.stockCount} in stock`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-neutral-100">
                  <div className="inline-flex items-center border border-neutral-300 rounded-lg">
                    <button
                      type="button"
                      disabled={updatingStockId === product.id || product.stockCount <= 0}
                      onClick={() => handleQuickStockChange(product, product.stockCount - 1)}
                      aria-label="Decrease stock"
                      className="w-9 h-9 flex items-center justify-center text-neutral-700 disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 text-xs font-semibold tabular-nums">
                      Stock: {product.stockCount}
                    </span>
                    <button
                      type="button"
                      disabled={updatingStockId === product.id}
                      onClick={() => handleQuickStockChange(product, product.stockCount + 1)}
                      aria-label="Increase stock"
                      className="w-9 h-9 flex items-center justify-center text-neutral-700 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(product)}
                      className="px-3 py-2 text-xs font-medium border border-neutral-300 rounded-lg text-neutral-800 cursor-pointer"
                    >
                      Edit
                    </button>
                    {confirmDeleteId === product.id ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product.id)}
                        className="px-3 py-2 text-xs font-semibold bg-red-600 text-white rounded-lg cursor-pointer"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(product.id)}
                        className="px-3 py-2 text-xs font-medium border border-neutral-300 rounded-lg text-red-700 cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Product Table */}
          <div className="hidden md:block bg-white border border-neutral-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 bg-[#FAF9F6] text-xs font-semibold text-neutral-600">
                    <th className="py-3.5 px-4">Poster</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Base Price</th>
                    <th className="py-3.5 px-4">Stock Count</th>
                    <th className="py-3.5 px-4">Listing</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 text-sm">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-neutral-50/70">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 aspect-[3/4] rounded overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0">
                            <PosterVisual imageUrl={product.imageUrl} alt={product.name} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-neutral-950 truncate max-w-xs">
                              {product.name}
                            </p>
                            <p className="text-xs text-neutral-500 truncate max-w-xs">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-neutral-700 whitespace-nowrap">
                        {product.category}
                      </td>
                      <td className="py-3.5 px-4 font-semibold tabular-nums text-neutral-950 whitespace-nowrap">
                        {formatINR(product.price)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center border border-neutral-300 rounded-lg bg-white">
                          <button
                            type="button"
                            disabled={updatingStockId === product.id || product.stockCount <= 0}
                            onClick={() => handleQuickStockChange(product, product.stockCount - 1)}
                            aria-label={`Decrease stock for ${product.name}`}
                            className="w-7 h-7 flex items-center justify-center text-neutral-700 hover:text-neutral-950 disabled:opacity-40 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span
                            className={`w-10 text-center text-xs font-semibold tabular-nums ${
                              product.stockCount === 0
                                ? 'text-red-700'
                                : product.stockCount <= 5
                                  ? 'text-amber-700'
                                  : 'text-neutral-950'
                            }`}
                          >
                            {product.stockCount}
                          </span>
                          <button
                            type="button"
                            disabled={updatingStockId === product.id}
                            onClick={() => handleQuickStockChange(product, product.stockCount + 1)}
                            aria-label={`Increase stock for ${product.name}`}
                            className="w-7 h-7 flex items-center justify-center text-neutral-700 hover:text-neutral-950 disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${
                            !product.inStock
                              ? 'text-neutral-500'
                              : product.stockCount === 0
                                ? 'text-red-700'
                                : 'text-emerald-800'
                          }`}
                        >
                          {!product.inStock
                            ? 'Hidden'
                            : product.stockCount === 0
                              ? 'Out of Stock'
                              : 'Active'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {confirmDeleteId === product.id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product.id)}
                              className="px-2.5 py-1 text-xs font-semibold bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 text-xs font-medium border border-neutral-300 rounded hover:border-neutral-900 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditForm(product)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-neutral-300 rounded hover:border-neutral-950 text-neutral-800 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-neutral-300 rounded hover:border-red-600 hover:text-red-700 text-neutral-700 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : orders.length === 0 ? (
        <div className="py-16 text-center bg-white border border-neutral-200 rounded-lg">
          <Package className="w-9 h-9 text-neutral-400 mx-auto mb-2.5" strokeWidth={1.5} />
          <p className="font-display text-base font-semibold text-neutral-900">No orders yet</p>
          <p className="text-sm text-neutral-500 mt-1">
            Verified customer orders will appear here after Razorpay checkout.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Order Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white border border-neutral-200 rounded-lg p-4 space-y-3 text-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-semibold text-neutral-950">{ord.id}</p>
                    <p className="text-xs text-neutral-500">
                      {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <p className="font-display font-bold tabular-nums text-neutral-950">
                    {formatINR(ord.totalAmount)}
                  </p>
                </div>

                <div className="text-xs text-neutral-700 space-y-1">
                  <p className="font-medium text-neutral-950">
                    {ord.customerName} &middot; {ord.customerPhone}
                  </p>
                  <p className="text-neutral-500">
                    {ord.city}, {ord.pinCode}
                  </p>
                  <ul className="pt-1 space-y-0.5">
                    {ord.items.map((it, idx) => (
                      <li key={idx}>
                        {it.quantity}&times; {it.name} ({it.size})
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-3">
                  <span
                    className={`text-xs font-semibold ${
                      ord.paymentStatus === 'paid'
                        ? 'text-emerald-800'
                        : ord.paymentStatus === 'failed'
                          ? 'text-red-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {ord.paymentStatus === 'paid'
                      ? 'Paid (Verified)'
                      : ord.paymentStatus === 'failed'
                        ? 'Failed'
                        : 'Pending'}
                  </span>
                  {ord.paymentStatus === 'paid' && (
                    <select
                      value={ord.fulfillmentStatus}
                      onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                      className="px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white text-neutral-900"
                    >
                      <option value="Processing">Processing</option>
                      <option value="Printed">Printed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Order Table */}
          <div className="hidden md:block bg-white border border-neutral-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 bg-[#FAF9F6] text-xs font-semibold text-neutral-600">
                    <th className="py-3.5 px-4">Order</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Items</th>
                    <th className="py-3.5 px-4">Total</th>
                    <th className="py-3.5 px-4">Payment</th>
                    <th className="py-3.5 px-4">Fulfillment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 text-sm">
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-4 px-4 align-top">
                        <p className="font-mono text-xs font-semibold text-neutral-950">{ord.id}</p>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                        </p>
                      </td>
                      <td className="py-4 px-4 align-top">
                        <p className="font-medium text-neutral-950">{ord.customerName}</p>
                        <p className="text-xs text-neutral-500">
                          {ord.customerPhone} &middot; {ord.city}, {ord.pinCode}
                        </p>
                      </td>
                      <td className="py-4 px-4 align-top">
                        <ul className="space-y-1 text-xs text-neutral-700">
                          {ord.items.map((it, idx) => (
                            <li key={idx}>
                              {it.quantity}&times; {it.name} ({it.size})
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="py-4 px-4 align-top font-semibold tabular-nums text-neutral-950 whitespace-nowrap">
                        {formatINR(ord.totalAmount)}
                      </td>
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            ord.paymentStatus === 'paid'
                              ? 'text-emerald-800'
                              : ord.paymentStatus === 'failed'
                                ? 'text-red-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {ord.paymentStatus === 'paid'
                            ? 'Paid (Verified)'
                            : ord.paymentStatus === 'failed'
                              ? 'Failed'
                              : 'Pending'}
                        </span>
                        {ord.razorpayPaymentId && (
                          <p className="font-mono text-[11px] text-neutral-500 mt-0.5">
                            {ord.razorpayPaymentId}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        {ord.paymentStatus === 'paid' ? (
                          <select
                            value={ord.fulfillmentStatus}
                            onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                            aria-label={`Fulfillment status for order ${ord.id}`}
                            className="px-2.5 py-1.5 text-xs border border-neutral-300 rounded bg-white text-neutral-900 focus:outline-none focus:border-neutral-950 cursor-pointer"
                          >
                            <option value="Processing">Processing</option>
                            <option value="Printed">Printed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        ) : (
                          <span className="text-xs text-neutral-400">{ord.fulfillmentStatus}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Add / Edit Poster Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-3.5 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={formState.id ? 'Edit Poster' : 'Add New Poster'}
        >
          <div className="bg-white border border-neutral-200 rounded-lg max-w-xl w-full p-5 sm:p-7 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h2 className="font-display text-lg font-bold text-neutral-950">
                {formState.id ? 'Edit Poster' : 'Add New Poster'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close form"
                className="text-neutral-500 hover:text-neutral-950 cursor-pointer p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-800">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Poster Name *
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState((prev) => ({...prev, name: e.target.value}))}
                  placeholder="Kyoto Sunset Print"
                  className="w-full px-3 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-neutral-800 mb-1">
                    Category *
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState((prev) => ({...prev, category: e.target.value}))}
                    className="w-full px-3 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-neutral-950"
                  >
                    {POSTER_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-800 mb-1">
                    Base Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={49}
                    max={100000}
                    required
                    value={formState.price}
                    onChange={(e) => setFormState((prev) => ({...prev, price: e.target.value}))}
                    className="w-full px-3 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg tabular-nums focus:outline-none focus:border-neutral-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-800 mb-1">
                    Stock Count *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    required
                    value={formState.stockCount}
                    onChange={(e) =>
                      setFormState((prev) => ({...prev, stockCount: e.target.value}))
                    }
                    className="w-full px-3 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg tabular-nums focus:outline-none focus:border-neutral-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Short Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formState.description}
                  onChange={(e) =>
                    setFormState((prev) => ({...prev, description: e.target.value}))
                  }
                  placeholder="250gsm archival matte art print..."
                  className="w-full px-3 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Poster Image URL or File Upload *
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    value={formState.imageUrl}
                    onChange={(e) => setFormState((prev) => ({...prev, imageUrl: e.target.value}))}
                    placeholder="https://... or upload an image file"
                    className="flex-1 px-3 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 border border-neutral-300 rounded-lg text-xs font-medium text-neutral-800 hover:border-neutral-950 cursor-pointer whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageFileUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="inStockCheck"
                  type="checkbox"
                  checked={formState.inStock}
                  onChange={(e) => setFormState((prev) => ({...prev, inStock: e.target.checked}))}
                  className="w-4 h-4 accent-neutral-950"
                />
                <label htmlFor="inStockCheck" className="text-sm text-neutral-800">
                  Available in Storefront
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium border border-neutral-300 rounded-lg hover:border-neutral-950 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2.5 text-sm font-semibold bg-neutral-950 text-white rounded-lg hover:bg-neutral-800 disabled:opacity-60 cursor-pointer"
                >
                  {savingProduct ? 'Saving...' : formState.id ? 'Save Changes' : 'Add Poster'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
