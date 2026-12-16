import React, { Suspense, lazy, useState, useEffect, useMemo } from 'react';
import { PRODUCTS } from './data/machineryData';
import { Product, FilterState, CartItem, Category, CheckoutPlanPreset } from './types/machinery';
import { useCatalogOverrides } from './context/CatalogOverridesContext';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { CatalogSection } from './components/CatalogSection';
import { WorkshopBundlesSection } from './components/WorkshopBundlesSection';
import { ShowroomProofSection } from './components/ShowroomProofSection';
import {
  ConfirmedOrderSnapshot,
  loadConfirmedOrderSnapshot,
  saveConfirmedOrderSnapshot,
} from './utils/orderSnapshot';
import type { QuoteDocumentType } from './utils/quotationPdf';
import type { LegalTab } from './components/LegalComplianceModal';
import { BuyerFaqSection } from './components/BuyerFaqSection';
import { Footer } from './components/Footer';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { initTactileButtonPing } from './utils/tactileClick';
import { syncRuntimeSeoAndSchema } from './utils/seoManager';
import {
  LayoutGrid,
  GitCompare,
  ShoppingBag,
  FileText,
  X,
  ArrowRight,
} from 'lucide-react';

const SearchCommandModal = lazy(() =>
  import('./components/SearchCommandModal').then((m) => ({ default: m.SearchCommandModal }))
);
const ProductDetailModal = lazy(() =>
  import('./components/ProductDetailModal').then((m) => ({ default: m.ProductDetailModal }))
);
const SpecComparisonModal = lazy(() =>
  import('./components/SpecComparisonModal').then((m) => ({ default: m.SpecComparisonModal }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const CheckoutModal = lazy(() =>
  import('./components/CheckoutModal').then((m) => ({ default: m.CheckoutModal }))
);
const CheckoutPage = lazy(() =>
  import('./components/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const ThankYouPage = lazy(() =>
  import('./components/ThankYouPage').then((m) => ({ default: m.ThankYouPage }))
);
const ReturnPolicyPage = lazy(() =>
  import('./components/ReturnPolicyPage').then((m) => ({ default: m.ReturnPolicyPage }))
);
const GeminiAdvisorModal = lazy(() =>
  import('./components/GeminiAdvisorModal').then((m) => ({ default: m.GeminiAdvisorModal }))
);
const ProformaInvoiceModal = lazy(() =>
  import('./components/ProformaInvoiceModal').then((m) => ({ default: m.ProformaInvoiceModal }))
);
const SpecSheetModal = lazy(() =>
  import('./components/SpecSheetModal').then((m) => ({ default: m.SpecSheetModal }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const LegalComplianceModal = lazy(() =>
  import('./components/LegalComplianceModal').then((m) => ({ default: m.LegalComplianceModal }))
);

function resolveViewFromPath(
  pathname: string
): 'catalog' | 'checkout' | 'thank-you' | 'return-policy' {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/thank-you' || clean === '/order-confirmed') return 'thank-you';
  if (clean === '/return-policy' || clean === '/returns' || clean === '/refund-policy') {
    return 'return-policy';
  }
  if (clean === '/checkout') return 'checkout';
  return 'catalog';
}

const INITIAL_FILTER_STATE: FilterState = {
  searchQuery: '',
  category: 'all',
  subCategory: 'all',
  powerSource: 'all',
  minPrice: 0,
  maxPrice: 4000000,
  inStockOnly: false,
  freeFreightOnly: false,
  lipaPolePoleOnly: false,
  dealsOnly: false,
  minHorsepower: 0,
  sortBy: 'featured',
};

export default function App() {
  const [filterState, setFilterState] = useState<FilterState>(INITIAL_FILTER_STATE);
  const [currentView, setCurrentView] = useState<
    'catalog' | 'checkout' | 'thank-you' | 'return-policy'
  >(() =>
    typeof window !== 'undefined' ? resolveViewFromPath(window.location.pathname) : 'catalog'
  );
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrderSnapshot | null>(() =>
    typeof window !== 'undefined' ? loadConfirmedOrderSnapshot() : null
  );
  const [urlOrderRef, setUrlOrderRef] = useState<string | null>(() =>
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('order')
      : null
  );

  // Cart state persisted in localStorage, defaulting to empty
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('haosail_cart');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Safe fallback
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('haosail_cart', JSON.stringify(cartItems));
    } catch {
      // Safe fallback
    }
  }, [cartItems]);

  // Spec comparison list starts blank so users can select machines afresh
  const [compareList, setCompareList] = useState<Product[]>([]);

  // Modal states
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);
  const [isProformaOpen, setIsProformaOpen] = useState(false);
  const [proformaProduct, setProformaProduct] = useState<Product | null>(null);
  const [proformaInitialItems, setProformaInitialItems] = useState<
    { product: Product; quantity: number }[] | null
  >(null);
  const [proformaInitialDocType, setProformaInitialDocType] =
    useState<QuoteDocumentType>('quotation');
  const [specSheetState, setSpecSheetState] = useState<{
    product: Product;
    voltage?: string;
    countyId?: string;
  } | null>(null);
  const { applyOverridesToProducts, applyOverrideToProduct } = useCatalogOverrides();
  const liveProducts = useMemo(
    () => applyOverridesToProducts(PRODUCTS),
    [applyOverridesToProducts]
  );

  const [checkoutPreset, setCheckoutPreset] = useState<CheckoutPlanPreset | null>(null);
  const [appliedVoucherCode, setAppliedVoucherCode] = useState<string>('');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<LegalTab | null>(null);

  const syncedCartItems = useMemo(
    () =>
      cartItems.map((item) => ({
        ...item,
        product: applyOverrideToProduct(item.product),
      })),
    [cartItems, applyOverrideToProduct]
  );

  const liveSelectedProduct = useMemo(
    () => (selectedProduct ? applyOverrideToProduct(selectedProduct) : null),
    [selectedProduct, applyOverrideToProduct]
  );

  const liveProformaProduct = useMemo(
    () => (proformaProduct ? applyOverrideToProduct(proformaProduct) : null),
    [proformaProduct, applyOverrideToProduct]
  );

  const handleOpenProforma = (product?: Product) => {
    setProformaInitialItems(null);
    setProformaInitialDocType('quotation');
    setProformaProduct(product || null);
    setIsProformaOpen(true);
  };

  const handleOpenBundleFinancePack = (items: { product: Product; quantity: number }[]) => {
    setProformaProduct(null);
    setProformaInitialItems(items);
    setProformaInitialDocType('finance-pack');
    setIsProformaOpen(true);
  };

  const handleLoadBundleToCheckout = (items: { product: Product; quantity: number }[]) => {
    if (items.length === 0) return;
    setCartItems(items.map((i) => ({ product: i.product, quantity: i.quantity })));
    setSelectedProduct(null);
    setIsCartOpen(false);
    setCurrentView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Deep link support (?machine=<id> and ?q=<search>) for shareable URLs & search engines
  const [didCheckUrlMachine, setDidCheckUrlMachine] = useState(false);
  useEffect(() => {
    if (didCheckUrlMachine || liveProducts.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const machineId = params.get('machine');
    const urlSearchQuery = params.get('q');
    if (urlSearchQuery && urlSearchQuery.trim()) {
      setFilterState((prev) => ({ ...prev, searchQuery: urlSearchQuery.trim() }));
    }
    if (machineId) {
      const matched = liveProducts.find(
        (p) => p.id === machineId || p.sku.toLowerCase() === machineId.toLowerCase()
      );
      if (matched) {
        setSelectedProduct(matched);
      }
    }
    setDidCheckUrlMachine(true);
  }, [didCheckUrlMachine, liveProducts]);

  useEffect(() => {
    if (!didCheckUrlMachine || currentView !== 'catalog') return;
    const url = new URL(window.location.href);
    if (selectedProduct) {
      url.searchParams.set('machine', selectedProduct.id);
    } else {
      url.searchParams.delete('machine');
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, [selectedProduct, didCheckUrlMachine, currentView]);

  useEffect(() => {
    const handlePopState = () => {
      const nextView = resolveViewFromPath(window.location.pathname);
      setCurrentView(nextView);
      setUrlOrderRef(new URLSearchParams(window.location.search).get('order'));
      if (nextView === 'thank-you') {
        setConfirmedOrder(loadConfirmedOrderSnapshot());
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Dynamic SEO meta tags & Schema.org JSON-LD synchronization
  useEffect(() => {
    syncRuntimeSeoAndSchema({
      selectedProduct: liveSelectedProduct,
      activeCategory: filterState.category,
      currentView,
      liveProducts,
    });
  }, [liveSelectedProduct, filterState.category, currentView, liveProducts]);

  const isPrintDocumentOpen = isProformaOpen || Boolean(specSheetState);

  const isAnyOverlayOpen =
    Boolean(selectedProduct) ||
    isSearchOpen ||
    isCartOpen ||
    isCheckoutOpen ||
    isComparisonOpen ||
    isAdvisorOpen ||
    isProformaOpen ||
    Boolean(specSheetState) ||
    isAuthOpen ||
    Boolean(legalModalTab);

  // Strict background scroll lock when product view, modals, drawers, or full-page portal are open
  useEffect(() => {
    if (!isAnyOverlayOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [isAnyOverlayOpen]);

  // Tactile perimeter ping on all clickable storefront buttons
  useEffect(() => {
    return initTactileButtonPing();
  }, []);

  // Global keyboard shortcuts (Cmd+K or /)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === '/' && !isSearchOpen && (document.activeElement?.tagName !== 'INPUT')) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen]);

  // Filter handlers
  const handleFilterChange = (update: Partial<FilterState>) => {
    setFilterState((prev) => ({ ...prev, ...update }));
  };

  const handleResetFilters = () => {
    setFilterState(INITIAL_FILTER_STATE);
  };

  const navigateToCatalogUrl = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
  };

  const navigateToThankYou = (snapshot: ConfirmedOrderSnapshot) => {
    saveConfirmedOrderSnapshot(snapshot);
    setConfirmedOrder(snapshot);
    setUrlOrderRef(snapshot.orderReference);
    setCartItems([]);
    setCheckoutPreset(null);
    setSelectedProduct(null);
    setIsCartOpen(false);
    setIsCheckoutOpen(false);
    setCurrentView('thank-you');
    window.history.pushState(
      {},
      '',
      `/thank-you?order=${encodeURIComponent(snapshot.orderReference)}`
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToReturnPolicy = () => {
    setSelectedProduct(null);
    setIsCartOpen(false);
    setIsSearchOpen(false);
    setIsComparisonOpen(false);
    setIsAdvisorOpen(false);
    setIsProformaOpen(false);
    setSpecSheetState(null);
    setIsAuthOpen(false);
    setLegalModalTab(null);
    setCurrentView('return-policy');
    if (window.location.pathname !== '/return-policy') {
      window.history.pushState({}, '', '/return-policy');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnHome = () => {
    navigateToCatalogUrl();
    setCurrentView('catalog');
    setFilterState(INITIAL_FILTER_STATE);
    setSelectedProduct(null);
    setIsCartOpen(false);
    setIsSearchOpen(false);
    setIsComparisonOpen(false);
    setIsAdvisorOpen(false);
    setIsProformaOpen(false);
    setSpecSheetState(null);
    setIsAuthOpen(false);
    setLegalModalTab(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryNav = (cat: string) => {
    navigateToCatalogUrl();
    setCurrentView('catalog');
    setFilterState((prev) => ({ ...prev, category: cat as Category, subCategory: 'all' }));
    setTimeout(() => {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleSearchSubmitFromHero = (query: string) => {
    setFilterState((prev) => ({ ...prev, searchQuery: query }));
    const catalogElem = document.getElementById('catalog');
    if (catalogElem) {
      catalogElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Cart operations
  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  // Direct Express Checkout: bypasses cart and navigates straight to checkout
  const handleBuyNow = (
    product: Product, 
    quantity = 1, 
    options?: {
      selectedVoltage?: string;
      selectedDeliveryTier?: string;
      clearExistingCart?: boolean;
      financingPreset?: CheckoutPlanPreset;
    }
  ) => {
    setCartItems((prev) => {
      const newItem: CartItem = {
        product,
        quantity,
        selectedVoltage: options?.selectedVoltage,
        selectedDeliveryTier: options?.selectedDeliveryTier,
      };

      if (options?.clearExistingCart) {
        return [newItem];
      }

      const existingIndex = prev.findIndex((item) => item.product.id === product.id);
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? {
                ...item,
                quantity: item.quantity + quantity,
                selectedVoltage: options?.selectedVoltage || item.selectedVoltage,
                selectedDeliveryTier: options?.selectedDeliveryTier || item.selectedDeliveryTier,
              }
            : item
        );
      }
      return [...prev, newItem];
    });

    if (options?.financingPreset) {
      setCheckoutPreset(options.financingPreset);
    }

    // Close any open modals and immediately switch view to checkout
    setSelectedProduct(null);
    setIsCartOpen(false);
    setCurrentView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleOrderCompleted = () => {
    setCartItems([]);
  };

  // Compare operations
  const handleToggleCompare = (product: Product) => {
    setCompareList((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), product];
      }
      return [...prev, product];
    });
  };

  const handleRemoveFromCompare = (productId: string) => {
    setCompareList((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleClearCompare = () => {
    setCompareList([]);
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#F6F6F4] text-[#111315] dark:bg-[#0D0F12] dark:text-[#F3F4F6] transition-colors duration-200">
      {/* Top Navigation Bar */}
      <div className={isPrintDocumentOpen ? 'print:hidden' : undefined}>
        <Header
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenComparison={() => setIsComparisonOpen(true)}
          onOpenAdvisor={() => setIsAdvisorOpen(true)}
          onOpenProforma={() => handleOpenProforma()}
          cartCount={totalCartCount}
          compareList={compareList}
          onNavigateCategory={handleCategoryNav}
          onReturnHome={handleReturnHome}
          onGoToCheckout={() => setCurrentView('checkout')}
          currentView={currentView}
          activeCategory={filterState.category}
        />
      </div>

      {/* Main Content: Catalog vs Checkout vs Thank You vs Return Policy */}
      <main className={`flex-1 pb-14 md:pb-0 ${isPrintDocumentOpen ? 'print:hidden' : ''}`}>
        {currentView === 'return-policy' ? (
          <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-xs font-mono text-[#5A606B]">Loading policy…</div>}>
            <ReturnPolicyPage
              onReturnToCatalog={handleReturnHome}
              onOpenWarrantyModal={() => setLegalModalTab('warranty')}
            />
          </Suspense>
        ) : currentView === 'thank-you' ? (
          <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-xs font-mono text-[#5A606B]">Loading order confirmation…</div>}>
            <ThankYouPage
              order={confirmedOrder}
              urlOrderRef={urlOrderRef}
              onReturnToCatalog={handleReturnHome}
              onOpenProforma={() => handleOpenProforma()}
            />
          </Suspense>
        ) : currentView === 'checkout' ? (
          <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-xs font-mono text-[#5A606B]">Loading checkout…</div>}>
            <CheckoutPage
              cartItems={syncedCartItems}
              initialPreset={checkoutPreset}
              initialVoucherCode={appliedVoucherCode}
              onVoucherChange={(code) => setAppliedVoucherCode(code)}
              onBackToCatalog={handleReturnHome}
              onOpenAuth={() => setIsAuthOpen(true)}
              onOpenLegal={(tab) => setLegalModalTab(tab)}
              onUpdateQuantity={handleUpdateCartQuantity}
              onRemoveItem={handleRemoveFromCart}
              onAddToCart={handleAddToCart}
              onClearCart={() => {
                setCartItems([]);
                setCheckoutPreset(null);
              }}
              onOrderPlaced={navigateToThankYou}
            />
          </Suspense>
        ) : (
          <>
            {/* Editorial Cinema Hero Banner */}
            <HeroBanner
              products={liveProducts}
              onSearchSubmit={handleSearchSubmitFromHero}
              onExploreCatalog={() => {
                setFilterState(INITIAL_FILTER_STATE);
                setTimeout(() => {
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }, 40);
              }}
              onSelectCategory={(cat) => handleCategoryNav(cat)}
              onOpenAdvisor={() => setIsAdvisorOpen(true)}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onOpenProforma={() => handleOpenProforma()}
            />

            {/* Catalog Section with Fast Parametric Filters & Product Grid */}
            <CatalogSection
              products={liveProducts}
              filterState={filterState}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
              onOpenDetails={(p) => setSelectedProduct(p)}
              onAddToCart={(p) => handleAddToCart(p, 1)}
              onBuyNow={handleBuyNow}
              onToggleCompare={handleToggleCompare}
              compareList={compareList}
              onOpenComparison={() => setIsComparisonOpen(true)}
              onOpenAdvisor={() => setIsAdvisorOpen(true)}
              onRequestProforma={(product) => handleOpenProforma(product)}
            />

            {/* Turnkey Workshop Starter Bundles */}
            <WorkshopBundlesSection
              products={liveProducts}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onLoadBundleToCheckout={handleLoadBundleToCheckout}
              onOpenBundleFinancePack={handleOpenBundleFinancePack}
            />

            {/* Yard Verification, KRA E-TIMS & County Dispatch Proof Strip */}
            <ShowroomProofSection
              onOpenProforma={() => handleOpenProforma()}
              onOpenAdvisor={() => setIsAdvisorOpen(true)}
            />

            {/* Kenyan Buyer FAQ & Semantic AIO Reference Block */}
            <BuyerFaqSection
              onOpenProforma={() => handleOpenProforma()}
              onOpenAdvisor={() => setIsAdvisorOpen(true)}
            />
          </>
        )}
      </main>

      {/* Desktop Floating Spec Comparison Dock */}
      {currentView === 'catalog' && compareList.length > 0 && (
        <div className="hidden md:flex print:hidden fixed bottom-5 right-20 z-40 items-center gap-3 rounded-lg border border-[#E2E4E8] dark:border-[#262A33] bg-white/95 dark:bg-[#15181E]/95 backdrop-blur-md px-3.5 py-2.5 shadow-xl">
          <div className="flex items-center gap-2 text-xs">
            <GitCompare className="h-3.5 w-3.5 text-[#004B97] dark:text-sky-400 shrink-0" />
            <span className="font-mono font-semibold text-[#111315] dark:text-white tabular-nums">
              {compareList.length} / 4
            </span>
            <span className="text-[#5A606B] dark:text-slate-400">
              {compareList.length === 1 ? 'machine queued' : 'machines queued'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsComparisonOpen(true)}
            className="btn-press btn-nudge inline-flex items-center gap-1.5 rounded-md bg-[#004B97] hover:bg-[#003B78] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
          >
            <span>Compare Specs</span>
            <ArrowRight className="h-3 w-3 btn-arrow" />
          </button>

          <button
            type="button"
            onClick={handleClearCompare}
            aria-label="Clear comparison queue"
            title="Clear comparison queue"
            className="rounded p-1 text-[#5A606B] dark:text-slate-400 hover:bg-[#F6F6F4] dark:hover:bg-[#262A33] hover:text-[#111315] dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Lazy-Loaded Storefront Modals, Drawers & Portals */}
      <Suspense fallback={null}>
        {isSearchOpen && (
          <SearchCommandModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            products={liveProducts}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onApplyCategoryFilter={handleCategoryNav}
          />
        )}

        {liveSelectedProduct && (
          <div className={isPrintDocumentOpen ? 'print:hidden' : undefined}>
            <ProductDetailModal
              key={liveSelectedProduct?.id || 'empty-modal'}
              product={liveSelectedProduct}
              onClose={() => setSelectedProduct(null)}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
              onToggleCompare={handleToggleCompare}
              isCompared={liveSelectedProduct ? compareList.some((p) => p.id === liveSelectedProduct.id) : false}
              onOpenAdvisor={() => setIsAdvisorOpen(true)}
              onRequestProforma={(product) => handleOpenProforma(product)}
              onOpenSpecSheet={(product, voltage, countyId) =>
                setSpecSheetState({ product, voltage, countyId })
              }
              capacityVariants={
                liveSelectedProduct &&
                (liveSelectedProduct.id === 'hs-pt-29k' ||
                  liveSelectedProduct.id === 'hs-pt-2t-30k')
                  ? liveProducts.filter(
                      (p) => p.id === 'hs-pt-29k' || p.id === 'hs-pt-2t-30k'
                    )
                  : undefined
              }
              onSelectProduct={(variant) => setSelectedProduct(variant)}
            />
          </div>
        )}

        {isComparisonOpen && (
          <SpecComparisonModal
            isOpen={isComparisonOpen}
            onClose={() => setIsComparisonOpen(false)}
            compareList={compareList}
            onRemoveItem={handleRemoveFromCompare}
            onClearAll={handleClearCompare}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onSelectProduct={(p) => setSelectedProduct(p)}
          />
        )}

        {isCartOpen && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={syncedCartItems}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveFromCart}
            onAddToCart={(p, qty = 1) => handleAddToCart(p, qty)}
            onClearCart={() => setCartItems([])}
            onOpenProforma={() => {
              setIsCartOpen(false);
              handleOpenProforma();
            }}
            onProceedToCheckout={() => {
              setIsCartOpen(false);
              setCurrentView('checkout');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {isCheckoutOpen && (
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            cartItems={syncedCartItems}
            onOrderCompleted={handleOrderCompleted}
            onOrderPlaced={navigateToThankYou}
          />
        )}

        {isAdvisorOpen && (
          <GeminiAdvisorModal
            isOpen={isAdvisorOpen}
            onClose={() => setIsAdvisorOpen(false)}
          />
        )}

        {isProformaOpen && (
          <ProformaInvoiceModal
            isOpen={isProformaOpen}
            onClose={() => {
              setIsProformaOpen(false);
              setProformaInitialItems(null);
            }}
            product={liveProformaProduct}
            initialItems={proformaInitialItems}
            initialDocType={proformaInitialDocType}
            cartItems={syncedCartItems}
            products={liveProducts}
            onSyncCartFromQuote={(quotedItems) => {
              setCartItems(quotedItems);
            }}
            onProceedToCheckout={() => {
              setIsProformaOpen(false);
              setProformaInitialItems(null);
              setCurrentView('checkout');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {Boolean(specSheetState) && (
          <SpecSheetModal
            isOpen={Boolean(specSheetState)}
            onClose={() => setSpecSheetState(null)}
            product={specSheetState?.product || null}
            selectedVoltage={specSheetState?.voltage}
            selectedCountyId={specSheetState?.countyId}
            onRequestProforma={(product) => handleOpenProforma(product)}
          />
        )}

        {isAuthOpen && (
          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
          />
        )}

        {Boolean(legalModalTab) && (
          <LegalComplianceModal
            isOpen={Boolean(legalModalTab)}
            initialTab={legalModalTab || 'terms'}
            onClose={() => setLegalModalTab(null)}
          />
        )}
      </Suspense>

      {/* Desktop Floating WhatsApp Sales Desk Concierge */}
      <WhatsAppWidget />

      {/* Mobile Compact Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden print:hidden bg-white/95 dark:bg-[#15181E]/95 backdrop-blur-md border-t border-[#E2E4E8] dark:border-[#262A33] py-1.5 px-3 flex items-center justify-around">
        <button
          type="button"
          onClick={() => {
            if (currentView !== 'catalog') handleReturnHome();
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="flex flex-col items-center gap-0.5 text-[11px] font-medium text-[#5A606B] dark:text-slate-400 hover:text-[#004B97] dark:hover:text-white py-1 px-2 cursor-pointer transition-colors"
        >
          <LayoutGrid className="h-4 w-4" />
          <span>Catalog</span>
        </button>

        <button
          type="button"
          onClick={() => setIsComparisonOpen(true)}
          className="relative flex flex-col items-center gap-0.5 text-[11px] font-medium text-[#5A606B] dark:text-slate-400 hover:text-[#004B97] dark:hover:text-white py-1 px-2 cursor-pointer transition-colors"
        >
          <GitCompare className="h-4 w-4" />
          <span>Compare ({compareList.length})</span>
        </button>

        <button
          type="button"
          onClick={() => handleOpenProforma()}
          className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-[#004B97] dark:text-sky-400 py-1 px-2 cursor-pointer transition-colors"
        >
          <FileText className="h-4 w-4" />
          <span>Quote</span>
        </button>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center gap-0.5 text-[11px] font-medium text-[#5A606B] dark:text-slate-400 hover:text-[#004B97] dark:hover:text-white py-1 px-2 cursor-pointer transition-colors"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Cart ({totalCartCount})</span>
        </button>
      </div>

      {/* Industrial Footer */}
      <div className={isPrintDocumentOpen ? 'print:hidden' : undefined}>
        <Footer
          products={liveProducts}
          onNavigateCategory={handleCategoryNav}
          onOpenAdvisor={() => setIsAdvisorOpen(true)}
          onReturnHome={handleReturnHome}
          onOpenLegal={(tab) => setLegalModalTab(tab)}
          onOpenReturnPolicy={navigateToReturnPolicy}
        />
      </div>
    </div>
  );
}
