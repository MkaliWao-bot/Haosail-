import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ReturnPolicyPageProps {
  onReturnToCatalog: () => void;
  onOpenWarrantyModal?: () => void;
}

export const ReturnPolicyPage: React.FC<ReturnPolicyPageProps> = ({
  onReturnToCatalog,
  onOpenWarrantyModal,
}) => {
  const whatsappReturnText = encodeURIComponent(
    'Hello HaoSail Support Desk, I would like to initiate a machinery inspection or return request. Here is my order / KRA eTIMS invoice reference:'
  );
  const whatsappUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${whatsappReturnText}`;

  return (
    <div className="min-h-screen bg-[#F6F6F4] dark:bg-[#0D0F12] text-[#111315] dark:text-[#F3F4F6] py-10 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-5xl">
        {/* Top Architectural Policy Header */}
        <div className="border-b border-[#E2E4E8] dark:border-[#262A33] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-[#004B97] dark:text-sky-400 font-semibold uppercase tracking-wider">
              <RefreshCw className="h-4 w-4 shrink-0" />
              <span>HaoSail Kenya · Consumer Protection Act (2012) Compliant</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111315] dark:text-white tracking-tight mt-2">
              Return, Exchange &amp; Refund Policy
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#5A606B] dark:text-slate-400 max-w-2xl">
              Clear return windows, Nairobi Industrial Area inspection procedures, heavy-freight
              guidelines, and M-Pesa / RTGS refund timelines for Kenyan workshops and garages.
            </p>
          </div>

          <div className="font-mono text-xs text-[#5A606B] dark:text-slate-400 sm:text-right shrink-0 space-y-0.5">
            <div>Effective: January 2026</div>
            <div>Currency: Kenyan Shillings (KES)</div>
            <div>Depot: Enterprise Rd, Nairobi</div>
          </div>
        </div>

        {/* Fast Summary Ledger Matrix (Google Merchant Center & Buyer Clarity) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-[#E2E4E8] dark:border-[#262A33] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E4E8] dark:divide-[#262A33]">
          <div className="py-5 sm:px-5 first:sm:pl-0">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase text-[#004B97] dark:text-sky-400">
              <Clock className="h-3.5 w-3.5" />
              <span>Return Window</span>
            </div>
            <div className="mt-1.5 font-display text-lg font-bold text-[#111315] dark:text-white">
              7 Calendar Days
            </div>
            <p className="mt-1 text-xs text-[#5A606B] dark:text-slate-400">
              From Nairobi delivery or county depot handover date (48 hrs to report transit damage).
            </p>
          </div>

          <div className="py-5 sm:px-5">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase text-[#004B97] dark:text-sky-400">
              <Truck className="h-3.5 w-3.5" />
              <span>Return Freight</span>
            </div>
            <div className="mt-1.5 font-display text-lg font-bold text-[#111315] dark:text-white">
              Free if Defective
            </div>
            <p className="mt-1 text-xs text-[#5A606B] dark:text-slate-400">
              HaoSail pays full return transport for wrong or faulty items; buyer covers transport on
              change-of-mind returns.
            </p>
          </div>

          <div className="py-5 sm:px-5">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase text-[#004B97] dark:text-sky-400">
              <PackageCheck className="h-3.5 w-3.5" />
              <span>Restocking Fee</span>
            </div>
            <div className="mt-1.5 font-display text-lg font-bold text-[#111315] dark:text-white">
              0% Faulty / 10% Unused
            </div>
            <p className="mt-1 text-xs text-[#5A606B] dark:text-slate-400">
              Zero fee for defective or misdescribed units; 10% handling/re-crating fee on opened
              heavy machinery change-of-mind returns.
            </p>
          </div>

          <div className="py-5 sm:px-5 last:sm:pr-0">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase text-[#004B97] dark:text-sky-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Refund Speed</span>
            </div>
            <div className="mt-1.5 font-display text-lg font-bold text-[#111315] dark:text-white">
              3–5 Business Days
            </div>
            <p className="mt-1 text-xs text-[#5A606B] dark:text-slate-400">
              Paid via M-Pesa Paybill reversal or KCB RTGS bank transfer plus KRA eTIMS credit note.
            </p>
          </div>
        </div>

        {/* Detailed Policy Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E2E4E8] dark:border-[#262A33]">
          {/* Left 8 Columns: Core Clauses */}
          <div className="lg:col-span-8 py-8 lg:pr-10 lg:border-r border-[#E2E4E8] dark:border-[#262A33] space-y-8 text-xs sm:text-sm leading-relaxed text-[#5A606B] dark:text-slate-300">
            <section>
              <h2 className="font-display text-base font-bold text-[#111315] dark:text-white mb-2">
                01. 7-Day Eligibility &amp; Condition Requirements
              </h2>
              <p>
                Under Kenya&apos;s Consumer Protection Act (2012) and HaoSail commercial policy, you
                may request a return, replacement, or refund within <strong>7 calendar days</strong>{' '}
                of delivery or depot pickup under the following conditions:
              </p>
              <ul className="mt-3 space-y-1.5 list-disc pl-5">
                <li>
                  <strong>Dead on Arrival (DOA) or Defective:</strong> Machine fails its initial
                  power-on or hydraulic pressure test, has missing factory components, or differs from
                  the SKU/voltage specification ordered.
                </li>
                <li>
                  <strong>Wrong Item or Voltage Supplied:</strong> For example, receiving a 230V
                  single-phase unit when a 400V 3-phase unit was ordered.
                </li>
                <li>
                  <strong>Change-of-Mind (Standard Tools &amp; Unopened Equipment):</strong> Portable
                  tools, testers, jacks, compressors, and unopened crates must be completely unused,
                  free of oil/fuel/sawdust, with unbroken factory seals, manuals, accessories, and the
                  original KRA eTIMS invoice or receipt.
                </li>
              </ul>
            </section>

            <section className="border-t border-[#E2E4E8] dark:border-[#262A33] pt-6">
              <h2 className="font-display text-base font-bold text-[#111315] dark:text-white mb-2">
                02. Heavy Industrial &amp; Garage Machinery Guidelines
              </h2>
              <p>
                High-tonnage equipment—including 2-post/4-post/scissor lifts, 3D wheel aligners,
                panel saws, CNC routers, wide-belt sanders, truck tyre changers, and silent diesel
                generators—requires crane/tailgate handling and site anchoring:
              </p>
              <ul className="mt-3 space-y-1.5 list-disc pl-5">
                <li>
                  <strong>Mandatory Handover Inspection:</strong> All buyers (or their appointed
                  Nairobi/county transporter) must inspect the steel crate, hydraulic cylinders, and
                  serial nameplate upon arrival. Any transit dent, cracked gauge, or missing accessory
                  must be reported within <strong>48 hours</strong> with clear photos or video via
                  WhatsApp or email.
                </li>
                <li>
                  <strong>Live Pre-Dispatch Yard Test (Upcountry Protection):</strong> Buyers outside
                  Nairobi are strongly advised to request our complimentary{' '}
                  <strong>WhatsApp Video Yard Test</strong> before dispatch so motor rotation,
                  hydraulic pressure hold, and accessories are verified prior to loading.
                </li>
                <li>
                  <strong>Installed or Commissioned Units:</strong> Heavy lifts bolted into concrete
                  floors, fuel-filled engines/generators, or custom-voltage industrial orders cannot
                  be returned for change of mind once installed. Mechanical or electrical faults
                  thereafter are repaired or replaced free of charge under our{' '}
                  <strong>2 to 5-Year Factory Warranty</strong>.
                </li>
              </ul>
            </section>

            <section className="border-t border-[#E2E4E8] dark:border-[#262A33] pt-6">
              <h2 className="font-display text-base font-bold text-[#111315] dark:text-white mb-2">
                03. Non-Returnable Items &amp; Exclusions
              </h2>
              <ul className="mt-2 space-y-1.5 list-disc pl-5">
                <li>
                  Consumables once opened or mounted: saw blades, sanding belts, router bits, welding
                  electrodes/wire, grinding discs, fuses, and rubber pads.
                </li>
                <li>
                  Equipment damaged due to improper electrical wiring (e.g., connecting a 230V unit
                  to 400V supply, missing phase/surge protection, or running motors without
                  grounding).
                </li>
                <li>Special-import custom-configured factory machinery orders explicitly marked non-returnable on the signed proforma.</li>
              </ul>
            </section>

            <section className="border-t border-[#E2E4E8] dark:border-[#262A33] pt-6">
              <h2 className="font-display text-base font-bold text-[#111315] dark:text-white mb-2">
                04. How to Return an Item (Nairobi &amp; 47 Counties)
              </h2>
              <ol className="mt-2 space-y-2 list-decimal pl-5">
                <li>
                  <strong>Request Return Authorization (RMA):</strong> Contact{' '}
                  <span className="font-mono font-medium text-[#111315] dark:text-white">
                    {STORE_CONFIG.salesPhoneDisplay}
                  </span>{' '}
                  or{' '}
                  <span className="font-mono font-medium text-[#111315] dark:text-white">
                    {STORE_CONFIG.salesEmail}
                  </span>{' '}
                  with your Order Reference (e.g. <span className="font-mono">HS-...</span>), KRA
                  eTIMS invoice number, and photos/video if reporting a fault.
                </li>
                <li>
                  <strong>Drop-Off or Freight Collection:</strong>
                  <ul className="mt-1.5 space-y-1 list-disc pl-5">
                    <li>
                      <em>Nairobi Metro Buyers:</em> Drop off portable equipment directly at our
                      inspection bay ({STORE_CONFIG.yardAddress}), Monday–Saturday 8:00 AM–5:30 PM,
                      or book HaoSail recovery pickup for heavy lifts and woodworking machines.
                    </li>
                    <li>
                      <em>Mombasa, Kisumu, Nakuru, Eldoret &amp; County Buyers:</em> Return via our
                      designated regional cargo courier or scheduled HaoSail return truck. We cover
                      100% of courier costs for verified defective or incorrect shipments.
                    </li>
                  </ul>
                </li>
                <li>
                  <strong>Technical Yard Inspection:</strong> Our workshop technicians verify serial
                  numbers, seal integrity, and fault reports within{' '}
                  <strong>1–2 business days</strong> of receiving the item at our Nairobi depot.
                </li>
              </ol>
            </section>

            <section className="border-t border-[#E2E4E8] dark:border-[#262A33] pt-6">
              <h2 className="font-display text-base font-bold text-[#111315] dark:text-white mb-2">
                05. Refund Methods, VAT Credit Notes &amp; Lipa Pole Pole Deposits
              </h2>
              <ul className="mt-2 space-y-1.5 list-disc pl-5">
                <li>
                  <strong>M-Pesa Paybill Payments:</strong> Refunded directly to the paying
                  Safaricom M-Pesa mobile number/account within <strong>3 business days</strong> of
                  inspection approval.
                </li>
                <li>
                  <strong>Bank RTGS / EFT &amp; Corporate LPO Transfers:</strong> Remitted via bank
                  transfer to the originating company bank account within{' '}
                  <strong>3–5 business days</strong> alongside an official{' '}
                  <strong>KRA eTIMS Credit Note</strong> reversing the 16% VAT invoice.
                </li>
                <li>
                  <strong>Lipa Pole Pole Deposits:</strong> If an approved return occurs on an
                  uninstalled Lipa Pole Pole unit, your 70% deposit is refunded in full (less
                  applicable change-of-mind freight/10% restocking fee only if non-defective) and
                  the installment schedule is cancelled immediately.
                </li>
              </ul>
            </section>
          </div>

          {/* Right 4 Columns: Nairobi Yard Return Desk & Quick Actions */}
          <div className="lg:col-span-4 py-8 lg:pl-8 border-t lg:border-t-0 border-[#E2E4E8] dark:border-[#262A33] space-y-6">
            <div className="rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] p-5 space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-[#004B97] dark:text-sky-400">
                <MapPin className="h-4 w-4 shrink-0" />
                <span>Nairobi Inspection &amp; Drop-Off Bay</span>
              </div>
              <div className="space-y-2 text-xs text-[#5A606B] dark:text-slate-300">
                <p className="font-semibold text-[#111315] dark:text-white">
                  {STORE_CONFIG.brandName}
                </p>
                <p>{STORE_CONFIG.yardAddress}</p>
                <p className="font-mono">
                  Hours: Mon–Sat · 8:00 AM – 6:00 PM EAT
                </p>
                <p className="font-mono">Phone: {STORE_CONFIG.salesPhoneDisplay}</p>
                <p className="font-mono">Email: {STORE_CONFIG.salesEmail}</p>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press w-full inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Start Return via WhatsApp</span>
              </a>
            </div>

            <div className="rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] p-5 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-[#004B97] dark:text-sky-400">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Beyond 7 Days? Warranty Applies</span>
              </div>
              <p className="text-xs text-[#5A606B] dark:text-slate-400 leading-relaxed">
                After the 7-day return period closes, your machine remains protected by HaoSail&apos;s{' '}
                <strong>2 to 5-Year Commercial Warranty</strong> with stocked spare assemblies and
                technicians in Nairobi.
              </p>
              {onOpenWarrantyModal && (
                <button
                  type="button"
                  onClick={onOpenWarrantyModal}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#004B97] dark:text-sky-400 hover:underline cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>View 5-Year Warranty Terms</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Navigation Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs font-mono text-[#5A606B] dark:text-slate-400">
            Official Return Policy URL: https://{STORE_CONFIG.domain}/return-policy
          </p>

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
