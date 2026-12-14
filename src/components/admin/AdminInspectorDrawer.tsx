import React, { useEffect, useState } from 'react';
import {
  X,
  RotateCcw,
  Check,
  Phone,
  MapPin,
  Copy,
  Truck,
  CheckCircle2,
  Package,
  Pencil,
} from 'lucide-react';
import { Product } from '../../types/machinery';
import {
  UserAccountData,
  UserOrderRecord,
  UserPrivateData,
} from '../../context/AuthContext';
import { formatKSh } from '../../utils/currency';
import { ImageSourcePicker } from '../ImageSourcePicker';

export type InspectorTarget =
  | { kind: 'product'; product: Product }
  | { kind: 'order'; order: UserOrderRecord }
  | null;

interface AdminInspectorDrawerProps {
  target: InspectorTarget;
  onClose: () => void;
  // Inventory props
  hasOverride?: boolean;
  hasCustomImageOverride?: boolean;
  isCustomProduct?: boolean;
  isSavingInventory?: boolean;
  onSaveProductOverride: (input: {
    productId: string;
    priceKes: number;
    stockCount: number;
    inStock: boolean;
    image?: string | null;
  }) => Promise<{ ok: boolean; error?: string }>;
  onResetOverride: (productId: string) => Promise<void>;
  onRevertPhotoOverride: (product: Product) => Promise<void>;
  onEditFullCustomProduct?: (product: Product) => void;
  // Order props
  buyerRecord?: { account: UserAccountData | null; privateInfo: UserPrivateData | null };
  loadingBuyer?: boolean;
  updatingOrderKey?: string | null;
  onAdvanceOrderStatus: (
    order: UserOrderRecord,
    nextStatus: 'confirmed' | 'dispatched' | 'completed'
  ) => Promise<void>;
  onCopyText: (key: string, text: string) => void;
  copiedItemKey?: string | null;
}

