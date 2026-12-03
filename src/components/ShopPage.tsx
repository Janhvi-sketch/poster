import {useState} from 'react';
import {Check, Search, SlidersHorizontal, X} from 'lucide-react';
import {POSTER_CATEGORIES, type CartItem, type Product} from '../types';
import {formatINR} from '../utils/format';
import {PosterVisual} from './PosterVisual';

export type SortOption = 'featured' | 'price_asc' | 'price_desc';

interface ShopPageProps {
  products: Product[];
  cart: CartItem[];
  loading: boolean;
  selectedCategory: string;
  searchQuery: string;
  sortBy: SortOption;
  onCategoryChange: (category: string) => void;
  onSearchChange: (query: string) => void;
  onSortChange: (sort: SortOption) => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

export function ShopPage({
  products,
  cart,
  loading,
  selectedCategory,
  searchQuery,
  sortBy,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onSelectProduct,
  onAddToCart,
}: ShopPageProps) {
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const handleQuickAdd = (product: Product) => {
    const qtyInCart = cart
      .filter((item) => item.productId === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);
    if (product.stockCount <= 0 || qtyInCart >= product.stockCount) {
      return;
    }
    onAddToCart(product);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1200);
  };

  const allCategories = ['All', ...POSTER_CATEGORIES];

  return (
    <main className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-neutral-200">
        <div>
          <p className="text-xs font-medium text-neutral-500 mb-1">
            {selectedCategory === 'All' ? 'Complete Collection' : 'Poster Category'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
            {selectedCategory === 'All' ? 'All Posters' : selectedCategory}
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search anime, cartoon, music..."
              aria-label="Search posters"
              className="w-full pl-9 pr-9 py-2.5 text-base sm:text-sm bg-white border border-neutral-300 rounded-lg text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-950 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-800 cursor-pointer p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="relative flex items-center">
            <SlidersHorizontal
              className="w-4 h-4 text-neutral-500 absolute left-3 pointer-events-none"
              strokeWidth={1.75}
            />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Sort posters by price"
              className="w-full sm:w-auto pl-9 pr-8 py-2.5 text-base sm:text-sm bg-white border border-neutral-300 rounded-lg text-neutral-950 focus:outline-none focus:border-neutral-950 cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="py-4 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {allCategories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 min-h-[40px] ${
                active
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-400 hover:text-neutral-950'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 pt-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="animate-pulse">
              <div className="aspect-[3/4] bg-neutral-200/70 rounded-lg" />
              <div className="mt-3 h-4 bg-neutral-200/70 rounded w-3/4" />
              <div className="mt-2 h-4 bg-neutral-200/70 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center bg-white border border-neutral-200 rounded-lg mt-4 px-4">
          <p className="font-display text-lg font-semibold text-neutral-900">No posters found</p>
          <p className="text-sm text-neutral-500 mt-1">
            Try another search keyword or switch to All Posters.
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onCategoryChange('All');
            }}
            className="mt-5 px-4 py-2.5 text-sm font-medium bg-neutral-950 text-white rounded-lg hover:bg-neutral-800 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-10 pt-2">
          {products.map((product) => {
            const isAdded = recentlyAddedId === product.id;
            const qtyInCart = cart
              .filter((item) => item.productId === product.id)
              .reduce((sum, item) => sum + item.quantity, 0);
            const outOfStock = product.stockCount <= 0;
            const maxInCart = !outOfStock && qtyInCart >= product.stockCount;
            const disabled = outOfStock || maxInCart;

            return (
              <article key={product.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectProduct(product.id)}
                  className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900 rounded-lg"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-neutral-100 border border-neutral-200/80 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:shadow-[0_12px_24px_-12px_rgba(0,0,0,0.14)]">
                    <div
                      className={`w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
                        outOfStock ? 'opacity-65' : ''
                      }`}
                    >
                      <PosterVisual imageUrl={product.imageUrl} alt={product.name} />
                    </div>
                  </div>
                </button>

                <div className="mt-2.5 sm:mt-3 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-neutral-500">
                      <span className="truncate">{product.category}</span>
                      {outOfStock ? (
                        <span className="text-red-700 font-medium shrink-0">Out of Stock</span>
                      ) : product.stockCount <= 5 ? (
                        <span className="text-amber-700 font-medium shrink-0 tabular-nums">
                          {product.stockCount} left
                        </span>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.id)}
                      className="mt-0.5 text-left font-display text-sm sm:text-base font-semibold text-neutral-950 hover:underline cursor-pointer line-clamp-1"
                    >
                      {product.name}
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5">
                    <span className="tabular-nums text-[15px] font-semibold text-neutral-950">
                      {formatINR(product.price)}
                    </span>

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleQuickAdd(product)}
                      className={`w-full sm:w-auto px-3 py-2 min-h-[38px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 inline-flex items-center justify-center gap-1.5 ${
                        disabled
                          ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                          : isAdded
                            ? 'bg-emerald-700 text-white cursor-pointer'
                            : 'bg-neutral-950 text-white hover:bg-neutral-800 cursor-pointer'
                      }`}
                    >
                      {outOfStock ? (
                        <span>Out of Stock</span>
                      ) : maxInCart ? (
                        <span>Max in Cart</span>
                      ) : isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <span>Add to Cart</span>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
