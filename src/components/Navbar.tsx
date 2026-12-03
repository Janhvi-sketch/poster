import {ShoppingBag} from 'lucide-react';

export type AppRoute =
  | {page: 'home'}
  | {page: 'shop'; category?: string}
  | {page: 'product'; productId: string}
  | {page: 'cart'}
  | {page: 'checkout'}
  | {page: 'order-success'; orderId: string}
  | {page: 'account'; initialTab?: 'customer' | 'admin'};

interface NavbarProps {
  currentPage: AppRoute['page'];
  cartCount: number;
  isUserSignedIn: boolean;
  isAdminSignedIn: boolean;
  onNavigate: (route: AppRoute) => void;
}

export function Navbar({
  currentPage,
  cartCount,
  isUserSignedIn,
  isAdminSignedIn,
  onNavigate,
}: NavbarProps) {
  const accountLabel = isAdminSignedIn
    ? 'Admin'
    : isUserSignedIn
      ? 'My Account'
      : 'Sign In';

  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-neutral-200/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-8">
        <button
          type="button"
          onClick={() => onNavigate({page: 'home'})}
          className="font-display text-[15px] sm:text-xl font-bold tracking-tight text-neutral-950 whitespace-nowrap shrink-0 cursor-pointer py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900"
        >
          POSTER HUB
        </button>

        <nav className="flex items-center gap-3.5 sm:gap-8 text-xs sm:text-sm font-medium text-neutral-600">
          <button
            type="button"
            onClick={() => onNavigate({page: 'home'})}
            className={`py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 border-b ${
              currentPage === 'home'
                ? 'text-neutral-950 border-neutral-950'
                : 'border-transparent hover:text-neutral-950 hover:border-neutral-300'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate({page: 'shop', category: 'All'})}
            className={`py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 border-b ${
              currentPage === 'shop' || currentPage === 'product'
                ? 'text-neutral-950 border-neutral-950'
                : 'border-transparent hover:text-neutral-950 hover:border-neutral-300'
            }`}
          >
            All Posters
          </button>
          <button
            type="button"
            onClick={() => onNavigate({page: 'account'})}
            className={`py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 border-b ${
              currentPage === 'account'
                ? 'text-neutral-950 border-neutral-950'
                : 'border-transparent hover:text-neutral-950 hover:border-neutral-300'
            }`}
          >
            {accountLabel}
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate({page: 'cart'})}
            aria-label={`Shopping cart with ${cartCount} items`}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-medium bg-neutral-950 text-white hover:bg-neutral-800 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Cart</span>
            <span className="tabular-nums font-mono text-xs bg-white/15 px-1.5 py-0.5 rounded">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