export const AdminInspectorDrawer: React.FC<AdminInspectorDrawerProps> = ({
  target,
  onClose,
  hasOverride = false,
  hasCustomImageOverride = false,
  isCustomProduct = false,
  isSavingInventory = false,
  onSaveProductOverride,
  onResetOverride,
  onRevertPhotoOverride,
  onEditFullCustomProduct,
  buyerRecord,
  loadingBuyer = false,
  updatingOrderKey = null,
  onAdvanceOrderStatus,
  onCopyText,
  copiedItemKey = null,
}) => {
  const [priceKes, setPriceKes] = useState('');
  const [stockCount, setStockCount] = useState('');
  const [inStock, setInStock] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [initialImage, setInitialImage] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [imageBroken, setImageBroken] = useState(false);

  useEffect(() => {
    setLocalError(null);
    setImageBroken(false);
    if (target?.kind === 'product') {
      const p = target.product;
      setPriceKes(String(p.price));
      setStockCount(String(p.stockCount));
      setInStock(p.inStock);
      setImageUrl(p.image);
      setInitialImage(p.image);
    }
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (target.kind !== 'product') return;
    setLocalError(null);
    const parsedPrice = Number(priceKes);
    const parsedStock = Number(stockCount);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 100) {
      setLocalError('Enter a valid price of at least KSh 100.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      setLocalError('Stock units must be 0 or greater.');
      return;
    }
    const trimmedImage = imageUrl.trim();
    const imageChanged = trimmedImage !== initialImage;
    const res = await onSaveProductOverride({
      productId: target.product.id,
      priceKes: parsedPrice,
      stockCount: parsedStock,
      inStock,
      ...(imageChanged ? { image: trimmedImage || null } : {}),
    });
    if (res.ok) {
      onClose();
    } else if (res.error) {
      setLocalError(res.error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-60 flex justify-end bg-black/45 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={
        target.kind === 'product'
          ? `Edit ${target.product.name}`
          : `Order ${target.order.orderId} details`
      }
    >
      <div
        className="relative flex h-full w-full max-w-lg flex-col bg-white dark:bg-[#15181E] border-l border-[#E2E4E8] dark:border-[#262A33] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#E2E4E8] dark:border-[#262A33] px-6 py-4 shrink-0">
          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold text-[#004B97] dark:text-sky-400 truncate">
              {target.kind === 'product' ? target.product.sku : target.order.orderId}
            </p>
            <h2 className="font-display text-lg font-bold text-[#111315] dark:text-white truncate">
              {target.kind === 'product'
                ? target.product.name
                : target.order.companyName || 'Verified Workshop Order'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector drawer"
            className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] p-2 text-[#5A606B] dark:text-slate-300 hover:text-[#111315] dark:hover:text-white hover:border-[#004B97] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        {target.kind === 'product' ? (
          <form onSubmit={handleSaveProduct} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 text-xs">
              {/* Live Storefront Card Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#5A606B] dark:text-slate-400">
                    Storefront Preview
                  </span>
                  <span className="font-mono text-xs text-[#5A606B] dark:text-slate-400">
                    {target.product.categoryLabel}
                  </span>
                </div>
                <div className="flex items-center gap-4 rounded-lg border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#0D0F12] p-3.5">
                  <div className="h-20 w-24 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] overflow-hidden flex items-center justify-center shrink-0">
                    {!imageBroken && imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={target.product.name}
                        referrerPolicy="no-referrer"
                        onError={() => setImageBroken(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package className="h-7 w-7 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-mono text-xs text-[#004B97] dark:text-sky-400">
                      {target.product.sku}
                    </div>
                    <div className="font-semibold text-sm text-[#111315] dark:text-white truncate">
                      {target.product.name}
                    </div>
                    <div className="flex items-baseline gap-2.5 pt-0.5">
                      <span className="font-mono text-base font-bold text-[#111315] dark:text-white tabular-nums">
                        {formatKSh(Number(priceKes) || 0)}
                      </span>
                      <span
                        className={`font-mono text-xs font-medium tabular-nums ${
                          inStock && Number(stockCount) > 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {inStock && Number(stockCount) > 0
                          ? `· ${Number(stockCount)} in yard`
                          : '· Out of stock'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {localError && (
                <div className="rounded-md border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200">
                  {localError}
                </div>
              )}

              {/* Pricing & Yard Stock */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5A606B] dark:text-slate-300 mb-1.5">
                    Selling Price (KES)
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    max={50000000}
                    value={priceKes}
                    onChange={(e) => setPriceKes(e.target.value)}
                    className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2.5 font-mono text-sm font-semibold tabular-nums text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5A606B] dark:text-slate-300 mb-1.5">
                    Yard Stock Units
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={10000}
                    value={stockCount}
                    onChange={(e) => {
                      setStockCount(e.target.value);
                      if (Number(e.target.value) === 0) setInStock(false);
                      else if (Number(e.target.value) > 0) setInStock(true);
                    }}
                    className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2.5 font-mono text-sm font-semibold tabular-nums text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between rounded-md border border-[#E2E4E8] dark:border-[#262A33] px-4 py-3 cursor-pointer hover:bg-[#F6F6F4] dark:hover:bg-[#1C2029]/60">
                <div>
                  <span className="block text-xs font-semibold text-[#111315] dark:text-white">
                    Available for Immediate Order
                  </span>
                  <span className="block text-xs text-[#5A606B] dark:text-slate-400">
                    Uncheck to mark as out of stock on the live catalog
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#004B97] cursor-pointer"
                />
              </label>

              {/* Photo Manager */}
              <div className="space-y-3 border-t border-[#E2E4E8] dark:border-[#262A33] pt-5">
                {hasCustomImageOverride && (
                  <div className="flex items-center justify-between text-xs text-[#5A606B] dark:text-slate-400">
                    <span>Custom photo active for this machine</span>
                    <button
                      type="button"
                      disabled={isSavingInventory}
                      onClick={() => void onRevertPhotoOverride(target.product)}
                      className="font-mono text-xs font-semibold text-[#004B97] dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      Revert to Factory Photo
                    </button>
                  </div>
                )}

                <ImageSourcePicker
                  compact
                  value={imageUrl}
                  onChange={(val) => {
                    setImageBroken(false);
                    setImageUrl(val);
                  }}
                  label="Machine Photo (PC & Google Drive)"
                />
              </div>

              {isCustomProduct && onEditFullCustomProduct && (
                <div className="border-t border-[#E2E4E8] dark:border-[#262A33] pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      const prod = target.product;
                      onClose();
                      onEditFullCustomProduct(prod);
                    }}
                    className="inline-flex items-center gap-2 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#1C2029] hover:border-[#004B97] px-3.5 py-2 text-xs font-semibold text-[#111315] dark:text-white cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit Full Specs &amp; Dimensions</span>
                  </button>
                </div>
              )}
            </div>

            {/* Sticky Drawer Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] px-6 py-4 shrink-0">
              {hasOverride ? (
                <button
                  type="button"
                  disabled={isSavingInventory}
                  onClick={async () => {
                    await onResetOverride(target.product.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] hover:border-rose-500 px-3 py-2 text-xs font-medium text-[#5A606B] hover:text-rose-600 dark:text-slate-300 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Defaults</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] px-4 py-2 text-xs font-medium text-[#5A606B] dark:text-slate-300 hover:text-[#111315] dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                disabled={isSavingInventory}
                className="btn-press inline-flex items-center gap-1.5 rounded-md bg-[#004B97] hover:bg-[#003B78] px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{isSavingInventory ? 'Saving...' : 'Save Live Changes'}</span>
              </button>
            </div>
          </form>
        ) : (
          /* ORDER & BUYER DISPATCH INSPECTOR */
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 text-xs">
              {/* Status & Total Summary */}
              <div className="flex items-center justify-between gap-4 border-b border-[#E2E4E8] dark:border-[#262A33] pb-4">
                <div>
                  <span className="block text-xs text-[#5A606B] dark:text-slate-400">
                    Order Total
                  </span>
                  <span className="font-mono text-2xl font-bold text-[#111315] dark:text-white tabular-nums">
                    {formatKSh(target.order.totalAmountKes)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-xs text-[#5A606B] dark:text-slate-400">
                    Current Stage
                  </span>
                  <span
                    className={`font-mono text-sm font-bold capitalize ${
                      target.order.status === 'completed'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : target.order.status === 'dispatched'
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-[#004B97] dark:text-sky-400'
                    }`}
                  >
                    {target.order.status}
                  </span>
                </div>
              </div>

              {/* Order Line Items */}
              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-[#111315] dark:text-white">
                  Equipment Manifest
                </h3>
                <p className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#0D0F12] p-3.5 text-sm font-medium text-[#111315] dark:text-white leading-relaxed">
                  {target.order.itemsSummary}
                </p>
                <div className="grid grid-cols-2 gap-3 pt-1 font-mono text-xs text-[#5A606B] dark:text-slate-400">
                  <div>
                    <span className="block text-[#5A606B] dark:text-slate-400">Units</span>
                    <span className="font-semibold text-[#111315] dark:text-white tabular-nums">
                      {target.order.itemCount}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#5A606B] dark:text-slate-400">Delivery Hub</span>
                    <span className="font-semibold text-[#111315] dark:text-white capitalize">
                      {target.order.countyId} · {target.order.deliveryMode}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#5A606B] dark:text-slate-400">Payment</span>
                    <span className="font-semibold text-[#111315] dark:text-white">
                      {target.order.paymentMethod || 'Standard'} ({target.order.settlementMode})
                    </span>
                  </div>
                  {target.order.etimsControlNumber && (
                    <div>
                      <span className="block text-[#5A606B] dark:text-slate-400">eTIMS Control</span>
                      <button
                        type="button"
                        onClick={() =>
                          onCopyText(
                            `etims-${target.order.orderId}`,
                            target.order.etimsControlNumber || ''
                          )
                        }
                        className="inline-flex items-center gap-1 font-semibold text-[#004B97] dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        <span>{target.order.etimsControlNumber}</span>
                        {copiedItemKey === `etims-${target.order.orderId}` ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Buyer Dispatch Profile */}
              <div className="space-y-2.5 border-t border-[#E2E4E8] dark:border-[#262A33] pt-5">
                <h3 className="font-display text-sm font-bold text-[#111315] dark:text-white">
                  Buyer &amp; Tax Dispatch Profile
                </h3>
                {loadingBuyer && !buyerRecord ? (
                  <div className="space-y-2 animate-pulse">
                    <div className="h-4 w-48 rounded bg-[#ECECE8] dark:bg-[#222630]" />
                    <div className="h-4 w-64 rounded bg-[#ECECE8] dark:bg-[#222630]" />
                    <div className="h-4 w-56 rounded bg-[#ECECE8] dark:bg-[#222630]" />
                  </div>
                ) : (
                  <div className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#0D0F12] p-4 space-y-2">
                    <div className="text-sm font-bold text-[#111315] dark:text-white">
                      {buyerRecord?.account?.displayName || 'Verified Buyer'}
                      {buyerRecord?.account?.workshopName
                        ? ` · ${buyerRecord.account.workshopName}`
                        : ''}
                    </div>
                    <div className="font-mono text-xs text-[#5A606B] dark:text-slate-300">
                      {buyerRecord?.privateInfo?.email || 'No email recorded'}
                    </div>
                    {buyerRecord?.privateInfo?.phone && (
                      <div className="flex items-center gap-2 font-mono text-xs text-[#111315] dark:text-slate-200">
                        <Phone className="h-3.5 w-3.5 text-[#004B97] dark:text-sky-400" />
                        <span>{buyerRecord.privateInfo.phone}</span>
                      </div>
                    )}
                    {buyerRecord?.privateInfo?.kraPin && (
                      <div className="font-mono text-xs text-[#5A606B] dark:text-slate-300">
                        KRA PIN: <strong className="text-[#111315] dark:text-white">{buyerRecord.privateInfo.kraPin}</strong>
                      </div>
                    )}
                    {buyerRecord?.privateInfo?.address && (
                      <div className="flex items-start gap-2 text-xs text-[#5A606B] dark:text-slate-300 pt-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#004B97] dark:text-sky-400" />
                        <span>{buyerRecord.privateInfo.address}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Order Status Actions Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] px-6 py-4 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] px-4 py-2 text-xs font-medium text-[#5A606B] dark:text-slate-300 cursor-pointer"
              >
                Close
              </button>

              <div className="flex items-center gap-2">
                {target.order.status === 'confirmed' && (
                  <button
                    type="button"
                    disabled={
                      updatingOrderKey === `${target.order.userId}:${target.order.orderId}`
                    }
                    onClick={() => void onAdvanceOrderStatus(target.order, 'dispatched')}
                    className="btn-press inline-flex items-center gap-1.5 rounded-md bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                  >
                    <Truck className="h-3.5 w-3.5" />
                    <span>Mark Dispatched</span>
                  </button>
                )}

                {target.order.status !== 'completed' && (
                  <button
                    type="button"
                    disabled={
                      updatingOrderKey === `${target.order.userId}:${target.order.orderId}`
                    }
                    onClick={() => void onAdvanceOrderStatus(target.order, 'completed')}
                    className="btn-press inline-flex items-center gap-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Mark Completed</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
