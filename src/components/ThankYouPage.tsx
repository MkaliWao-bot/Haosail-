import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Printer,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { formatKSh } from '../utils/currency';
import { WhatsAppIcon } from './WhatsAppIcon';

export interface ConfirmedOrderSnapshot {
  orderReference: string;
  etimsControlNumber?: string;
  mpesaReceiptCode?: string;
  customerName: string;
  companyName?: string;
  customerEmail?: string;
  customerPhone?: string;
  countyName: string;
  mainTown: string;
  deliveryMode: 'direct-site' | 'depot-pickup';
  settlementLabel: string;
  isLipaPolePole: boolean;
  depositPercent?: number;
  depositDueToday?: number;
  financedBalance?: number;
  installmentSummary?: string;
  subtotal: number;
  deliveryCost: number;
  vatAmount: number;
  grandTotal: number;
  totalUnits: number;
  totalWeightKg: number;
  emailReceiptDelivered?: boolean;
  emailReceiptReason?: string;
  poNumber?: string;
  paymentMethod?: string;
  items: Array<{
    id: string;
    sku: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
  }>;
  placedAtIso: string;
}

export const LAST_ORDER_STORAGE_KEY = 'haosail_last_order_v1';

export function saveConfirmedOrderSnapshot(snapshot: ConfirmedOrderSnapshot): void {
  try {
    sessionStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function loadConfirmedOrderSnapshot(): ConfirmedOrderSnapshot | null {
  try {
    const raw = sessionStorage.getItem(LAST_ORDER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConfirmedOrderSnapshot;
    if (!parsed || typeof parsed.orderReference !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

interface ThankYouPageProps {
  order: ConfirmedOrderSnapshot | null;
  urlOrderRef?: string | null;
  onReturnToCatalog: () => void;
  onOpenProforma?: () => void;
}

export const ThankYouPage: React.FC<ThankYouPageProps> = ({
  order,
  urlOrderRef,
  onReturnToCatalog,
  onOpenProforma,
}) => {
  const displayOrderRef = order?.orderReference || urlOrderRef || 'HS-CONFIRMED';

  const whatsappDispatchText = encodeURIComponent(
    order
      ? `Hello HaoSail Dispatch Desk, my order ${order.orderReference} (${formatKSh(
          order.grandTotal
        )}) is confirmed for ${order.mainTown} (${
          order.deliveryMode === 'direct-site' ? 'Direct Tailgate' : 'Depot Collection'
        }). Please share loading & dispatch ETA.`
      : `Hello HaoSail Dispatch Desk, I have completed my machinery order (${displayOrderRef}) and would like to confirm dispatch and KRA eTIMS proforma details.`
  );

  const whatsappUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${whatsappDispatchText}`;

  return (
    <div className="min-h-screen bg-[#F6F6F4] dark:bg-[#0D0F12] text-[#111315] dark:text-[#F3F4F6] py-10 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-5xl">
        {/* Top Architectural Confirmation Header */}
        <div className="border-b border-[#E2E4E8] dark:border-[#262A33] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-emerald-700 dark:text-emerald-400 font-semibold uppercase tracking-wider">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Thank You · HaoSail Order &amp; KRA E-TIMS Confirmation</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111315] dark:text-white tracking-tight mt-2">
              {order ? `Order Confirmed — ${displayOrderRef}` : 'Thank You for Your Order'}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#5A606B] dark:text-slate-400 max-w-2xl">
              {order ? (
                <>
                  Reserved for {order.companyName || order.customerName || 'Workshop Client'} at our{' '}
                  {order.mainTown} dispatch hub. Documentation queued for{' '}
                  <span className="font-medium text-[#111315] dark:text-white">
                    {order.customerEmail || 'your registered email'}
                  </span>
                  .
                </>
              ) : (
                <>
                  Your machinery procurement request is registered with our Nairobi Industrial Area
                  dispatch desk. Our engineering and logistics team will confirm loading schedule,
                  serial nameplate check, and KRA eTIMS documentation.
                </>
              )}
            </p>
          </div>

          <div className="font-mono text-xs text-[#5A606B] dark:text-slate-400 sm:text-right shrink-0 space-y-0.5">
            {order ? (
              <>
                <div>Hub: {order.countyName}</div>
                <div>
                  Dispatch:{' '}
                  <span className="text-[#111315] dark:text-white font-semibold">
                    {order.deliveryMode === 'direct-site' ? 'Direct Tailgate' : 'Depot Collection'}
                  </span>
                </div>
                {order.etimsControlNumber && (
                  <div>
                    KRA eTIMS:{' '}
                    <span className="text-[#004B97] dark:text-sky-400 font-semibold">
                      {order.etimsControlNumber}
                    </span>
                  </div>
                )}
                {order.emailReceiptDelivered !== undefined && (
                  <div className="text-[11px]">
                    {order.emailReceiptDelivered ? (
                      <span className="text-emerald-700 dark:text-emerald-400">
                        Receipt emailed to {order.customerEmail}
                      </span>
                    ) : (
                      <span>
                        Email queued offline ({order.emailReceiptReason || 'dispatch desk notified'})
                      </span>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                <div>Reference: {displayOrderRef}</div>
                <div>Dispatch Desk: {STORE_CONFIG.salesPhoneDisplay}</div>
                <div>Paybill: {STORE_CONFIG.paybill}</div>
              </>
            )}
          </div>
        </div>

        {/* Order Receipt Ledger when active snapshot exists, or Clean Dispatch Roadmap */}
        {order ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E2E4E8] dark:border-[#262A33]">
            {/* Left Column: Reserved Equipment Units */}
            <div className="lg:col-span-7 py-6 lg:pr-10 lg:border-r border-[#E2E4E8] dark:border-[#262A33]">
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#111315] dark:text-white">
                  01 / Reserved Machinery Units
                </h2>
                <span className="font-mono text-xs text-[#5A606B] dark:text-slate-400 tabular-nums">
                  {order.totalUnits} {order.totalUnits === 1 ? 'unit' : 'units'} ·{' '}
                  {order.totalWeightKg.toLocaleString()} kg
                </span>
              </div>

              <div className="divide-y divide-[#E2E4E8] dark:divide-[#262A33] border-t border-[#E2E4E8] dark:border-[#262A33]">
                {order.items.map((item) => (
                  <div key={item.id} className="py-4 flex items-center gap-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-20 w-24 sm:h-24 sm:w-28 rounded-sm object-cover border border-[#E2E4E8] dark:border-[#262A33] shrink-0 bg-[#ECECE8] dark:bg-[#1C2029]"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span className="font-semibold text-[#004B97] dark:text-sky-400">
                          {item.sku}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-[#5A606B] dark:text-slate-400 tabular-nums">
                          Qty {item.quantity}
                        </span>
                      </div>
                      <h3 className="font-display text-sm font-bold text-[#111315] dark:text-white truncate mt-0.5">
                        {item.name}
                      </h3>
                      <p className="font-mono text-[11px] text-[#5A606B] dark:text-slate-400 mt-0.5 tabular-nums">
                        {formatKSh(item.price)} each
                      </p>
                    </div>
                    <div className="text-right font-mono text-sm font-bold text-[#111315] dark:text-white tabular-nums">
                      {formatKSh(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Settlement & Financial Ledger */}
            <div className="lg:col-span-5 py-6 lg:pl-10 border-t lg:border-t-0 border-[#E2E4E8] dark:border-[#262A33] space-y-6">
              <div>
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#111315] dark:text-white mb-3">
                  02 / Settlement Record
                </h2>
                <div className="border-y border-[#E2E4E8] dark:border-[#262A33] py-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#5A606B] dark:text-slate-400">Method</span>
                    <span className="font-semibold text-[#111315] dark:text-white text-right">
                      {order.settlementLabel}
                    </span>
                  </div>

                  {order.mpesaReceiptCode && (
                    <div className="flex justify-between gap-3 font-mono">
                      <span className="text-[#5A606B] dark:text-slate-400">M-PESA Ref</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">
                        {order.mpesaReceiptCode}
                      </span>
                    </div>
                  )}

                  {order.isLipaPolePole && order.installmentSummary && (
                    <div className="flex justify-between gap-3 font-mono">
                      <span className="text-[#5A606B] dark:text-slate-400">Installment Plan</span>
                      <span className="font-semibold text-[#004B97] dark:text-sky-400 tabular-nums">
                        {order.installmentSummary}
                      </span>
                    </div>
                  )}

                  {!order.isLipaPolePole && order.paymentMethod === 'bank-wire' && (
                    <p className="font-mono text-[11px] text-[#5A606B] dark:text-slate-300 pt-1">
                      {STORE_CONFIG.bankName} · {STORE_CONFIG.bankBranch} · Acc{' '}
                      {STORE_CONFIG.bankAccount} · Ref {order.orderReference}
                    </p>
                  )}

                  {!order.isLipaPolePole && order.paymentMethod === 'lpo-credit' && order.poNumber && (
                    <div className="flex justify-between gap-3 font-mono">
                      <span className="text-[#5A606B] dark:text-slate-400">LPO Number</span>
                      <span className="font-semibold text-[#111315] dark:text-white">
                        {order.poNumber}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#111315] dark:text-white mb-3">
                  03 / Financial Ledger
                </h2>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-[#5A606B] dark:text-slate-400">
                    <span>Machinery Subtotal (Incl. 16% VAT)</span>
                    <span className="font-mono font-medium text-[#111315] dark:text-white tabular-nums">
                      {formatKSh(order.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5A606B] dark:text-slate-400">
                    <span>Freight ({order.mainTown})</span>
                    <span className="font-mono font-medium text-[#111315] dark:text-white tabular-nums">
                      {order.deliveryCost === 0 ? 'FREE' : formatKSh(order.deliveryCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5A606B] dark:text-slate-400">
                    <span>Included VAT (16% KRA E-TIMS)</span>
                    <span className="font-mono font-medium text-[#111315] dark:text-white tabular-nums">
                      {formatKSh(order.vatAmount)}
                    </span>
                  </div>

                  <div className="border-t border-[#E2E4E8] dark:border-[#262A33] pt-3 flex justify-between items-baseline">
                    <span className="font-display text-sm font-bold text-[#111315] dark:text-white">
                      Contract Total (KES · Incl. VAT)
                    </span>
                    <span className="font-mono text-base font-bold text-[#111315] dark:text-white tabular-nums">
                      {formatKSh(order.grandTotal)}
                    </span>
                  </div>

                  {order.isLipaPolePole &&
                    order.depositDueToday !== undefined &&
                    order.financedBalance !== undefined && (
                      <div className="border-t border-[#E2E4E8] dark:border-[#262A33] pt-3 space-y-1.5">
                        <div className="flex justify-between items-baseline">
                          <span className="font-display text-sm font-bold text-[#004B97] dark:text-sky-400">
                            Deposit ({order.depositPercent || 70}%) Settled
                          </span>
                          <span className="font-mono text-lg font-bold text-[#004B97] dark:text-sky-400 tabular-nums">
                            {formatKSh(order.depositDueToday)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[11px] font-mono text-[#5A606B] dark:text-slate-400">
                          <span>Financed Balance</span>
                          <span className="tabular-nums">{formatKSh(order.financedBalance)}</span>
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-8 border-b border-[#E2E4E8] dark:border-[#262A33]">
            <div className="rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#004B97] dark:text-sky-400 uppercase">
                <ShieldCheck className="h-4 w-4" />
                <span>01 / Yard Allocation</span>
              </div>
              <p className="mt-2 text-xs text-[#5A606B] dark:text-slate-400 leading-relaxed">
                Our Industrial Area team reserves your unit serial number and completes a
                pre-dispatch power &amp; pressure inspection.
              </p>
            </div>

            <div className="rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#004B97] dark:text-sky-400 uppercase">
                <FileText className="h-4 w-4" />
                <span>02 / KRA eTIMS &amp; Tax Pack</span>
              </div>
              <p className="mt-2 text-xs text-[#5A606B] dark:text-slate-400 leading-relaxed">
                Official 16% VAT-inclusive KRA eTIMS tax invoice, warranty card, and asset-finance
                pack are issued under your company or workshop name.
              </p>
            </div>

            <div className="rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#004B97] dark:text-sky-400 uppercase">
                <Truck className="h-4 w-4" />
                <span>03 / 47-County Freight</span>
              </div>
              <p className="mt-2 text-xs text-[#5A606B] dark:text-slate-400 leading-relaxed">
                Machinery is crated for direct tailgate offloading or collection at our Nairobi
                Enterprise Rd and county partner depots.
              </p>
            </div>
          </div>
        )}

        {/* Receipt Footer Actions */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            {order ? (
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-press w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#111315] dark:text-slate-200 hover:border-[#004B97] dark:hover:border-sky-400 cursor-pointer whitespace-nowrap"
              >
                <Printer className="h-4 w-4 text-[#004B97] dark:text-sky-400" />
                <span>Print Tax Proforma (PDF)</span>
              </button>
            ) : (
              onOpenProforma && (
                <button
                  type="button"
                  onClick={onOpenProforma}
                  className="btn-press w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#111315] dark:text-slate-200 hover:border-[#004B97] dark:hover:border-sky-400 cursor-pointer whitespace-nowrap"
                >
                  <FileText className="h-4 w-4 text-[#004B97] dark:text-sky-400" />
                  <span>Open Proforma Desk</span>
                </button>
              )
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/30 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 transition-colors whitespace-nowrap"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Confirm Dispatch on WhatsApp</span>
            </a>
          </div>

          <button
            type="button"
            onClick={onReturnToCatalog}
            className="btn-press btn-nudge-left w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-[#004B97] hover:bg-[#003B78] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 btn-arrow" />
            <span>Return to Catalog</span>
          </button>
        </div>
      </div>
    </div>
  );
};
