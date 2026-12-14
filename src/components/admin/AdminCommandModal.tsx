import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  LayoutDashboard,
  ClipboardList,
  Boxes,
  Users,
  ShieldCheck,
  Building2,
  PackageCheck,
  ArrowRight,
  X,
} from 'lucide-react';
import { Product } from '../../types/machinery';
import { UserOrderRecord } from '../../context/AuthContext';
import { formatKSh } from '../../utils/currency';
import { PortalTab } from '../UserAdminPortal';

interface AdminCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
  isStaffOrAdmin: boolean;
  hasUser: boolean;
  products: Product[];
  orders: UserOrderRecord[];
  onNavigateTab: (tab: PortalTab) => void;
  onInspectProduct: (product: Product) => void;
  onInspectOrder: (order: UserOrderRecord) => void;
}

export const AdminCommandModal: React.FC<AdminCommandModalProps> = ({
  isOpen,
  onClose,
  isStaffOrAdmin,
  hasUser,
  products,
  orders,
  onNavigateTab,
  onInspectProduct,
  onInspectOrder,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const navTargets = useMemo(() => {
    const items: Array<{ id: PortalTab; label: string; icon: React.ReactNode }> = [];
    if (isStaffOrAdmin) {
      items.push(
        { id: 'admin-overview', label: 'Operations Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
        { id: 'admin-orders', label: 'Orders & Dispatch Queue', icon: <ClipboardList className="h-4 w-4" /> },
        { id: 'admin-inventory', label: 'Inventory & Catalog', icon: <Boxes className="h-4 w-4" /> },
        { id: 'admin-customers', label: 'Customers & B2B Directory', icon: <Users className="h-4 w-4" /> },
        { id: 'admin-staff', label: 'Staff & Access Control', icon: <ShieldCheck className="h-4 w-4" /> }
      );
    }
    if (hasUser) {
      items.push(
        { id: 'profile', label: 'Workshop Profile', icon: <Building2 className="h-4 w-4" /> },
        { id: 'orders', label: 'My Orders', icon: <PackageCheck className="h-4 w-4" /> }
      );
    }
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.label.toLowerCase().includes(q));
  }, [hasUser, isStaffOrAdmin, query]);

  const matchedProducts = useMemo(() => {
    if (!isStaffOrAdmin) return [];
    const q = query.trim().toLowerCase();
    const list = q
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.categoryLabel.toLowerCase().includes(q)
        )
      : products.slice(0, 4);
    return list.slice(0, 6);
  }, [isStaffOrAdmin, products, query]);

  const matchedOrders = useMemo(() => {
    if (!isStaffOrAdmin) return [];
    const q = query.trim().toLowerCase();
    const list = q
      ? orders.filter(
          (o) =>
            o.orderId.toLowerCase().includes(q) ||
            (o.companyName || '').toLowerCase().includes(q) ||
            o.countyId.toLowerCase().includes(q) ||
            o.itemsSummary.toLowerCase().includes(q)
        )
      : orders.slice(0, 3);
    return list.slice(0, 5);
  }, [isStaffOrAdmin, orders, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-70 flex items-start justify-center bg-black/50 backdrop-blur-[1px] px-4 pt-16 sm:pt-24"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick portal search"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-lg border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#E2E4E8] dark:border-[#262A33] px-4 py-3">
          <Search className="h-4 w-4 text-[#5A606B] dark:text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to SKU, machine name, order ID, or workspace view..."
            className="w-full bg-transparent text-sm text-[#111315] dark:text-white placeholder-[#5A606B] dark:placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick jump"
            className="rounded p-1 text-[#5A606B] hover:text-[#111315] dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#E2E4E8] dark:divide-[#262A33] text-xs">
          {navTargets.length > 0 && (
            <div className="p-2">
              <div className="px-2.5 py-1.5 text-xs font-semibold text-[#5A606B] dark:text-slate-400">
                Views
              </div>
              {navTargets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigateTab(item.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-[#111315] dark:text-white hover:bg-[#F6F6F4] dark:hover:bg-[#1C2029] cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 font-medium">
                    <span className="text-[#004B97] dark:text-sky-400">{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#5A606B] dark:text-slate-400" />
                </button>
              ))}
            </div>
          )}

          {matchedProducts.length > 0 && (
            <div className="p-2">
              <div className="px-2.5 py-1.5 text-xs font-semibold text-[#5A606B] dark:text-slate-400">
                Catalog Equipment
              </div>
              {matchedProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onNavigateTab('admin-inventory');
                    onInspectProduct(p);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left hover:bg-[#F6F6F4] dark:hover:bg-[#1C2029] cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-semibold text-[#004B97] dark:text-sky-400 mr-2">
                      {p.sku}
                    </span>
                    <span className="font-medium text-[#111315] dark:text-white truncate">
                      {p.name}
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-[#111315] dark:text-slate-200 tabular-nums shrink-0">
                    {formatKSh(p.price)}
                  </span>
                </button>
              ))}
            </div>
          )}

          {matchedOrders.length > 0 && (
            <div className="p-2">
              <div className="px-2.5 py-1.5 text-xs font-semibold text-[#5A606B] dark:text-slate-400">
                Dispatch Orders
              </div>
              {matchedOrders.map((o) => (
                <button
                  key={`${o.userId}:${o.orderId}`}
                  type="button"
                  onClick={() => {
                    onNavigateTab('admin-orders');
                    onInspectOrder(o);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left hover:bg-[#F6F6F4] dark:hover:bg-[#1C2029] cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-semibold text-[#004B97] dark:text-sky-400 mr-2">
                      {o.orderId}
                    </span>
                    <span className="text-[#111315] dark:text-white truncate">
                      {o.companyName || o.countyId}
                    </span>
                  </div>
                  <span className="font-mono text-xs capitalize text-[#5A606B] dark:text-slate-400 shrink-0">
                    {o.status}
                  </span>
                </button>
              ))}
            </div>
          )}

          {navTargets.length === 0 && matchedProducts.length === 0 && matchedOrders.length === 0 && (
            <div className="py-10 text-center text-xs text-[#5A606B] dark:text-slate-400">
              No matching views, machines, or orders found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
