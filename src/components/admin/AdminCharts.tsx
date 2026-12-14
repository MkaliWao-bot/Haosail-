import React, { useState } from 'react';
import { CreditCard, ArrowRight, Package, Layers } from 'lucide-react';
import { formatKSh } from '../../utils/currency';

export interface DivisionMetric {
  id: string;
  label: string;
  skuCount: number;
  units: number;
  valuation: number;
  thumbnail?: string;
}

export interface PaymentMetric {
  key: string;
  label: string;
  count: number;
  amount: number;
}

interface DivisionValuationChartProps {
  divisions: DivisionMetric[];
  totalValuation: number;
  onSelectDivision?: (divisionId: string) => void;
}

export const DivisionValuationChart: React.FC<DivisionValuationChartProps> = ({
  divisions,
  totalValuation,
  onSelectDivision,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const maxValuation = Math.max(1, ...divisions.map((d) => d.valuation));
  const activeDiv = divisions.find((d) => d.id === hoveredId) || null;
  const totalSkus = divisions.reduce((sum, d) => sum + d.skuCount, 0);

  return (
    <div className="flex flex-col justify-between h-full space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E4E8] dark:border-[#262A33] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#004B97]/10 dark:bg-sky-500/15 text-[#004B97] dark:text-sky-400">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#111315] dark:text-white">
              Yard Stock &amp; Valuation by Division
            </h2>
            <p className="text-xs text-[#5A606B] dark:text-slate-400">
              {activeDiv
                ? `${activeDiv.label}: ${activeDiv.skuCount} models · ${activeDiv.units.toLocaleString()} ready units`
                : 'Click a division to filter Inventory & Catalog'}
            </p>
          </div>
        </div>
        <span className="font-mono text-xs font-semibold text-[#111315] dark:text-slate-200 tabular-nums">
          {totalSkus} active SKUs
        </span>
      </div>

      <div className="space-y-2.5">
        {divisions.map((div) => {
          const sharePct =
            totalValuation > 0 ? Math.round((div.valuation / totalValuation) * 100) : 0;
          const barWidth = Math.max(4, Math.round((div.valuation / maxValuation) * 100));
          const isHovered = hoveredId === div.id;

          return (
            <button
              key={div.id}
              type="button"
              onMouseEnter={() => setHoveredId(div.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelectDivision?.(div.id)}
              className="group w-full flex items-center gap-3.5 rounded-lg px-2.5 py-2 -mx-2.5 text-left transition-colors hover:bg-[#F6F6F4] dark:hover:bg-[#1B2230]/80 cursor-pointer"
            >
              {/* Division Thumbnail */}
              <div className="h-10 w-10 rounded-lg border border-[#E2E4E8] dark:border-[#2A3244] bg-[#ECECE8] dark:bg-[#0D111A] overflow-hidden flex items-center justify-center shrink-0">
                {div.thumbnail ? (
                  <img
                    src={div.thumbnail}
                    alt={div.label}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                ) : (
                  <Package className="h-4 w-4 text-[#004B97] dark:text-sky-400" />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#111315] dark:text-white truncate group-hover:text-[#004B97] dark:group-hover:text-sky-400 transition-colors">
                    {div.label}
                  </span>
                  <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums shrink-0">
                    <span className="text-[#5A606B] dark:text-slate-400">
                      {div.skuCount} SKUs · {div.units} units ·
                    </span>
                    <span className="font-bold text-[#111315] dark:text-white">
                      {formatKSh(div.valuation)}
                    </span>
                    <span className="hidden sm:inline text-[#004B97] dark:text-sky-400">
                      ({sharePct}%)
                    </span>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECECE8] dark:bg-[#1E2534]">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      isHovered
                        ? 'bg-gradient-to-r from-[#0066CC] to-[#38BDF8]'
                        : 'bg-gradient-to-r from-[#004B97] to-[#0EA5E9]'
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface PaymentMixDonutProps {
  payments: PaymentMetric[];
  totalOrders: number;
  lipaCount: number;
  onViewOrders?: () => void;
}

const CHANNEL_COLORS = [
  { stroke: '#004B97', dot: 'bg-[#004B97] dark:bg-sky-400' },
  { stroke: '#0EA5E9', dot: 'bg-sky-500 dark:bg-sky-300' },
  { stroke: '#D97706', dot: 'bg-amber-600 dark:bg-amber-400' },
  { stroke: '#10B981', dot: 'bg-emerald-500 dark:bg-emerald-400' },
];

export const PaymentMixDonut: React.FC<PaymentMixDonutProps> = ({
  payments,
  totalOrders,
  lipaCount,
  onViewOrders,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const segments = payments.map((pm, idx) => {
    const fraction = totalAmount > 0 ? pm.amount / totalAmount : 0;
    const dashLength = fraction * circumference;
    const offset = cumulativeOffset;
    cumulativeOffset += dashLength;
    return {
      ...pm,
      fraction,
      dashLength,
      offset,
      color: CHANNEL_COLORS[idx % CHANNEL_COLORS.length],
    };
  });

  const focused = segments.find((s) => s.key === hoveredKey) || null;

  return (
    <div className="flex flex-col justify-between h-full space-y-4">
      <div className="flex items-baseline justify-between gap-2 border-b border-[#E2E4E8] dark:border-[#262A33] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#004B97]/10 dark:bg-sky-500/15 text-[#004B97] dark:text-sky-400">
            <CreditCard className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#111315] dark:text-white">
              Settlement &amp; Payment Mix
            </h2>
            <p className="text-xs text-[#5A606B] dark:text-slate-400 tabular-nums">
              {lipaCount} Lipa Pole Pole {lipaCount === 1 ? 'order' : 'orders'}
            </p>
          </div>
        </div>
        <span className="font-mono text-xs text-[#5A606B] dark:text-slate-400 tabular-nums">
          {totalOrders} {totalOrders === 1 ? 'order' : 'orders'}
        </span>
      </div>

      {totalOrders === 0 ? (
        <div className="relative flex-1 flex flex-col items-center justify-center py-8 text-center space-y-4 overflow-hidden rounded-xl border border-[#004B97]/15 dark:border-sky-400/15 bg-gradient-to-b from-[#EFF6FF]/60 via-white/50 to-[#DBEAFE]/50 dark:from-[#0C182D]/70 dark:via-[#0B1220]/75 dark:to-[#0A1833]/80 backdrop-blur-md px-5">
          {/* Bottom Translucent Wave Accent */}
          <svg
            viewBox="0 0 400 72"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 w-full h-16 opacity-30 dark:opacity-35 text-[#004B97] dark:text-sky-400"
            aria-hidden="true"
          >
            <path
              d="M0,48 C90,18 190,64 300,28 C345,14 380,30 400,22 L400,72 L0,72 Z"
              fill="currentColor"
            />
          </svg>

          {/* Concentric Glowing Radial Emblem */}
          <div className="relative flex h-24 w-24 items-center justify-center">
            <span className="absolute inset-0 rounded-full border border-[#004B97]/15 dark:border-sky-400/20 bg-[#004B97]/5 dark:bg-sky-500/10" />
            <span className="absolute inset-3 rounded-full border border-[#004B97]/25 dark:border-sky-400/30 bg-[#004B97]/10 dark:bg-sky-500/15 shadow-[0_0_28px_rgba(0,75,151,0.22)] dark:shadow-[0_0_32px_rgba(56,189,248,0.28)]" />
            <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#004B97] to-[#0066CC] text-white shadow-md">
              <CreditCard className="h-5 w-5" />
            </div>
          </div>

          <p className="relative z-10 text-xs text-[#475569] dark:text-slate-300 max-w-xs leading-relaxed">
            Payment channel metrics populate automatically as customer orders arrive.
          </p>

          {onViewOrders && (
            <button
              type="button"
              onClick={onViewOrders}
              className="relative z-10 btn-press inline-flex items-center gap-1.5 rounded-full border border-[#004B97]/30 dark:border-sky-400/35 bg-white/75 dark:bg-[#131F36]/80 backdrop-blur-md hover:border-[#004B97] dark:hover:border-sky-400 px-4 py-1.5 text-xs font-semibold text-[#004B97] dark:text-sky-300 shadow-sm cursor-pointer"
            >
              <span>View Dispatch Queue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-5 pt-1">
          <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
            <svg
              viewBox="0 0 132 132"
              className="h-36 w-36 -rotate-90"
              role="img"
              aria-label="Payment channel distribution chart"
            >
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                strokeWidth="14"
                className="stroke-[#ECECE8] dark:stroke-[#1E2534]"
              />
              {segments.map((seg) => {
                if (seg.dashLength <= 0) return null;
                const isActive = hoveredKey === seg.key;
                return (
                  <circle
                    key={seg.key}
                    cx="66"
                    cy="66"
                    r={radius}
                    fill="none"
                    stroke={seg.color.stroke}
                    strokeWidth={isActive ? 17 : 14}
                    strokeDasharray={`${Math.max(2, seg.dashLength - 2)} ${circumference}`}
                    strokeDashoffset={-seg.offset}
                    strokeLinecap="butt"
                    className="transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setHoveredKey(seg.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
              <span className="font-mono text-xs text-[#5A606B] dark:text-slate-400 truncate max-w-[92px]">
                {focused ? focused.label.split(' ')[0] : 'Total'}
              </span>
              <span className="font-mono text-xs font-bold text-[#111315] dark:text-white tabular-nums">
                {focused
                  ? `${Math.round(focused.fraction * 100)}%`
                  : `${totalOrders} ord`}
              </span>
            </div>
          </div>

          <div className="w-full divide-y divide-[#E2E4E8] dark:divide-[#262A33] text-xs">
            {segments.map((pm) => {
              const pct = totalAmount > 0 ? Math.round(pm.fraction * 100) : 0;
              return (
                <div
                  key={pm.key}
                  onMouseEnter={() => setHoveredKey(pm.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className={`py-2 flex items-center justify-between gap-2 rounded px-1.5 -mx-1.5 transition-colors cursor-default ${
                    hoveredKey === pm.key ? 'bg-[#F6F6F4] dark:bg-[#1C2029]' : ''
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`h-2.5 w-2.5 rounded-sm shrink-0 ${pm.color.dot}`} />
                    <div className="min-w-0">
                      <div className="font-medium text-[#111315] dark:text-white truncate">
                        {pm.label}
                      </div>
                      <div className="font-mono text-xs text-[#5A606B] dark:text-slate-400 tabular-nums">
                        {pm.count} {pm.count === 1 ? 'order' : 'orders'} · {pct}%
                      </div>
                    </div>
                  </div>
                  <span className="font-mono font-semibold text-[#111315] dark:text-white tabular-nums shrink-0">
                    {formatKSh(pm.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

interface DispatchPipelineBarProps {
  confirmed: number;
  dispatched: number;
  completed: number;
  onFilterStatus?: (status: 'confirmed' | 'dispatched' | 'completed') => void;
}

export const DispatchPipelineBar: React.FC<DispatchPipelineBarProps> = ({
  confirmed,
  dispatched,
  completed,
  onFilterStatus,
}) => {
  const total = confirmed + dispatched + completed;
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  return (
    <div className="rounded-xl border border-white/80 dark:border-white/10 bg-white/75 dark:bg-[#111827]/60 backdrop-blur-xl ring-1 ring-inset ring-white/50 dark:ring-white/[0.06] shadow-[0_8px_30px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-[#111315] dark:text-white">
            Dispatch Throughput
          </h2>
          <p className="text-xs text-[#5A606B] dark:text-slate-400">
            Click any stage to filter the Orders &amp; Dispatch queue
          </p>
        </div>
        <span className="font-mono text-xs font-semibold text-[#111315] dark:text-slate-200 tabular-nums">
          {total} {total === 1 ? 'order' : 'orders'} tracked
        </span>
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#ECECE8]/80 dark:bg-[#1E2534]/80 flex">
        {total > 0 && (
          <>
            {confirmed > 0 && (
              <div
                className="h-full bg-[#004B97] dark:bg-sky-400 transition-all duration-200"
                style={{ width: `${(confirmed / total) * 100}%` }}
              />
            )}
            {dispatched > 0 && (
              <div
                className="h-full bg-amber-500 dark:bg-amber-400 transition-all duration-200"
                style={{ width: `${(dispatched / total) * 100}%` }}
              />
            )}
            {completed > 0 && (
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-200"
                style={{ width: `${(completed / total) * 100}%` }}
              />
            )}
          </>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
        <button
          type="button"
          onClick={() => onFilterStatus?.('confirmed')}
          className="flex items-center justify-between rounded-lg border border-[#E2E4E8]/80 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] px-3.5 py-2 hover:border-[#004B97] dark:hover:border-sky-400 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 font-medium text-[#111315] dark:text-white">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#004B97] dark:bg-sky-400" />
            <span>Confirmed</span>
          </span>
          <span className="font-mono font-semibold text-[#111315] dark:text-white tabular-nums">
            {confirmed} ({pct(confirmed)}%)
          </span>
        </button>

        <button
          type="button"
          onClick={() => onFilterStatus?.('dispatched')}
          className="flex items-center justify-between rounded-lg border border-[#E2E4E8]/80 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] px-3.5 py-2 hover:border-amber-500 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 font-medium text-[#111315] dark:text-white">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-500 dark:bg-amber-400" />
            <span>In Transit</span>
          </span>
          <span className="font-mono font-semibold text-[#111315] dark:text-white tabular-nums">
            {dispatched} ({pct(dispatched)}%)
          </span>
        </button>

        <button
          type="button"
          onClick={() => onFilterStatus?.('completed')}
          className="flex items-center justify-between rounded-lg border border-[#E2E4E8]/80 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] px-3.5 py-2 hover:border-emerald-600 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 font-medium text-[#111315] dark:text-white">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600 dark:bg-emerald-400" />
            <span>Delivered</span>
          </span>
          <span className="font-mono font-semibold text-[#111315] dark:text-white tabular-nums">
            {completed} ({pct(completed)}%)
          </span>
        </button>
      </div>
    </div>
  );
};
