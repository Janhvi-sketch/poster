import {useEffect, useState} from 'react';
import {ArrowLeft, Check, Minus, Plus} from 'lucide-react';
import type {CartItem, Product} from '../types';
import {formatINR} from '../utils/format';
import {PosterVisual} from './PosterVisual';

interface ProductDetailPageProps {
  product: Product | null;
  cart: CartItem[];
  loading: boolean;
  onBack: (category: string) => void;
  onAddToCart: (product: Product, size: string, unitPrice: number, quantity: number) => void;
  onGoToCart: () => void;
}

export function ProductDetailPage({
  product,
  cart,
  loading,
  onBack,
  onAddToCart,
  onGoToCart,
}: ProductDetailPageProps) {
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedSizeIndex(0);
    setQuantity(1);
    setAddedFeedback(false);
  }, [product?.id]);

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-pulse">
          <div className="aspect-[3/4] bg-neutral-200/70 rounded-lg" />
          <div className="space-y-4 py-6">
            <div className="h-4 bg-neutral-200/70 rounded w-1/4" />
            <div className="h-8 bg-neutral-200/70 rounded w-3/4" />
            <div className="h-6 bg-neutral-200/70 rounded w-1/5" />
            <div className="h-20 bg-neutral-200/70 rounded w-full" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-neutral-950">Poster not found</h1>
        <p className="text-sm text-neutral-500 mt-2">
          This poster may have been removed or is currently unavailable.
        </p>
        <button
          type="button"
          onClick={() => onBack('All')}
          className="mt-6 px-5 py-2.5 bg-neutral-950 text-white text-sm font-medium rounded-lg hover:bg-neutral-800 cursor-pointer"
        >
          Browse All Posters
        </button>
      </main>
    );
  }

  const cartQtyForProduct = cart
    .filter((item) => item.productId === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);

  const remainingStock = Math.max(0, product.stockCount - cartQtyForProduct);
  const outOfStock = product.stockCount <= 0;
  const maxReached = !outOfStock && remainingStock === 0;
  const effectiveQty = remainingStock > 0 ? Math.min(quantity, remainingStock) : 1;

  const sizeOption = product.sizes[selectedSizeIndex] || product.sizes[0];
  const unitPrice = product.price + (sizeOption ? sizeOption.priceDelta : 0);

  const handleAdd = () => {
    if (outOfStock || maxReached || effectiveQty > remainingStock) return;
    onAddToCart(product, sizeOption.label, unitPrice, effectiveQty);
    setQuantity(1);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2500);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
      <button
        type="button"
        onClick={() => onBack(product.category)}
        className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 mb-5 py-1 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to {product.category}</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start">
        <div className="lg:col-span-6">
          <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-neutral-100 border border-neutral-200">
            <PosterVisual imageUrl={product.imageUrl} alt={product.name} />
          </div>
        </div>

        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-6">
          <div className="border-b border-neutral-200 pb-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-neutral-500">{product.category}</p>
              <p
                className={`text-xs font-semibold tabular-nums ${
                  outOfStock
                    ? 'text-red-700'
                    : product.stockCount <= 5
                      ? 'text-amber-700'
                      : 'text-emerald-800'
                }`}
              >
                {outOfStock
                  ? 'Out of Stock'
                  : product.stockCount <= 5
                    ? `Only ${product.stockCount} left in stock`
                    : `In Stock (${product.stockCount} available)`}
              </p>
            </div>
            <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
              {product.name}
            </h1>
            <p className="mt-3 tabular-nums font-display text-2xl font-bold text-neutral-950">
              {formatINR(unitPrice)}
            </p>
          </div>

          <p className="text-[15px] leading-relaxed text-neutral-700">{product.description}</p>

          {/* Size Selector */}
          {product.sizes.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-neutral-950 mb-2.5">
                Poster Size
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {product.sizes.map((size, idx) => {
                  const active = idx === selectedSizeIndex;
                  const sizePrice = product.price + size.priceDelta;
                  return (
                    <button
                      key={size.label}
                      type="button"
                      onClick={() => setSelectedSizeIndex(idx)}
                      className={`px-3.5 py-3 rounded-lg border text-left transition-colors cursor-pointer min-h-[44px] ${
                        active
                          ? 'border-neutral-950 bg-neutral-950 text-white'
                          : 'border-neutral-300 bg-white text-neutral-900 hover:border-neutral-500'
                      }`}
                    >
                      <div className="text-xs font-medium truncate">{size.label}</div>
                      <div
                        className={`text-xs tabular-nums mt-0.5 ${
                          active ? 'text-neutral-300' : 'text-neutral-500'
                        }`}
                      >
                        {formatINR(sizePrice)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="block text-sm font-semibold text-neutral-950">Quantity</label>
              {cartQtyForProduct > 0 && (
                <span className="text-xs text-neutral-500 tabular-nums">
                  {cartQtyForProduct} already in cart
                </span>
              )}
            </div>
            <div className="inline-flex items-center border border-neutral-300 bg-white rounded-lg">
              <button
                type="button"
                disabled={outOfStock || maxReached || effectiveQty <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-11 h-11 flex items-center justify-center text-neutral-700 hover:text-neutral-950 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-11 text-center text-sm font-semibold tabular-nums">
                {outOfStock || maxReached ? 0 : effectiveQty}
              </span>
              <button
                type="button"
                disabled={outOfStock || maxReached || effectiveQty >= remainingStock}
                onClick={() => setQuantity((q) => Math.min(remainingStock, q + 1))}
                aria-label="Increase quantity"
                className="w-11 h-11 flex items-center justify-center text-neutral-700 hover:text-neutral-950 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={outOfStock || maxReached}
              onClick={handleAdd}
              className={`flex-1 py-3.5 px-6 min-h-[48px] rounded-lg text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 ${
                outOfStock || maxReached
                  ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                  : 'bg-neutral-950 text-white hover:bg-neutral-800 cursor-pointer'
              }`}
            >
              {outOfStock ? (
                <span>Out of Stock</span>
              ) : maxReached ? (
                <span>Maximum Stock in Cart</span>
              ) : addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Cart</span>
                </>
              ) : (
                <span>Add to Cart — {formatINR(unitPrice * effectiveQty)}</span>
              )}
            </button>

            {(addedFeedback || cartQtyForProduct > 0) && (
              <button
                type="button"
                onClick={onGoToCart}
                className="py-3.5 px-5 min-h-[48px] rounded-lg border border-neutral-950 text-neutral-950 text-sm font-semibold hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                View Cart
              </button>
            )}
          </div>

          {maxReached && (
            <p className="text-xs text-amber-800">
              You have all {product.stockCount} available units of this poster in your cart.
            </p>
          )}

          <div className="pt-4 border-t border-neutral-200 text-xs text-neutral-500 space-y-1.5">
            <p>Printed on 250gsm archival matte paper with fade-resistant pigment ink.</p>
            <p>Free delivery across India on orders of ₹499 or more (₹49 flat shipping below ₹499).</p>
          </div>
        </div>
      </div>
    </main>
  );
}
