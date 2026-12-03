import {useCallback, useEffect, useState} from 'react';
import {AccountPortalPage} from './components/AccountPortalPage';
import {CartPage} from './components/CartPage';
import {CheckoutPage} from './components/CheckoutPage';
import {HomePage} from './components/HomePage';
import {Navbar, type AppRoute} from './components/Navbar';
import {OrderSuccessPage} from './components/OrderSuccessPage';
import {ProductDetailPage} from './components/ProductDetailPage';
import {ShopPage, type SortOption} from './components/ShopPage';
import type {CartItem, PaymentConfig, PosterCategory, Product, UserProfile} from './types';

const CART_STORAGE_KEY = 'poster_hub_cart_v1';

function parseRouteFromLocation(): AppRoute {
  const {pathname, search} = window.location;
  const params = new URLSearchParams(search);

  if (pathname === '/shop') {
    return {page: 'shop', category: params.get('category') || 'All'};
  }
  if (pathname.startsWith('/product/')) {
    const productId = decodeURIComponent(pathname.slice('/product/'.length));
    if (productId) return {page: 'product', productId};
  }
  if (pathname === '/cart') return {page: 'cart'};
  if (pathname === '/checkout') return {page: 'checkout'};
  if (pathname === '/order-success') {
    const orderId = params.get('orderId') || '';
    if (orderId) return {page: 'order-success', orderId};
  }
  if (pathname === '/admin') return {page: 'account', initialTab: 'admin'};
  if (pathname === '/account') return {page: 'account', initialTab: 'customer'};
  return {page: 'home'};
}

function routeToUrl(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '/';
    case 'shop':
      return route.category && route.category !== 'All'
        ? `/shop?category=${encodeURIComponent(route.category)}`
        : '/shop';
    case 'product':
      return `/product/${encodeURIComponent(route.productId)}`;
    case 'cart':
      return '/cart';
    case 'checkout':
      return '/checkout';
    case 'order-success':
      return `/order-success?orderId=${encodeURIComponent(route.orderId)}`;
    case 'account':
      return route.initialTab === 'admin' ? '/admin' : '/account';
  }
}

function loadSavedCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.key === 'string' &&
        typeof item.productId === 'string' &&
        typeof item.name === 'string' &&
        typeof item.size === 'string' &&
        typeof item.unitPrice === 'number' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromLocation());
  const [cart, setCart] = useState<CartItem[]>(() => loadSavedCart());

  // Auth tokens kept strictly in React memory (never localStorage/sessionStorage)
  const [userToken, setUserToken] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>(() =>
    route.page === 'shop' ? route.category || 'All' : 'All',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [allCatalogProducts, setAllCatalogProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [loadingProductDetail, setLoadingProductDetail] = useState(false);

  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({
    configured: false,
    mode: 'unconfigured',
    deliveryFee: 49,
    freeDeliveryThreshold: 499,
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    fetch('/api/payments/config')
      .then((res) => res.json())
      .then((cfg: PaymentConfig) => setPaymentConfig(cfg))
      .catch(() => {});
  }, []);

  const refreshFullCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      const data = (await res.json()) as {products?: Product[]};
      setAllCatalogProducts(data.products || []);
    } catch {
      // keep existing catalog snapshot
    }
  }, []);

  useEffect(() => {
    refreshFullCatalog();
  }, [refreshFullCatalog]);

  useEffect(() => {
    const handlePopState = () => {
      const next = parseRouteFromLocation();
      setRoute(next);
      if (next.page === 'shop') {
        setSelectedCategory(next.category || 'All');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const targetUrl = routeToUrl(nextRoute);
    if (window.location.pathname + window.location.search !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    if (nextRoute.page === 'shop') {
      setSelectedCategory(nextRoute.category || 'All');
    }
    setRoute(nextRoute);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'All') {
        params.set('category', selectedCategory);
      }
      if (searchQuery.trim()) {
        params.set('search', searchQuery.trim());
      }
      if (sortBy !== 'featured') {
        params.set('sort', sortBy);
      }
      const res = await fetch(`/api/products?${params.toString()}`);
      const data = (await res.json()) as {products?: Product[]};
      setProducts(data.products || []);
    } catch {
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }, [selectedCategory, searchQuery, sortBy]);

  useEffect(() => {
    if (route.page === 'shop') {
      fetchProducts();
    }
    if (route.page === 'cart' || route.page === 'checkout') {
      refreshFullCatalog();
    }
  }, [route.page, fetchProducts, refreshFullCatalog]);

  useEffect(() => {
    if (route.page !== 'product') return;
    let active = true;
    setLoadingProductDetail(true);
    fetch(`/api/products/${encodeURIComponent(route.productId)}`)
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as {product?: Product};
        return data.product || null;
      })
      .then((prod) => {
        if (!active) return;
        setActiveProduct(prod);
        setLoadingProductDetail(false);
      })
      .catch(() => {
        if (!active) return;
        setActiveProduct(null);
        setLoadingProductDetail(false);
      });
    return () => {
      active = false;
    };
  }, [route]);

  const addToCart = useCallback(
    (product: Product, size?: string, unitPrice?: number, quantity = 1) => {
      if (product.stockCount <= 0) return;

      const defaultSize = product.sizes[0] || {label: 'A4 (8.3 × 11.7 in)', priceDelta: 0};
      const chosenSize = size || defaultSize.label;
      const chosenPrice =
        unitPrice !== undefined ? unitPrice : product.price + defaultSize.priceDelta;
      const key = `${product.id}::${chosenSize}`;

      setCart((prev) => {
        const currentProductTotal = prev
          .filter((item) => item.productId === product.id)
          .reduce((sum, item) => sum + item.quantity, 0);

        const availableToAdd = Math.max(0, product.stockCount - currentProductTotal);
        if (availableToAdd <= 0) return prev;
        const qtyToAdd = Math.min(quantity, availableToAdd);

        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? {...item, quantity: item.quantity + qtyToAdd} : item,
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            category: product.category,
            imageUrl: product.imageUrl,
            size: chosenSize,
            unitPrice: chosenPrice,
            quantity: qtyToAdd,
          },
        ];
      });
    },
    [],
  );

  const updateCartQuantity = useCallback(
    (key: string, quantity: number) => {
      setCart((prev) => {
        const target = prev.find((item) => item.key === key);
        if (!target) return prev;
        const liveProduct = allCatalogProducts.find((p) => p.id === target.productId);
        const otherSizeQty = prev
          .filter((item) => item.productId === target.productId && item.key !== key)
          .reduce((sum, item) => sum + item.quantity, 0);
        const maxAllowed = liveProduct
          ? Math.max(0, liveProduct.stockCount - otherSizeQty)
          : 25;
        const clamped = Math.max(1, Math.min(quantity, maxAllowed || 1));
        return prev.map((item) => (item.key === key ? {...item, quantity: clamped} : item));
      });
    },
    [allCatalogProducts],
  );

  const removeCartItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleCategorySelect = (category: PosterCategory | string) => {
    setSearchQuery('');
    setSortBy('featured');
    navigate({page: 'shop', category});
  };

  const handlePaymentVerified = (orderId: string) => {
    setCart([]);
    refreshFullCatalog();
    navigate({page: 'order-success', orderId});
  };

  const handleUserAuth = useCallback((token: string | null, profile: UserProfile | null) => {
    setUserToken(token);
    setUserProfile(profile);
  }, []);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#111111]">
      <Navbar
        currentPage={route.page}
        cartCount={totalCartItems}
        isUserSignedIn={Boolean(userToken)}
        isAdminSignedIn={Boolean(adminToken)}
        onNavigate={navigate}
      />

      <div className="flex-1">
        {route.page === 'home' && <HomePage onSelectCategory={handleCategorySelect} />}

        {route.page === 'shop' && (
          <ShopPage
            products={products}
            cart={cart}
            loading={loadingProducts}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            sortBy={sortBy}
            onCategoryChange={(cat) => navigate({page: 'shop', category: cat})}
            onSearchChange={setSearchQuery}
            onSortChange={setSortBy}
            onSelectProduct={(productId) => navigate({page: 'product', productId})}
            onAddToCart={(product) => addToCart(product)}
          />
        )}

        {route.page === 'product' && (
          <ProductDetailPage
            product={activeProduct}
            cart={cart}
            loading={loadingProductDetail}
            onBack={(cat) => navigate({page: 'shop', category: cat})}
            onAddToCart={addToCart}
            onGoToCart={() => navigate({page: 'cart'})}
          />
        )}

        {route.page === 'cart' && (
          <CartPage
            items={cart}
            products={allCatalogProducts}
            deliveryFeeThreshold={paymentConfig.freeDeliveryThreshold}
            standardDeliveryFee={paymentConfig.deliveryFee}
            onUpdateQuantity={updateCartQuantity}
            onRemoveItem={removeCartItem}
            onContinueShopping={() => navigate({page: 'shop', category: 'All'})}
            onProceedToCheckout={() => navigate({page: 'checkout'})}
          />
        )}

        {route.page === 'checkout' && (
          <CheckoutPage
            items={cart}
            products={allCatalogProducts}
            paymentConfig={paymentConfig}
            userToken={userToken}
            userProfile={userProfile}
            onBackToCart={() => navigate({page: 'cart'})}
            onPaymentVerified={handlePaymentVerified}
            onOpenAccountLogin={() => navigate({page: 'account', initialTab: 'customer'})}
          />
        )}

        {route.page === 'order-success' && (
          <OrderSuccessPage
            orderId={route.orderId}
            onContinueShopping={() => navigate({page: 'shop', category: 'All'})}
            onBackToCheckout={() => navigate({page: 'checkout'})}
          />
        )}

        {route.page === 'account' && (
          <AccountPortalPage
            userToken={userToken}
            userProfile={userProfile}
            adminToken={adminToken}
            initialPortal={route.initialTab}
            onUserAuth={handleUserAuth}
            onAdminAuth={setAdminToken}
            onCatalogMutated={() => {
              fetchProducts();
              refreshFullCatalog();
            }}
            onBrowseShop={() => navigate({page: 'shop', category: 'All'})}
          />
        )}
      </div>

      <footer className="border-t border-neutral-200 bg-white mt-12 sm:mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <span>&copy; {new Date().getFullYear()} POSTER HUB. All rights reserved.</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigate({page: 'home'})}
              className="hover:text-neutral-950 cursor-pointer py-1"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigate({page: 'shop', category: 'All'})}
              className="hover:text-neutral-950 cursor-pointer py-1"
            >
              All Posters
            </button>
            <button
              type="button"
              onClick={() => navigate({page: 'cart'})}
              className="hover:text-neutral-950 cursor-pointer py-1"
            >
              Cart
            </button>
            <button
              type="button"
              onClick={() => navigate({page: 'account'})}
              className="hover:text-neutral-950 cursor-pointer py-1"
            >
              {userToken ? 'My Account' : 'Sign In'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
