import {useEffect, useState} from 'react';
import {AlertCircle, CheckCircle2} from 'lucide-react';
import type {OrderRecord} from '../types';
import {formatINR} from '../utils/format';
import {PosterVisual} from './PosterVisual';

interface OrderSuccessPageProps {
  orderId: string;
  onContinueShopping: () => void;
  onBackToCheckout: () => void;
}

export function OrderSuccessPage({
  orderId,
  onContinueShopping,
  onBackToCheckout,
}: OrderSuccessPageProps) {
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/orders/${encodeURIComponent(orderId)}`)
      .then(async (res) => {
        const data = (await res.json()) as {order?: OrderRecord; error?: string};
        if (!res.ok || !data.order) {
          throw new Error(data.error || 'Could not load order receipt.');
        }
        return data.order;
      })
      .then((loadedOrder) => {
        if (!active) return;
        setOrder(loadedOrder);
        setLoading(false);
      })
      .catch((err: Error) => {
        if (!active) return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-sm text-neutral-600">Verifying order status...</p>
      </main>
    );
  }

  if (error || !order || order.paymentStatus !== 'paid') {
    return (
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-red-200 rounded-lg p-8 text-center">
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-neutral-950">
            Payment Not Verified
          </h1>
          <p className="text-sm text-neutral-600 mt-2">
            {error ||
              order?.failureReason ||
              'This order has not received a verified Razorpay payment confirmation.'}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackToCheckout}
              className="px-5 py-2.5 bg-neutral-950 text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 cursor-pointer"
            >
              Return to Checkout
            </button>
            <button
              type="button"
              onClick={onContinueShopping}
              className="px-5 py-2.5 border border-neutral-300 text-neutral-900 text-sm font-medium rounded-lg hover:border-neutral-950 cursor-pointer"
            >
              Browse Posters
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="bg-white border border-neutral-200 rounded-lg p-6 sm:p-10 space-y-8">
        <div className="flex items-start gap-4 pb-6 border-b border-neutral-200">
          <CheckCircle2 className="w-9 h-9 text-emerald-700 shrink-0 mt-0.5" strokeWidth={1.75} />
          <div>
            <p className="text-xs font-medium text-emerald-800">Payment Verified</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 mt-0.5">
              Order Confirmed
            </h1>
            <p className="text-sm text-neutral-600 mt-1.5">
              Thank you, {order.customerName}. Your posters are being prepared for dispatch.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#FAF9F6] border border-neutral-200 rounded-lg p-4">
          <div>
            <p className="text-xs text-neutral-500">Order ID</p>
            <p className="font-mono font-medium text-neutral-950 mt-0.5">{order.id}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Razorpay Payment ID</p>
            <p className="font-mono font-medium text-neutral-950 mt-0.5">
              {order.razorpayPaymentId}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-neutral-500">Shipping Address</p>
            <p className="text-neutral-900 mt-0.5">
              {order.address}, {order.city}, {order.state} - {order.pinCode} &middot; Phone:{' '}
              {order.customerPhone}
            </p>
          </div>
        </div>

        <div className="divide-y divide-neutral-200">
          {order.items.map((item, idx) => (
            <div key={`${item.productId}-${idx}`} className="py-3.5 flex items-center gap-4">
              <div className="w-14 aspect-[3/4] rounded overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0">
                <PosterVisual imageUrl={item.imageUrl} alt={item.name} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-neutral-950 truncate">{item.name}</p>
                <p className="text-xs text-neutral-500">
                  {item.size} &middot; Qty {item.quantity} &times; {formatINR(item.unitPrice)}
                </p>
              </div>
              <span className="font-semibold text-neutral-950 tabular-nums">
                {formatINR(item.lineTotal)}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-neutral-200 pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-neutral-700">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatINR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-neutral-700">
            <span>Delivery Charges</span>
            <span className="tabular-nums">
              {order.deliveryFee === 0 ? 'FREE' : formatINR(order.deliveryFee)}
            </span>
          </div>
          <div className="flex justify-between font-display text-lg font-bold text-neutral-950 pt-2 border-t border-neutral-200">
            <span>Total Paid</span>
            <span className="tabular-nums">{formatINR(order.totalAmount)}</span>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onContinueShopping}
            className="px-6 py-3 bg-neutral-950 text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </main>
  );
}
