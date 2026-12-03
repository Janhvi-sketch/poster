import {useEffect, useState} from 'react';
import {AlertCircle, ArrowLeft, Lock, ShieldCheck} from 'lucide-react';
import {
  INDIAN_STATES,
  type CartItem,
  type CustomerDetails,
  type PaymentConfig,
  type Product,
  type UserProfile,
} from '../types';
import {formatINR, loadRazorpayScript} from '../utils/format';
import {PosterVisual} from './PosterVisual';

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    description?: string;
    reason?: string;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: RazorpayFailureResponse) => void) => void;
}

interface CheckoutPageProps {
  items: CartItem[];
  products: Product[];
  paymentConfig: PaymentConfig;
  userToken: string | null;
  userProfile: UserProfile | null;
  onBackToCart: () => void;
  onPaymentVerified: (orderId: string) => void;
  onOpenAccountLogin: () => void;
}

export function CheckoutPage({
  items,
  products,
  paymentConfig,
  userToken,
  userProfile,
  onBackToCart,
  onPaymentVerified,
  onOpenAccountLogin,
}: CheckoutPageProps) {
  const [form, setForm] = useState<CustomerDetails>(() => ({
    fullName: userProfile?.fullName || '',
    email: userProfile?.email || '',
    phone: userProfile?.phone || '',
    address: userProfile?.address || '',
    city: userProfile?.city || '',
    state: userProfile?.state || '',
    pinCode: userProfile?.pinCode || '',
  }));
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerDetails, string>>>({});
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Sync saved profile fields if user signs in or profile loads
  useEffect(() => {
    if (!userProfile) return;
    setForm((prev) => ({
      fullName: prev.fullName || userProfile.fullName || '',
      email: prev.email || userProfile.email || '',
      phone: prev.phone || userProfile.phone || '',
      address: prev.address || userProfile.address || '',
      city: prev.city || userProfile.city || '',
      state: prev.state || userProfile.state || '',
      pinCode: prev.pinCode || userProfile.pinCode || '',
    }));
  }, [userProfile]);

  const productMap = new Map(products.map((p) => [p.id, p]));
  const totalQtyByProduct = new Map<string, number>();
  for (const item of items) {
    totalQtyByProduct.set(
      item.productId,
      (totalQtyByProduct.get(item.productId) || 0) + item.quantity,
    );
  }
  const hasStockIssue = items.some((item) => {
    const prod = productMap.get(item.productId);
    if (!prod) return false;
    const requested = totalQtyByProduct.get(item.productId) || item.quantity;
    return prod.stockCount <= 0 || requested > prod.stockCount;
  });

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee =
    items.length === 0 || subtotal >= paymentConfig.freeDeliveryThreshold
      ? 0
      : paymentConfig.deliveryFee;
  const totalAmount = subtotal + deliveryFee;

  useEffect(() => {
    loadRazorpayScript();
  }, []);

  const updateField = (field: keyof CustomerDetails, value: string) => {
    setForm((prev) => ({...prev, [field]: value}));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = {...prev};
      delete next[field];
      return next;
    });
    if (paymentError) setPaymentError(null);
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof CustomerDetails, string>> = {};
    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const cleanPhone = form.phone.replace(/\s+/g, '').replace(/^\+91/, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (form.address.trim().length < 6) {
      nextErrors.address = 'Please enter your complete delivery address.';
    }
    if (form.city.trim().length < 2) {
      nextErrors.city = 'Please enter your city.';
    }
    if (!form.state.trim()) {
      nextErrors.state = 'Please select your state.';
    }
    if (!/^\d{6}$/.test(form.pinCode.trim())) {
      nextErrors.pinCode = 'Enter a valid 6-digit PIN code.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError(null);

    if (items.length === 0) {
      setPaymentError('Your cart is empty.');
      return;
    }

    if (hasStockIssue) {
      setPaymentError(
        'One or more posters in your cart exceed available stock. Please update your cart first.',
      );
      return;
    }

    if (!validate()) {
      setPaymentError('Please complete all required delivery details correctly before paying.');
      return;
    }

    setSubmitting(true);
    try {
      const scriptReady = await loadRazorpayScript();
      const RazorpayCtor = (
        window as unknown as {
          Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
        }
      ).Razorpay;

      if (!scriptReady || !RazorpayCtor) {
        setPaymentError(
          'Unable to load Razorpay Checkout. Please check your internet connection and try again.',
        );
        setSubmitting(false);
        return;
      }

      const headers: Record<string, string> = {'Content-Type': 'application/json'};
      if (userToken) {
        headers.Authorization = `Bearer ${userToken}`;
      }

      const createRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            size: item.size,
            quantity: item.quantity,
          })),
          customer: form,
        }),
      });

      const orderData = (await createRes.json()) as {
        orderId?: string;
        razorpayOrderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        error?: string;
      };

      if (!createRes.ok || !orderData.razorpayOrderId || !orderData.keyId || !orderData.orderId) {
        setPaymentError(orderData.error || 'Could not initiate payment order.');
        setSubmitting(false);
        return;
      }

      const orderId = orderData.orderId;
      const rzp = new RazorpayCtor({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'POSTER HUB',
        description: `Order ${orderId}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: form.fullName.trim(),
          email: form.email.trim(),
          contact: form.phone.replace(/\s+/g, '').replace(/^\+91/, ''),
        },
        notes: {
          orderId,
          city: form.city.trim(),
        },
        theme: {
          color: '#111111',
        },
        modal: {
          ondismiss: async () => {
            await fetch('/api/payments/fail', {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({
                orderId,
                reason: 'Checkout closed before payment completion.',
              }),
            }).catch(() => {});
            setPaymentError('Payment was cancelled before completion. Your order has not been placed.');
            setSubmitting(false);
          },
        },
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({
                orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = (await verifyRes.json()) as {
              verified?: boolean;
              error?: string;
            };

            if (!verifyRes.ok || !verifyData.verified) {
              setPaymentError(
                verifyData.error ||
                  'Payment verification failed on the server. Please contact support if money was debited.',
              );
              setSubmitting(false);
              return;
            }

            setSubmitting(false);
            onPaymentVerified(orderId);
          } catch {
            setPaymentError('Network error while verifying payment signature. Please contact support.');
            setSubmitting(false);
          }
        },
      });

      rzp.on('payment.failed', async (response: RazorpayFailureResponse) => {
        const desc =
          response?.error?.description ||
          response?.error?.reason ||
          'Payment failed at Razorpay gateway.';
        await fetch('/api/payments/fail', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({orderId, reason: desc}),
        }).catch(() => {});
        setPaymentError(`Payment failed: ${desc}`);
        setSubmitting(false);
      });

      rzp.open();
    } catch {
      setPaymentError('Unexpected error starting payment. Please try again.');
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-neutral-950">No items to checkout</h1>
        <p className="text-sm text-neutral-500 mt-2">
          Add posters to your cart before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={onBackToCart}
          className="mt-6 px-6 py-3 bg-neutral-950 text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 cursor-pointer"
        >
          Return to Cart
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-12">
      <button
        type="button"
        onClick={onBackToCart}
        className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 mb-5 py-1 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Cart</span>
      </button>

      <div className="pb-5 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
          Checkout
        </h1>
        <div className="inline-flex items-center gap-2 text-xs font-medium text-neutral-600">
          <Lock className="w-3.5 h-3.5 text-neutral-800" />
          <span>
            Secured by Razorpay ({paymentConfig.mode === 'live' ? 'Live' : 'Test Mode'})
          </span>
        </div>
      </div>

      {!userToken && (
        <div className="mt-5 p-3.5 rounded-lg border border-neutral-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
          <span className="text-neutral-700">
            Sign in to save this order to your My Account history and auto-fill saved addresses.
          </span>
          <button
            type="button"
            onClick={onOpenAccountLogin}
            className="text-neutral-950 font-semibold underline underline-offset-4 text-left sm:text-right cursor-pointer whitespace-nowrap"
          >
            Sign In / Create Account
          </button>
        </div>
      )}

      {!paymentConfig.configured && (
        <div className="mt-5 p-4 rounded-lg border border-amber-300 bg-amber-50 text-amber-950 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Razorpay API Keys Required</p>
            <p className="mt-1 text-amber-900">
              Add <code className="font-mono text-xs bg-amber-100 px-1 py-0.5 rounded">RAZORPAY_KEY_ID</code> and{' '}
              <code className="font-mono text-xs bg-amber-100 px-1 py-0.5 rounded">RAZORPAY_KEY_SECRET</code> in
              Settings &rarr; Secrets (use Razorpay Test Mode keys <code className="font-mono text-xs">rzp_test_...</code>{' '}
              initially and swap to Live keys later).
            </p>
          </div>
        </div>
      )}

      {hasStockIssue && (
        <div
          role="alert"
          className="mt-5 p-4 rounded-lg border border-red-300 bg-red-50 text-red-900 text-sm flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <span>
            One or more items in your cart exceed current stock availability. Please return to your cart to adjust quantities.
          </span>
        </div>
      )}

      {paymentError && (
        <div
          role="alert"
          className="mt-5 p-4 rounded-lg border border-red-300 bg-red-50 text-red-900 text-sm flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <span>{paymentError}</span>
        </div>
      )}

      <form onSubmit={handlePayNow} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 mt-6 sm:mt-8 items-start">
        <section className="lg:col-span-7 bg-white border border-neutral-200 rounded-lg p-5 sm:p-8 space-y-5">
          <h2 className="font-display text-lg font-bold text-neutral-950 pb-3 border-b border-neutral-200">
            Delivery Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="fullName" className="block text-sm font-medium text-neutral-800 mb-1.5">
                Full Name *
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="Aarav Sharma"
                className={`w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border bg-white text-neutral-950 focus:outline-none ${
                  errors.fullName
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-neutral-300 focus:border-neutral-950'
                }`}
              />
              {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-800 mb-1.5">
                Email Address *
              </label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="aarav@example.com"
                className={`w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border bg-white text-neutral-950 focus:outline-none ${
                  errors.email
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-neutral-300 focus:border-neutral-950'
                }`}
              />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-neutral-800 mb-1.5">
                Phone Number (India) *
              </label>
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                required
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="9876543210"
                className={`w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border bg-white text-neutral-950 focus:outline-none ${
                  errors.phone
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-neutral-300 focus:border-neutral-950'
                }`}
              />
              {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="block text-sm font-medium text-neutral-800 mb-1.5">
                Full Delivery Address *
              </label>
              <textarea
                id="address"
                rows={3}
                required
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Flat 402, Lotus Residency, MG Road, Indiranagar"
                className={`w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border bg-white text-neutral-950 focus:outline-none ${
                  errors.address
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-neutral-300 focus:border-neutral-950'
                }`}
              />
              {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
            </div>

            <div>
              <label htmlFor="city" className="block text-sm font-medium text-neutral-800 mb-1.5">
                City *
              </label>
              <input
                id="city"
                type="text"
                required
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="Bengaluru"
                className={`w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border bg-white text-neutral-950 focus:outline-none ${
                  errors.city
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-neutral-300 focus:border-neutral-950'
                }`}
              />
              {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
            </div>

            <div>
              <label htmlFor="state" className="block text-sm font-medium text-neutral-800 mb-1.5">
                State *
              </label>
              <select
                id="state"
                required
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                className={`w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border bg-white text-neutral-950 focus:outline-none ${
                  errors.state
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-neutral-300 focus:border-neutral-950'
                }`}
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              {errors.state && <p className="text-xs text-red-600 mt-1">{errors.state}</p>}
            </div>

            <div>
              <label htmlFor="pinCode" className="block text-sm font-medium text-neutral-800 mb-1.5">
                PIN Code *
              </label>
              <input
                id="pinCode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={form.pinCode}
                onChange={(e) => updateField('pinCode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="560038"
                className={`w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border bg-white text-neutral-950 font-mono focus:outline-none ${
                  errors.pinCode
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-neutral-300 focus:border-neutral-950'
                }`}
              />
              {errors.pinCode && <p className="text-xs text-red-600 mt-1">{errors.pinCode}</p>}
            </div>
          </div>
        </section>

        <aside className="lg:col-span-5 bg-white border border-neutral-200 rounded-lg p-5 sm:p-7 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-bold text-neutral-950 pb-3 border-b border-neutral-200">
            Order Summary
          </h2>

          <div className="divide-y divide-neutral-100 max-h-80 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.key} className="py-3 flex items-center gap-3.5">
                <div className="w-14 aspect-[3/4] rounded overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0">
                  <PosterVisual imageUrl={item.imageUrl} alt={item.name} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-950 truncate">{item.name}</p>
                  <p className="text-xs text-neutral-500">
                    {item.size} &middot; Qty {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold text-neutral-950 tabular-nums shrink-0">
                  {formatINR(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-neutral-200 pt-4 space-y-2.5 text-sm">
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
          </div>

          <div className="border-t border-neutral-200 pt-4 flex items-center justify-between">
            <span className="font-display text-base font-bold text-neutral-950">Final Amount</span>
            <span className="font-display text-2xl font-bold text-neutral-950 tabular-nums">
              {formatINR(totalAmount)}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || hasStockIssue}
            className="w-full py-4 px-6 min-h-[52px] bg-neutral-950 text-white text-sm font-bold tracking-wide rounded-lg hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {submitting ? 'Opening Razorpay Checkout...' : `PAY NOW — ${formatINR(totalAmount)}`}
          </button>

          <div className="flex items-start gap-2.5 text-xs text-neutral-500 pt-1">
            <ShieldCheck className="w-4 h-4 text-neutral-700 shrink-0 mt-0.5" />
            <span>
              Supports UPI (GPay, PhonePe, Paytm), Credit &amp; Debit Cards, Net Banking, and Wallets via Razorpay.
            </span>
          </div>
        </aside>
      </form>
    </main>
  );
}
