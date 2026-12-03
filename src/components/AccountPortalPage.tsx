import {useCallback, useEffect, useState} from 'react';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Package,
  Shield,
  User,
} from 'lucide-react';
import {INDIAN_STATES, type OrderRecord, type UserProfile} from '../types';
import {formatINR} from '../utils/format';
import {AdminDashboard} from './AdminPage';
import {PosterVisual} from './PosterVisual';

interface AccountPortalPageProps {
  userToken: string | null;
  userProfile: UserProfile | null;
  adminToken: string | null;
  initialPortal?: 'customer' | 'admin';
  onUserAuth: (token: string | null, profile: UserProfile | null) => void;
  onAdminAuth: (token: string | null) => void;
  onCatalogMutated: () => void;
  onBrowseShop: () => void;
}

export function AccountPortalPage({
  userToken,
  userProfile,
  adminToken,
  initialPortal = 'customer',
  onUserAuth,
  onAdminAuth,
  onCatalogMutated,
  onBrowseShop,
}: AccountPortalPageProps) {
  const [portalMode, setPortalMode] = useState<'customer' | 'admin'>(
    adminToken ? 'admin' : initialPortal,
  );
  const [authAction, setAuthAction] = useState<'login' | 'signup'>('login');

  // Customer login/signup fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [customerError, setCustomerError] = useState<string | null>(null);
  const [customerBusy, setCustomerBusy] = useState(false);

  // Admin simple code login/claim state
  const [adminModeHint, setAdminModeHint] = useState<'first-run' | 'claimed' | 'env' | null>(null);
  const [adminCode, setAdminCode] = useState('');
  const [showAdminCode, setShowAdminCode] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminBusy, setAdminBusy] = useState(false);

  // My Account state
  const [accountTab, setAccountTab] = useState<'orders' | 'profile'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Profile editor
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    if (adminToken) {
      setPortalMode('admin');
    } else if (initialPortal) {
      setPortalMode(initialPortal);
    }
  }, [adminToken, initialPortal]);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: {configured?: boolean; source?: 'env' | 'db' | 'none'} | null) => {
        if (!data) return;
        if (data.source === 'env') setAdminModeHint('env');
        else if (data.configured) setAdminModeHint('claimed');
        else setAdminModeHint('first-run');
      })
      .catch(() => {
        // Never assume configured on network blip; /api/admin/access handles both safely
      });
  }, []);

  const loadAccountData = useCallback(async () => {
    if (!userToken) return;
    setLoadingOrders(true);
    try {
      const [profRes, ordRes] = await Promise.all([
        fetch('/api/account/profile', {
          headers: {Authorization: `Bearer ${userToken}`},
        }),
        fetch('/api/account/orders', {
          headers: {Authorization: `Bearer ${userToken}`},
        }),
      ]);

      if (profRes.status === 401 || ordRes.status === 401) {
        onUserAuth(null, null);
        setLoadingOrders(false);
        return;
      }

      const profData = (await profRes.json()) as {user?: UserProfile};
      const ordData = (await ordRes.json()) as {orders?: OrderRecord[]};

      if (profData.user) {
        onUserAuth(userToken, profData.user);
        setProfileForm({
          fullName: profData.user.fullName || '',
          phone: profData.user.phone || '',
          address: profData.user.address || '',
          city: profData.user.city || '',
          state: profData.user.state || '',
          pinCode: profData.user.pinCode || '',
        });
      }
      setOrders(ordData.orders || []);
    } catch {
      // Ignore transient network errors
    } finally {
      setLoadingOrders(false);
    }
  }, [userToken, onUserAuth]);

  useEffect(() => {
    if (userToken) {
      loadAccountData();
    }
  }, [userToken, loadAccountData]);

  useEffect(() => {
    if (userProfile) {
      setProfileForm({
        fullName: userProfile.fullName || '',
        phone: userProfile.phone || '',
        address: userProfile.address || '',
        city: userProfile.city || '',
        state: userProfile.state || '',
        pinCode: userProfile.pinCode || '',
      });
    }
  }, [userProfile]);

  // If Admin is signed in, show the Admin Dashboard
  if (adminToken) {
    return (
      <AdminDashboard
        token={adminToken}
        onSignOut={() => {
          onAdminAuth(null);
          setPortalMode('customer');
        }}
        onCatalogMutated={onCatalogMutated}
      />
    );
  }

  // If Customer is signed in (and not switching to Admin login)
  if (userToken && portalMode === 'customer') {
    const handleSaveProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      setProfileError(null);
      setProfileMessage(null);
      setProfileSaving(true);
      try {
        const res = await fetch('/api/account/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userToken}`,
          },
          body: JSON.stringify(profileForm),
        });
        const data = (await res.json()) as {user?: UserProfile; error?: string};
        if (!res.ok || !data.user) {
          setProfileError(data.error || 'Could not update profile.');
          setProfileSaving(false);
          return;
        }
        onUserAuth(userToken, data.user);
        setProfileMessage('Profile saved. Your address will auto-fill at checkout.');
      } catch {
        setProfileError('Network error saving profile.');
      } finally {
        setProfileSaving(false);
      }
    };

    return (
      <main className="max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-200">
          <div>
            <p className="text-xs font-medium text-neutral-500">My Account</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
              {userProfile?.fullName || 'Customer Account'}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">{userProfile?.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPortalMode('admin')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium border border-neutral-300 text-neutral-700 rounded-lg hover:border-neutral-950 hover:text-neutral-950 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Store Admin</span>
            </button>
            <button
              type="button"
              onClick={() => onUserAuth(null, null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium border border-neutral-300 text-neutral-700 rounded-lg hover:border-neutral-950 hover:text-neutral-950 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 border-b border-neutral-200">
          <button
            type="button"
            onClick={() => setAccountTab('orders')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              accountTab === 'orders'
                ? 'border-neutral-950 text-neutral-950'
                : 'border-transparent text-neutral-500 hover:text-neutral-950'
            }`}
          >
            Order History ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setAccountTab('profile')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              accountTab === 'profile'
                ? 'border-neutral-950 text-neutral-950'
                : 'border-transparent text-neutral-500 hover:text-neutral-950'
            }`}
          >
            Saved Profile
          </button>
        </div>

        {accountTab === 'orders' ? (
          loadingOrders ? (
            <p className="text-sm text-neutral-500 py-8">Loading your orders...</p>
          ) : orders.length === 0 ? (
            <div className="py-16 text-center bg-white border border-neutral-200 rounded-lg px-4">
              <Package className="w-9 h-9 text-neutral-400 mx-auto mb-3" strokeWidth={1.5} />
              <p className="font-display text-lg font-semibold text-neutral-950">No orders yet</p>
              <p className="text-sm text-neutral-500 mt-1">
                Orders placed while signed in will appear here with live status tracking.
              </p>
              <button
                type="button"
                onClick={onBrowseShop}
                className="mt-5 px-5 py-2.5 bg-neutral-950 text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 cursor-pointer"
              >
                Browse Posters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <article
                  key={ord.id}
                  className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-neutral-100">
                    <div>
                      <p className="font-mono text-xs sm:text-sm font-semibold text-neutral-950">
                        Order {ord.id}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Placed on {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-base sm:text-lg font-bold tabular-nums text-neutral-950">
                        {formatINR(ord.totalAmount)}
                      </p>
                      <p
                        className={`text-xs font-semibold mt-0.5 ${
                          ord.paymentStatus === 'paid'
                            ? 'text-emerald-800'
                            : ord.paymentStatus === 'failed'
                              ? 'text-red-700'
                              : 'text-amber-700'
                        }`}
                      >
                        {ord.paymentStatus === 'paid'
                          ? `${ord.fulfillmentStatus} · Paid`
                          : ord.paymentStatus === 'failed'
                            ? 'Payment Failed'
                            : 'Payment Pending'}
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-neutral-100">
                    {ord.items.map((it, idx) => (
                      <div key={idx} className="py-2.5 flex items-center gap-3.5">
                        <div className="w-12 aspect-[3/4] rounded overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0">
                          <PosterVisual imageUrl={it.imageUrl} alt={it.name} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-neutral-950 truncate">{it.name}</p>
                          <p className="text-xs text-neutral-500">
                            {it.size} &middot; Qty {it.quantity}
                          </p>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-neutral-900 shrink-0">
                          {formatINR(it.lineTotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="text-xs text-neutral-500 pt-2 border-t border-neutral-100">
                    Ship to: {ord.address}, {ord.city}, {ord.state} - {ord.pinCode}
                  </div>
                </article>
              ))}
            </div>
          )
        ) : (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-neutral-200 rounded-lg p-5 sm:p-7 max-w-2xl space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-neutral-950 pb-2 border-b border-neutral-200">
              Saved Delivery Profile
            </h2>

            {profileError && (
              <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-800">
                {profileError}
              </div>
            )}
            {profileMessage && (
              <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{profileMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm((p) => ({...p, fullName: e.target.value}))}
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={userProfile?.email || ''}
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-neutral-200 bg-neutral-50 text-neutral-500 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Phone Number (India)
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({...p, phone: e.target.value}))}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Delivery Address
                </label>
                <textarea
                  rows={2}
                  value={profileForm.address}
                  onChange={(e) => setProfileForm((p) => ({...p, address: e.target.value}))}
                  placeholder="Flat 402, Lotus Residency, MG Road"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">City</label>
                <input
                  type="text"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm((p) => ({...p, city: e.target.value}))}
                  placeholder="Bengaluru"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">State</label>
                <select
                  value={profileForm.state}
                  onChange={(e) => setProfileForm((p) => ({...p, state: e.target.value}))}
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-neutral-950"
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  PIN Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={profileForm.pinCode}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      pinCode: e.target.value.replace(/\D/g, '').slice(0, 6),
                    }))
                  }
                  placeholder="560038"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg font-mono focus:outline-none focus:border-neutral-950"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={profileSaving}
                className="px-6 py-3 bg-neutral-950 text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 disabled:opacity-60 cursor-pointer"
              >
                {profileSaving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        )}
      </main>
    );
  }

  // Handlers for Customer Login/Signup and Simple Admin Access
  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomerError(null);
    setCustomerBusy(true);
    try {
      const endpoint = authAction === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload =
        authAction === 'signup'
          ? {fullName: fullName.trim(), email: email.trim(), password}
          : {email: email.trim(), password};
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: UserProfile;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        setCustomerError(data.error || 'Authentication failed.');
        setCustomerBusy(false);
        return;
      }
      setPassword('');
      onUserAuth(data.token, data.user);
    } catch {
      setCustomerError('Network error. Please try again.');
    } finally {
      setCustomerBusy(false);
    }
  };

  const handleAdminAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);

    const trimmedCode = adminCode.trim();
    if (trimmedCode.length < 4) {
      setAdminError('Enter an access code of at least 4 characters.');
      return;
    }

    setAdminBusy(true);
    try {
      const res = await fetch('/api/admin/access', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({code: trimmedCode}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAdminError(data.error || 'Incorrect admin access code.');
        setAdminBusy(false);
        return;
      }
      setAdminCode('');
      setAdminModeHint((prev) => (prev === 'first-run' ? 'claimed' : prev));
      onAdminAuth(data.token);
    } catch {
      setAdminError('Network error connecting to store server. Please tap again.');
    } finally {
      setAdminBusy(false);
    }
  };

  return (
    <main className="max-w-md mx-auto px-3.5 sm:px-6 py-8 sm:py-16">
      <div className="bg-white border border-neutral-200 rounded-lg p-5 sm:p-8 space-y-6">
        {/* Segmented Switcher right in the Login Space: Customer vs Store Admin */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 rounded-lg">
          <button
            type="button"
            onClick={() => setPortalMode('customer')}
            className={`py-2.5 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 min-h-[42px] ${
              portalMode === 'customer'
                ? 'bg-white text-neutral-950 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-950'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Customer</span>
          </button>
          <button
            type="button"
            onClick={() => setPortalMode('admin')}
            className={`py-2.5 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 min-h-[42px] ${
              portalMode === 'admin'
                ? 'bg-white text-neutral-950 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-950'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Store Admin</span>
          </button>
        </div>

        {portalMode === 'customer' ? (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-xl font-bold text-neutral-950">
                {authAction === 'login' ? 'Sign In to My Account' : 'Create an Account'}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1">
                {authAction === 'login'
                  ? 'Track your poster orders and use saved delivery addresses.'
                  : 'Save your delivery address and view order status anytime.'}
              </p>
            </div>

            {customerError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{customerError}</span>
              </div>
            )}

            <form onSubmit={handleCustomerSubmit} className="space-y-4">
              {authAction === 'signup' && (
                <div>
                  <label htmlFor="custName" className="block text-sm font-medium text-neutral-800 mb-1">
                    Full Name
                  </label>
                  <input
                    id="custName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950"
                  />
                </div>
              )}

              <div>
                <label htmlFor="custEmail" className="block text-sm font-medium text-neutral-800 mb-1">
                  Email Address
                </label>
                <input
                  id="custEmail"
                  type="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950"
                />
              </div>

              <div>
                <label htmlFor="custPassword" className="block text-sm font-medium text-neutral-800 mb-1">
                  Password
                </label>
                <input
                  id="custPassword"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={authAction === 'signup' ? 'Minimum 8 characters' : 'Enter your password'}
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950"
                />
              </div>

              <button
                type="submit"
                disabled={customerBusy}
                className="w-full py-3 min-h-[46px] bg-neutral-950 text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 disabled:opacity-60 cursor-pointer"
              >
                {customerBusy
                  ? 'Please wait...'
                  : authAction === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
              </button>
            </form>

            <div className="pt-2 border-t border-neutral-100 text-center text-xs sm:text-sm text-neutral-600">
              {authAction === 'login' ? (
                <>
                  New to POSTER HUB?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthAction('signup');
                      setCustomerError(null);
                    }}
                    className="font-semibold text-neutral-950 underline underline-offset-4 cursor-pointer"
                  >
                    Create Account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthAction('login');
                      setCustomerError(null);
                    }}
                    className="font-semibold text-neutral-950 underline underline-offset-4 cursor-pointer"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-neutral-950">
                <Lock className="w-4 h-4" strokeWidth={1.75} />
                <h1 className="font-display text-xl font-bold">Store Admin Access</h1>
              </div>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1">
                {adminModeHint === 'first-run'
                  ? 'Choose any simple code (4+ characters) to set your store admin code and open the dashboard.'
                  : 'Enter your simple store admin code to manage inventory, posters, and orders.'}
              </p>
            </div>

            {adminError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{adminError}</span>
              </div>
            )}

            <form onSubmit={handleAdminAccess} noValidate className="space-y-4">
              <div>
                <label htmlFor="adminAccessCode" className="block text-sm font-medium text-neutral-800 mb-1">
                  Admin Code
                </label>
                <div className="relative">
                  <input
                    id="adminAccessCode"
                    type={showAdminCode ? 'text' : 'password'}
                    autoCapitalize="none"
                    autoCorrect="off"
                    autoComplete="off"
                    spellCheck={false}
                    required
                    value={adminCode}
                    onChange={(e) => {
                      setAdminCode(e.target.value);
                      if (adminError) setAdminError(null);
                    }}
                    placeholder="Enter 4+ character code"
                    className="w-full pl-3.5 pr-11 py-3 text-base sm:text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminCode((v) => !v)}
                    aria-label={showAdminCode ? 'Hide code' : 'Show code'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-neutral-500 hover:text-neutral-900 cursor-pointer"
                  >
                    {showAdminCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={adminBusy}
                className="w-full py-3.5 min-h-[48px] bg-neutral-950 text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 disabled:opacity-60 cursor-pointer"
              >
                {adminBusy
                  ? 'Signing In...'
                  : adminModeHint === 'first-run'
                    ? 'Set Code & Open Admin'
                    : 'Open Admin Dashboard'}
              </button>
            </form>

            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Tip: You can set a fixed <code className="font-mono bg-neutral-100 px-1 rounded">ADMIN_ACCESS_CODE</code> in Settings &rarr; Secrets to use the exact same code across every phone and browser.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
