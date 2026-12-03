import {AlertCircle, ArrowRight, Minus, Plus, ShoppingBag, Trash2} from 'lucide-react';
import type {CartItem, Product} from '../types';
import {formatINR} from '../utils/format';
import {PosterVisual} from './PosterVisual';

interface CartPageProps {
  items: CartItem[];
  products: Product[];
  deliveryFeeThreshold: number;
  standardDeliveryFee: number;
  onUpdateQuantity: (key: string, quantity: number) => void;
  onRemoveItem: (key: string) => void;
  onContinueShopping: () => void;
  onProceedToCheckout: () => void;
}

export function CartPage({
  items,
  products,
  deliveryFeeThreshold,
  standardDeliveryFee,
  onUpdateQuantity,
  onRemoveItem,
  onContinueShopping,
  onProceedToCheckout,
}: CartPageProps) {
  const productMap = new Map(products.map((p) => [p.id, p]));

  // Calculate total quantity requested per product across sizes
  const totalQtyByProduct = new Map<string, number>();
  for (const item of items) {
    totalQtyByProduct.set(
      item.productId,
      (totalQtyByProduct.get(item.productId) || 0) + item.quantity,
    );
  }

  const hasStockConflict = items.some((item) => {
    const prod = productMap.get(item.productId);
    if (!prod) return false;
    const totalForProd = totalQtyByProduct.get(item.productId) || 0;
    return prod.stockCount <= 0 || totalForProd > prod.stockCount;
  });

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = items.length === 0 || subtotal >= deliveryFeeThreshold ? 0 : standardDeliveryFee;
  const total = subtotal + deliveryFee;
  const amountForFreeDelivery = Math.max(0, deliveryFeeThreshold - subtotal);

  return (
    <main className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-12">
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-neutral-200">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
          Shopping Cart
        </h1>
        <button
          type="button"
          onClick={onContinueShopping}
          className="text-sm font-medium text-neutral-600 hover:text-neutral-950 underline underline-offset-4 cursor-pointer whitespace-nowrap py-1"
        >
          Continue Shopping
        </button>
      </div>

      {items.length === 0 ? (
        <div className="py-16 sm:py-20 text-center bg-white border border-neutral-200 rounded-lg mt-6 px-4">
          <ShoppingBag className="w-10 h-10 text-neutral-400 mx-auto mb-3" strokeWidth={1.5} />
          <h2 className="font-display text-xl font-semibold text-neutral-950">
            Your cart is empty
          </h2>
          <p className="text-sm text-neutral-500 mt-1.5">
            Explore our poster collections and add your favorites to get started.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="mt-6 px-6 py-3 bg-neutral-950 text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 mt-6 sm:mt-8 items-start">
          <div className="lg:col-span-8 divide-y divide-neutral-200 bg-white border border-neutral-200 rounded-lg">
            {items.map((item) => {
              const liveProduct = productMap.get(item.productId);
              const liveStock = liveProduct ? liveProduct.stockCount : 25;
              const totalForProduct = totalQtyByProduct.get(item.productId) || item.quantity;
              const outOfStock = liveProduct ? liveStock <= 0 : false;
              const exceedsStock = liveProduct ? totalForProduct > liveStock : false;
              const canIncrement = liveProduct ? totalForProduct < liveStock : item.quantity < 25;

              return (
                <div key={item.key} className="p-4 sm:p-6 flex items-start gap-3.5 sm:gap-6">
                  <div className="w-20 sm:w-24 aspect-[3/4] rounded overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0">
                    <PosterVisual imageUrl={item.imageUrl} alt={item.name} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <p className="text-xs text-neutral-500 truncate">{item.category}</p>
                        <h2 className="font-display text-[15px] sm:text-lg font-semibold text-neutral-950">
                          {item.name}
                        </h2>
                        <p className="text-xs text-neutral-600 mt-0.5">Size: {item.size}</p>
                        <p className="text-sm font-medium text-neutral-800 tabular-nums mt-1">
                          {formatINR(item.unitPrice)} each
                        </p>
                      </div>

                      <p className="font-display text-sm sm:text-base font-bold text-neutral-950 tabular-nums shrink-0">
                        {formatINR(item.unitPrice * item.quantity)}
                      </p>
                    </div>

                    {(outOfStock || exceedsStock) && (
                      <div className="mt-2.5 p-2.5 rounded bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>
                          {outOfStock
                            ? 'This poster is currently out of stock. Please remove it to continue.'
                            : `Only ${liveStock} unit(s) available in stock. Reduce quantity to proceed.`}
                        </span>
                      </div>
                    )}

                    <div className="mt-4 flex items-center justify-between gap-4">
                      <div className="inline-flex items-center border border-neutral-300 rounded-lg">
                        <button
                          type="button"
                          onClick={() =>
                            item.quantity > 1
                              ? onUpdateQuantity(item.key, item.quantity - 1)
                              : onRemoveItem(item.key)
                          }
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-10 h-10 flex items-center justify-center text-neutral-700 hover:text-neutral-950 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={!canIncrement}
                          onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-10 h-10 flex items-center justify-center text-neutral-700 hover:text-neutral-950 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-red-700 transition-colors cursor-pointer py-2 px-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 bg-white border border-neutral-200 rounded-lg p-5 sm:p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-bold text-neutral-950">Order Summary</h2>

            <div className="space-y-3 text-sm border-b border-neutral-200 pb-4">
              <div className="flex items-center justify-between text-neutral-700">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-neutral-950">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-neutral-700">
                <span>Delivery Charges</span>
                <span className="tabular-nums font-medium text-neutral-950">
                  {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                </span>
              </div>
              {amountForFreeDelivery > 0 && (
                <p className="text-xs text-neutral-500">
                  Add {formatINR(amountForFreeDelivery)} more for free delivery across India.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className="font-display text-base font-bold text-neutral-950">Total</span>
              <span className="font-display text-xl font-bold text-neutral-950 tabular-nums">
                {formatINR(total)}
              </span>
            </div>

            {hasStockConflict && (
              <p className="text-xs text-red-700">
                Adjust quantities or remove out-of-stock posters before checking out.
              </p>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={hasStockConflict}
                onClick={onProceedToCheckout}
                className="w-full py-3.5 px-5 min-h-[48px] bg-neutral-950 text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 disabled:bg-neutral-300 disabled:text-neutral-500 disabled:cursor-not-allowed transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onContinueShopping}
                className="w-full py-3 px-5 min-h-[44px] border border-neutral-300 text-neutral-900 text-sm font-medium rounded-lg hover:border-neutral-950 transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
