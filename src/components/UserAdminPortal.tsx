import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  PackageCheck,
  LayoutDashboard,
  ClipboardList,
  Boxes,
  Users,
  ShieldCheck,
  LogOut,
  Check,
  AlertCircle,
  Plus,
  Minus,
  Download,
  Trash2,
  Archive,
  ArchiveRestore,
  Pencil,
  UserPlus,
  Search,
  Menu,
  X,
  Copy,
  ChevronDown,
  ChevronUp,
  Mail,
  Clock,
  LayoutList,
  Columns3,
  TrendingUp,
  Truck,
  Package,
  SlidersHorizontal,
  Command,
  ArrowUpRight,
} from 'lucide-react';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  UserAccountData,
  UserOrderRecord,
  UserPrivateData,
  useAuth,
} from '../context/AuthContext';
import {
  CreateCatalogProductInput,
  useCatalogOverrides,
} from '../context/CatalogOverridesContext';
import { CATEGORIES_CONFIG, HERO_IMAGE_PATH, PRODUCTS } from '../data/machineryData';
import { KENYAN_COUNTY_HUBS } from '../data/accessoryData';
import { Product } from '../types/machinery';
import { formatKSh } from '../utils/currency';
import { downloadCsvFile } from '../utils/csvExport';
import { AddEditEquipmentModal } from './AddEditEquipmentModal';
import { HaoSailLogo } from './HaoSailLogo';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from '../context/ThemeContext';
import {
  DispatchPipelineBar,
  DivisionValuationChart,
  PaymentMixDonut,
} from './admin/AdminCharts';
import { AdminInspectorDrawer, InspectorTarget } from './admin/AdminInspectorDrawer';
import { AdminCommandModal } from './admin/AdminCommandModal';

export type PortalTab =
  | 'profile'
  | 'orders'
  | 'admin-overview'
  | 'admin-orders'
  | 'admin-inventory'
  | 'admin-customers'
  | 'admin-staff';

interface UserAdminPortalProps {
  initialTab?: PortalTab;
  attemptedAdminLogin?: boolean;
  onClose: () => void;
}

const TAB_LABELS: Record<PortalTab, string> = {
  profile: 'Workshop Profile',
  orders: 'My Orders',
  'admin-overview': 'Overview',
  'admin-orders': 'Orders & Dispatch',
  'admin-inventory': 'Inventory & Catalog',
  'admin-customers': 'Customers & B2B',
  'admin-staff': 'Staff & Access',
};

export const UserAdminPortal: React.FC<UserAdminPortalProps> = ({
  initialTab,
  attemptedAdminLogin = false,
  onClose,
}) => {
  const { isDarkMode } = useTheme();
  const {
    user,
    isAdmin,
    isTempStaff,
    isStaffOrAdmin,
    isBootstrappedAdmin,
    tempStaffSession,
    accountProfile,
    privateInfo,
    userOrders,
    allOrders,
    adminUsers,
    adminInvites,
    signOutUser,
    updateWorkshopDetails,
    adminUpdateOrderStatus,
    loadBuyerDetailsForAdmin,
    grantAdminAccess,
    revokeAdminAccess,
    inviteStaffAdmin,
    revokeStaffInvite,
  } = useAuth();

  const {
    overridesMap,
    customProductIds,
    archivedProductIds,
    applyOverridesToProducts,
    saveCatalogOverride,
    setProductArchived,
    clearCatalogOverride,
    createCatalogProduct,
    updateCatalogProduct,
    deleteCatalogProduct,
  } = useCatalogOverrides();

  const [activeTab, setActiveTab] = useState<PortalTab>(() => {
    if (initialTab) return initialTab;
    if (attemptedAdminLogin && isAdmin) return 'admin-overview';
    return 'profile';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Quick Jump & Inspector Drawer state
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [inspectorTarget, setInspectorTarget] = useState<InspectorTarget>(null);

  // Floating Toast Notification state
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Sync if admin status resolves right after sign-in
  useEffect(() => {
    if (attemptedAdminLogin && isAdmin && (activeTab === 'profile' || activeTab === 'orders')) {
      setActiveTab('admin-overview');
    }
  }, [attemptedAdminLogin, isAdmin, activeTab]);

  // Workshop Profile form state
  const [displayName, setDisplayName] = useState('');
  const [workshopName, setWorkshopName] = useState('');
  const [phone, setPhone] = useState('');
  const [kraPin, setKraPin] = useState('');
  const [address, setAddress] = useState('');
  const [preferredCountyId, setPreferredCountyId] = useState('nairobi');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (!user) {
      if (tempStaffSession) {
        setDisplayName(tempStaffSession.staffName || '');
      }
      return;
    }
    setDisplayName(accountProfile?.displayName || user.displayName || '');
    setWorkshopName(accountProfile?.workshopName || '');
    setPhone(privateInfo?.phone || '');
    setKraPin(privateInfo?.kraPin || '');
    setAddress(privateInfo?.address || '');
    setPreferredCountyId(privateInfo?.preferredCountyId || 'nairobi');
  }, [user, tempStaffSession, accountProfile, privateInfo]);

  // Orders & Dispatch Console state
  const [orderViewMode, setOrderViewMode] = useState<'list' | 'board'>('list');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    'all' | 'confirmed' | 'dispatched' | 'completed'
  >('all');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState<string>('all');
  const [updatingOrderKey, setUpdatingOrderKey] = useState<string | null>(null);
  const [buyerDetailsMap, setBuyerDetailsMap] = useState<
    Record<string, { account: UserAccountData | null; privateInfo: UserPrivateData | null }>
  >({});
  const [loadingBuyerUid, setLoadingBuyerUid] = useState<string | null>(null);

  // Inventory & Catalog Console state
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState<string>('all');
  const [inventoryViewFilter, setInventoryViewFilter] = useState<
    'active' | 'low-stock' | 'out-of-stock' | 'overrides' | 'custom' | 'archived'
  >('active');
  const [selectedProductIds, setSelectedProductIds] = useState<Set<string>>(new Set());
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [isSavingInventory, setIsSavingInventory] = useState(false);
  const [isEquipmentModalOpen, setIsEquipmentModalOpen] = useState(false);
  const [editingCustomProduct, setEditingCustomProduct] = useState<Product | null>(null);

  // Staff Registry state
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteStaffName, setInviteStaffName] = useState('');
  const [inviteRoleLabel, setInviteRoleLabel] = useState('Yard Dispatch & Orders');
  const [isInvitingStaff, setIsInvitingStaff] = useState(false);
  const [showUidFallback, setShowUidFallback] = useState(false);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('');
  const [copiedItemKey, setCopiedItemKey] = useState<string | null>(null);

  // Keyboard shortcuts: Cmd/Ctrl + K for quick jump, Escape to close portal when overlays are closed
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape' && !isEquipmentModalOpen && !inspectorTarget && !isCommandOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isEquipmentModalOpen, inspectorTarget, isCommandOpen, onClose]);

  const allCatalogWithArchived = useMemo(
    () => applyOverridesToProducts(PRODUCTS, { includeArchived: true }),
    [applyOverridesToProducts]
  );

  const activeCatalogProducts = useMemo(
    () => allCatalogWithArchived.filter((p) => !archivedProductIds.has(p.id)),
    [allCatalogWithArchived, archivedProductIds]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return allOrders.filter((ord) => {
      if (orderStatusFilter !== 'all' && ord.status !== orderStatusFilter) return false;
      if (orderPaymentFilter !== 'all') {
        if (orderPaymentFilter === 'lipa-pole-pole' && ord.settlementMode !== 'lipa-pole-pole') {
          return false;
        }
        if (
          orderPaymentFilter !== 'lipa-pole-pole' &&
          ord.paymentMethod !== orderPaymentFilter
        ) {
          return false;
        }
      }
      if (!q) return true;
      return (
        ord.orderId.toLowerCase().includes(q) ||
        (ord.companyName || '').toLowerCase().includes(q) ||
        ord.countyId.toLowerCase().includes(q) ||
        ord.itemsSummary.toLowerCase().includes(q) ||
        (ord.etimsControlNumber || '').toLowerCase().includes(q)
      );
    });
  }, [allOrders, orderSearch, orderStatusFilter, orderPaymentFilter]);

  const filteredInventory = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    return allCatalogWithArchived.filter((item) => {
      const isArchived = archivedProductIds.has(item.id);
      if (inventoryViewFilter === 'archived') {
        if (!isArchived) return false;
      } else {
        if (isArchived) return false;
        if (inventoryViewFilter === 'low-stock' && (!item.inStock || item.stockCount > 3)) {
          return false;
        }
        if (inventoryViewFilter === 'out-of-stock' && item.inStock && item.stockCount > 0) {
          return false;
        }
        if (inventoryViewFilter === 'overrides' && !overridesMap[item.id]) {
          return false;
        }
        if (inventoryViewFilter === 'custom' && !customProductIds.has(item.id)) {
          return false;
        }
      }
      if (inventoryCategoryFilter !== 'all' && item.category !== inventoryCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [
    allCatalogWithArchived,
    archivedProductIds,
    customProductIds,
    inventoryCategoryFilter,
    inventorySearch,
    inventoryViewFilter,
    overridesMap,
  ]);

  // Clear bulk selection when filter/tab changes
  useEffect(() => {
    setSelectedProductIds(new Set());
  }, [inventoryViewFilter, inventoryCategoryFilter]);

  const adminMetrics = useMemo(() => {
    const grossRevenue = allOrders.reduce((s, o) => s + (o.totalAmountKes || 0), 0);
    const avgOrderValue = allOrders.length > 0 ? Math.round(grossRevenue / allOrders.length) : 0;
    const confirmedCount = allOrders.filter((o) => o.status === 'confirmed').length;
    const dispatchedCount = allOrders.filter((o) => o.status === 'dispatched').length;
    const completedCount = allOrders.filter((o) => o.status === 'completed').length;
    const lipaCount = allOrders.filter((o) => o.settlementMode === 'lipa-pole-pole').length;

    const totalYardUnits = activeCatalogProducts.reduce((s, p) => s + p.stockCount, 0);
    const totalYardValuation = activeCatalogProducts.reduce(
      (s, p) => s + p.price * p.stockCount,
      0
    );
    const lowStockItems = activeCatalogProducts.filter((p) => p.inStock && p.stockCount <= 3);
    const outOfStockItems = activeCatalogProducts.filter((p) => !p.inStock || p.stockCount === 0);

    const divisionBreakdown = CATEGORIES_CONFIG.filter((c) => c.id !== 'all').map((cat) => {
      const items = activeCatalogProducts.filter((p) => p.category === cat.id);
      const units = items.reduce((s, p) => s + p.stockCount, 0);
      const valuation = items.reduce((s, p) => s + p.price * p.stockCount, 0);
      return {
        id: cat.id,
        label: cat.shortLabel,
        skuCount: items.length,
        units,
        valuation,
        thumbnail: items[0]?.image,
      };
    });

    const paymentBreakdown = [
      { key: 'mpesa', label: 'M-Pesa STK / Paybill' },
      { key: 'bank-wire', label: 'Bank RTGS / EFT' },
      { key: 'lpo-credit', label: 'Corporate LPO' },
      { key: 'depot-pay', label: 'Nairobi Depot Settlement' },
    ].map((pm) => {
      const matched = allOrders.filter((o) => o.paymentMethod === pm.key);
      return {
        ...pm,
        count: matched.length,
        amount: matched.reduce((s, o) => s + (o.totalAmountKes || 0), 0),
      };
    });

    return {
      grossRevenue,
      avgOrderValue,
      confirmedCount,
      dispatchedCount,
      completedCount,
      lipaCount,
      totalYardUnits,
      totalYardValuation,
      lowStockItems,
      outOfStockItems,
      divisionBreakdown,
      paymentBreakdown,
    };
  }, [allOrders, activeCatalogProducts]);

  const customerDirectory = useMemo(() => {
    const map = new Map<
      string,
      {
        userId: string;
        companyName: string;
        orderCount: number;
        totalSpendKes: number;
        lastCounty: string;
        usesLipa: boolean;
        usesLpo: boolean;
      }
    >();
    for (const ord of allOrders) {
      const existing = map.get(ord.userId);
      if (!existing) {
        map.set(ord.userId, {
          userId: ord.userId,
          companyName: ord.companyName || 'Verified Workshop Client',
          orderCount: 1,
          totalSpendKes: ord.totalAmountKes || 0,
          lastCounty: ord.countyId,
          usesLipa: ord.settlementMode === 'lipa-pole-pole',
          usesLpo: ord.paymentMethod === 'lpo-credit',
        });
      } else {
        existing.orderCount += 1;
        existing.totalSpendKes += ord.totalAmountKes || 0;
        if (ord.companyName && existing.companyName === 'Verified Workshop Client') {
          existing.companyName = ord.companyName;
        }
        if (ord.settlementMode === 'lipa-pole-pole') existing.usesLipa = true;
        if (ord.paymentMethod === 'lpo-credit') existing.usesLpo = true;
      }
    }
    return Array.from(map.values()).sort((a, b) => b.totalSpendKes - a.totalSpendKes);
  }, [allOrders]);

  if (!user && !isTempStaff) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileSaved(false);
    try {
      await updateWorkshopDetails({
        displayName,
        workshopName,
        phone,
        kraPin,
        address,
        preferredCountyId,
      });
      setProfileSaved(true);
      showToast('success', 'Workshop profile saved and synced to Checkout.');
      window.setTimeout(() => setProfileSaved(false), 2600);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAdvanceStatus = async (
    order: UserOrderRecord,
    nextStatus: 'confirmed' | 'dispatched' | 'completed'
  ) => {
    setUpdatingOrderKey(`${order.userId}:${order.orderId}`);
    try {
      const result = await adminUpdateOrderStatus(order.userId, order.orderId, nextStatus, {
        etimsControlNumber: order.etimsControlNumber,
        countyName: order.countyId,
        totalAmountKes: order.totalAmountKes,
        itemsSummary: order.itemsSummary,
      });
      if (result.emailSent) {
        showToast('success', `Order ${order.orderId} marked ${nextStatus} · Customer email sent.`);
      } else if (result.emailReason) {
        showToast(
          'success',
          `Order ${order.orderId} marked ${nextStatus} · ${result.emailReason}`
        );
      } else {
        showToast('success', `Order ${order.orderId} marked ${nextStatus}.`);
      }

      if (
        inspectorTarget?.kind === 'order' &&
        inspectorTarget.order.orderId === order.orderId
      ) {
        setInspectorTarget({
          kind: 'order',
          order: { ...order, status: nextStatus },
        });
      }
    } catch {
      showToast('error', `Failed to update status for order ${order.orderId}.`);
    } finally {
      setUpdatingOrderKey(null);
    }
  };

  const openOrderInspector = async (order: UserOrderRecord) => {
    setInspectorTarget({ kind: 'order', order });
    if (buyerDetailsMap[order.userId]) return;
    setLoadingBuyerUid(order.userId);
    try {
      const details = await loadBuyerDetailsForAdmin(order.userId);
      setBuyerDetailsMap((prev) => ({ ...prev, [order.userId]: details }));
    } catch {
      showToast('error', 'Unable to load customer dispatch details.');
    } finally {
      setLoadingBuyerUid(null);
    }
  };

  const handleLoadCustomerRecord = async (targetUserId: string) => {
    if (buyerDetailsMap[targetUserId]) return;
    setLoadingBuyerUid(targetUserId);
    try {
      const details = await loadBuyerDetailsForAdmin(targetUserId);
      setBuyerDetailsMap((prev) => ({ ...prev, [targetUserId]: details }));
    } catch {
      showToast('error', 'Unable to load customer contact details.');
    } finally {
      setLoadingBuyerUid(null);
    }
  };

  const handleQuickStockStep = async (item: Product, delta: number) => {
    setIsSavingInventory(true);
    try {
      const nextStock = Math.max(0, Math.min(10_000, item.stockCount + delta));
      const res = await saveCatalogOverride({
        productId: item.id,
        priceKes: item.price,
        stockCount: nextStock,
        inStock: nextStock > 0,
      });
      if (res.ok) {
        showToast('success', `Updated ${item.sku} yard stock to ${nextStock} units.`);
      } else {
        showToast('error', res.error || 'Failed to adjust stock.');
      }
    } finally {
      setIsSavingInventory(false);
    }
  };

  const handleSaveDrawerOverride = async (input: {
    productId: string;
    priceKes: number;
    stockCount: number;
    inStock: boolean;
    image?: string | null;
  }) => {
    setIsSavingInventory(true);
    try {
      const res = await saveCatalogOverride(input);
      if (res.ok) {
        showToast('success', `Live catalog changes published for ${input.productId}.`);
      } else if (res.error) {
        showToast('error', res.error);
      }
      return res;
    } finally {
      setIsSavingInventory(false);
    }
  };

  const handleRevertPhotoOverride = async (item: Product) => {
    setIsSavingInventory(true);
    try {
      const res = await saveCatalogOverride({
        productId: item.id,
        priceKes: item.price,
        stockCount: item.stockCount,
        inStock: item.inStock,
        image: null,
      });
      if (res.ok) {
        showToast('success', `Reverted ${item.sku} photo back to default catalog image.`);
        const baseProduct = PRODUCTS.find((p) => p.id === item.id);
        if (baseProduct && inspectorTarget?.kind === 'product') {
          setInspectorTarget({
            kind: 'product',
            product: { ...inspectorTarget.product, image: baseProduct.image },
          });
        }
      } else {
        showToast('error', res.error || 'Failed to revert photo override.');
      }
    } finally {
      setIsSavingInventory(false);
    }
  };

  const handleResetOverride = async (productId: string) => {
    setIsSavingInventory(true);
    try {
      const res = await clearCatalogOverride(productId);
      if (res.ok) {
        showToast('success', `Reverted ${productId} to default catalog price and stock.`);
      } else {
        showToast('error', res.error || 'Failed to revert override.');
      }
    } finally {
      setIsSavingInventory(false);
    }
  };

  const handleRemoveOrArchiveItem = async (item: Product) => {
    setIsSavingInventory(true);
    try {
      const isCustom = customProductIds.has(item.id);
      if (isCustom) {
        const res = await deleteCatalogProduct(item.id);
        if (res.ok) {
          showToast('success', `Removed custom equipment ${item.sku} from catalog.`);
          setConfirmRemoveId(null);
        } else {
          showToast('error', res.error || 'Failed to delete equipment.');
        }
      } else {
        const res = await setProductArchived(item, true);
        if (res.ok) {
          showToast(
            'success',
            `Archived ${item.sku}. You can restore it anytime under the Archived tab.`
          );
          setConfirmRemoveId(null);
        } else {
          showToast('error', res.error || 'Failed to archive equipment.');
        }
      }
    } finally {
      setIsSavingInventory(false);
    }
  };

  const handleRestoreArchived = async (item: Product) => {
    setIsSavingInventory(true);
    try {
      const res = await setProductArchived(item, false);
      if (res.ok) {
        showToast('success', `Restored ${item.sku} (${item.name}) to the live storefront.`);
      } else {
        showToast('error', res.error || 'Failed to restore equipment.');
      }
    } finally {
      setIsSavingInventory(false);
    }
  };

  const handleSaveEquipmentModal = async (
    input: CreateCatalogProductInput,
    existingId?: string
  ) => {
    if (existingId) {
      const res = await updateCatalogProduct(existingId, input);
      if (res.ok) {
        showToast('success', `Updated catalog machine ${input.sku} (${input.name}).`);
      }
      return res;
    }
    const res = await createCatalogProduct(input);
    if (res.ok) {
      showToast('success', `Published ${input.sku} (${input.name}) to the live storefront.`);
      setInventoryViewFilter('active');
    }
    return res;
  };

  // Bulk Inventory handlers
  const toggleSelectProduct = (id: string) => {
    setSelectedProductIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allVisibleSelected =
    filteredInventory.length > 0 &&
    filteredInventory.every((item) => selectedProductIds.has(item.id));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedProductIds(new Set());
    } else {
      setSelectedProductIds(new Set(filteredInventory.map((p) => p.id)));
    }
  };

  const handleBulkAdjustStock = async (mode: 'add5' | 'zero') => {
    const targets = filteredInventory.filter((item) => selectedProductIds.has(item.id));
    if (targets.length === 0) return;
    setIsSavingInventory(true);
    try {
      let updated = 0;
      for (const item of targets) {
        const nextStock =
          mode === 'zero' ? 0 : Math.min(10_000, item.stockCount + 5);
        const res = await saveCatalogOverride({
          productId: item.id,
          priceKes: item.price,
          stockCount: nextStock,
          inStock: nextStock > 0,
        });
        if (res.ok) updated += 1;
      }
      showToast(
        'success',
        mode === 'zero'
          ? `Marked ${updated} machines as out of stock.`
          : `Added +5 units to ${updated} selected machines.`
      );
      setSelectedProductIds(new Set());
    } finally {
      setIsSavingInventory(false);
    }
  };

  const handleExportSelectedCsv = () => {
    const targets = filteredInventory.filter((item) => selectedProductIds.has(item.id));
    if (targets.length === 0) return;
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(
      `haosail-selected-inventory-${dateStamp}.csv`,
      ['SKU', 'Machine Name', 'Division', 'Price KES', 'Yard Stock', 'Status'],
      targets.map((item) => [
        item.sku,
        item.name,
        item.categoryLabel,
        item.price,
        item.stockCount,
        item.inStock ? 'In Stock' : 'Out of Stock',
      ])
    );
    showToast('success', `Exported ${targets.length} selected machines to CSV.`);
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedItemKey(key);
      window.setTimeout(() => {
        setCopiedItemKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      showToast('error', 'Clipboard permission unavailable in this browser.');
    }
  };

  const handleInviteStaffByEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsInvitingStaff(true);
    try {
      const targetEmail = inviteEmail.trim().toLowerCase();
      const res = await inviteStaffAdmin({
        email: targetEmail,
        staffName: inviteStaffName,
        roleLabel: inviteRoleLabel,
      });
      if (res.ok) {
        showToast(
          'success',
          `Invitation queued for ${targetEmail}. Admin access activates on their next verified sign-in.`
        );
        setInviteEmail('');
        setInviteStaffName('');
      } else {
        showToast('error', res.error || 'Unable to create staff invitation.');
      }
    } finally {
      setIsInvitingStaff(false);
    }
  };

  const handleRevokeStaffInvite = async (inviteId: string, email: string) => {
    const res = await revokeStaffInvite(inviteId);
    if (res.ok) {
      showToast('success', `Revoked pending invitation for ${email}.`);
    } else {
      showToast('error', res.error || 'Unable to revoke invitation.');
    }
  };

  const handleReinviteRevokedStaff = async (
    email: string,
    staffName?: string,
    roleLabel?: string
  ) => {
    const res = await inviteStaffAdmin({ email, staffName, roleLabel });
    if (res.ok) {
      showToast('success', `Re-activated staff invitation for ${email}.`);
    } else {
      showToast('error', res.error || 'Unable to re-invite staff member.');
    }
  };

  const handleRevokeActiveAdmin = async (uid: string, email: string) => {
    const res = await revokeAdminAccess(uid);
    if (res.ok) {
      showToast('success', `Revoked Staff Admin privileges for ${email}.`);
    } else {
      showToast('error', res.error || 'Unable to revoke admin access.');
    }
  };

  const handleGrantAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await grantAdminAccess(
      newAdminUid,
      newAdminEmail,
      newAdminName,
      newAdminRole
    );
    if (res.ok) {
      showToast('success', `Staff admin privileges granted to ${newAdminEmail.trim()}.`);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      setNewAdminRole('');
    } else {
      showToast('error', res.error || 'Unable to grant admin privileges.');
    }
  };

  const handleExportOrdersCsv = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(
      `haosail-orders-${dateStamp}.csv`,
      [
        'Order ID',
        'Status',
        'Company / Workshop',
        'County',
        'Delivery Mode',
        'Settlement',
        'Payment Method',
        'Units',
        'Total KES',
        'eTIMS Control #',
        'Voucher',
        'Items Summary',
      ],
      filteredOrders.map((o) => [
        o.orderId,
        o.status,
        o.companyName || '',
        o.countyId,
        o.deliveryMode,
        o.settlementMode,
        o.paymentMethod || '',
        o.itemCount,
        o.totalAmountKes,
        o.etimsControlNumber || '',
        o.voucherCode || '',
        o.itemsSummary,
      ])
    );
  };

  const handleExportInventoryCsv = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(
      `haosail-inventory-${dateStamp}.csv`,
      [
        'SKU',
        'Machine Name',
        'Category',
        'Price KES',
        'Yard Stock',
        'Status',
        'Source',
        'Free Freight',
        'Weight lbs',
      ],
      allCatalogWithArchived.map((item) => [
        item.sku,
        item.name,
        item.categoryLabel,
        item.price,
        item.stockCount,
        archivedProductIds.has(item.id)
          ? 'Archived'
          : item.inStock
            ? 'In Stock'
            : 'Out of Stock',
        customProductIds.has(item.id) ? 'Custom Added' : 'Factory Catalog',
        item.isFreeFreight ? 'Yes' : 'No',
        item.specs.weightLbs,
      ])
    );
  };

  const navButtonClass = (tab: PortalTab) =>
    `w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
      activeTab === tab
        ? 'bg-gradient-to-r from-[#004B97] to-[#0066CC] text-white font-semibold shadow-[0_6px_22px_rgba(0,75,151,0.42)]'
        : 'text-[#5A606B] dark:text-slate-300 hover:bg-[#ECECE8]/70 dark:hover:bg-white/[0.06] hover:text-[#111315] dark:hover:text-white'
    }`;

  const switchTab = (tab: PortalTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#EEF2F7] dark:bg-[#070B12] text-[#111315] dark:text-[#F3F4F6] overflow-hidden print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="HaoSail User and Admin Portal"
    >
      {/* Top Workspace Bar */}
      <header className="relative z-20 flex h-14 items-center justify-between gap-4 border-b border-white/70 dark:border-white/10 bg-white/80 dark:bg-[#0D131F]/80 backdrop-blur-xl px-4 sm:px-6 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle workspace navigation"
            className="lg:hidden rounded-md border border-[#E2E4E8] dark:border-white/15 p-1.5 text-[#5A606B] dark:text-slate-300 hover:text-[#111315] dark:hover:text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="hidden sm:flex items-center cursor-pointer shrink-0"
            aria-label="Return to catalog"
          >
            <HaoSailLogo className="h-8" variant="full" inverted={isDarkMode} />
          </button>

          <span className="hidden sm:inline text-[#E2E4E8] dark:text-white/15">/</span>

          <div className="flex items-center gap-2 text-xs truncate">
            <span className="text-[#5A606B] dark:text-slate-400 truncate">
              {activeTab.startsWith('admin-') ? 'Admin Console' : 'Workshop Portal'}
            </span>
            <span aria-hidden="true" className="text-[#5A606B] dark:text-slate-500">
              /
            </span>
            <span className="font-semibold text-[#111315] dark:text-white truncate">
              {TAB_LABELS[activeTab]}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsCommandOpen(true)}
            className="hidden md:inline-flex items-center gap-3 rounded-full border border-[#E2E4E8] dark:border-white/15 bg-white/75 dark:bg-white/[0.05] backdrop-blur-md hover:border-[#004B97] dark:hover:border-sky-400 px-4 py-1.5 text-xs text-[#5A606B] dark:text-slate-300 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5 text-[#004B97] dark:text-sky-400" />
            <span>Search operations, orders, SKUs...</span>
            <kbd className="inline-flex items-center gap-0.5 font-mono text-xs text-[#5A606B] dark:text-slate-400 pl-2">
              <Command className="h-3 w-3" />K
            </kbd>
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={onClose}
            className="btn-press btn-nudge-left inline-flex items-center gap-1.5 rounded-md border border-[#E2E4E8] dark:border-white/15 bg-white/75 dark:bg-white/[0.06] backdrop-blur-md hover:border-[#004B97] dark:hover:border-sky-400 px-3 py-1.5 text-xs font-medium text-[#111315] dark:text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 btn-arrow" />
            <span className="hidden sm:inline">Storefront</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              await signOutUser();
              onClose();
            }}
            className="btn-press inline-flex items-center gap-1.5 rounded-md border border-[#E2E4E8] dark:border-white/15 bg-white/75 dark:bg-white/[0.06] backdrop-blur-md hover:border-rose-500 hover:text-rose-600 dark:hover:text-rose-400 px-3 py-1.5 text-xs font-medium text-[#5A606B] dark:text-slate-300 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Left Sidebar + Scrollable Viewport */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Desktop Sidebar & Mobile Slide Drawer */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-14 left-0 z-40 flex w-64 shadow-xl' : 'hidden'
          } relative z-10 lg:static lg:flex lg:w-64 flex-col justify-between border-r border-white/70 dark:border-white/10 bg-white/80 dark:bg-[#0D131F]/80 backdrop-blur-xl p-4 overflow-y-auto shrink-0`}
        >
          <div className="space-y-6">
            {/* Identity Summary */}
            <div className="flex items-center gap-3 pb-4 border-b border-[#E2E4E8]/80 dark:border-white/10">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={accountProfile?.displayName || user.displayName || 'Account avatar'}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 rounded-full border border-[#E2E4E8] dark:border-[#262A33] object-cover shrink-0"
                />
              ) : (
                <div className="h-9 w-9 rounded-full bg-[#004B97] text-white flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  {(
                    accountProfile?.displayName ||
                    user?.displayName ||
                    user?.email ||
                    tempStaffSession?.staffName ||
                    'H'
                  )[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#111315] dark:text-white truncate">
                  {accountProfile?.displayName ||
                    user?.displayName ||
                    tempStaffSession?.staffName ||
                    'Workshop Client'}
                </p>
                <p className="text-xs text-[#5A606B] dark:text-slate-400 truncate">
                  {user?.email || tempStaffSession?.roleLabel || 'Temporary Staff Session'}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[#004B97] dark:text-sky-400">
                  {isBootstrappedAdmin
                    ? 'Root Administrator'
                    : isAdmin
                      ? 'Staff Dispatch Admin'
                      : isTempStaff
                        ? 'Temporary Staff Access'
                        : 'Verified Buyer'}
                </p>
              </div>
            </div>

            {/* Workshop Buyer Section */}
            <div className="space-y-1">
              <div className="px-3 pb-1 text-xs font-semibold text-[#5A606B] dark:text-slate-400">
                Workshop Account
              </div>
              <button
                type="button"
                onClick={() => switchTab('profile')}
                className={navButtonClass('profile')}
              >
                <span className="inline-flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Workshop Profile</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => switchTab('orders')}
                className={navButtonClass('orders')}
              >
                <span className="inline-flex items-center gap-2">
                  <PackageCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>My Orders</span>
                </span>
                <span className="font-mono text-xs tabular-nums opacity-80">
                  {userOrders.length}
                </span>
              </button>
            </div>

            {/* Admin & Staff Operations Section */}
            {isStaffOrAdmin && (
              <div className="space-y-1">
                <div className="px-3 pb-1 text-xs font-semibold text-[#5A606B] dark:text-slate-400">
                  Admin Operations
                </div>
                <button
                  type="button"
                  onClick={() => switchTab('admin-overview')}
                  className={navButtonClass('admin-overview')}
                >
                  <span className="inline-flex items-center gap-2">
                    <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
                    <span>Overview</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('admin-orders')}
                  className={navButtonClass('admin-orders')}
                >
                  <span className="inline-flex items-center gap-2">
                    <ClipboardList className="h-3.5 w-3.5 shrink-0" />
                    <span>Orders &amp; Dispatch</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums opacity-80">
                    {allOrders.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('admin-inventory')}
                  className={navButtonClass('admin-inventory')}
                >
                  <span className="inline-flex items-center gap-2">
                    <Boxes className="h-3.5 w-3.5 shrink-0" />
                    <span>Inventory &amp; Catalog</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums opacity-80">
                    {activeCatalogProducts.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('admin-customers')}
                  className={navButtonClass('admin-customers')}
                >
                  <span className="inline-flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 shrink-0" />
                    <span>Customers &amp; B2B</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums opacity-80">
                    {customerDirectory.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('admin-staff')}
                  className={navButtonClass('admin-staff')}
                >
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>Staff &amp; Access</span>
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="border-t border-[#E2E4E8] dark:border-[#262A33] pt-3 text-xs text-[#5A606B] dark:text-slate-400">
            <div className="font-medium text-[#111315] dark:text-slate-200">
              Nairobi Industrial Yard
            </div>
            <div className="font-mono text-xs opacity-80">
              UID: {(user?.uid || 'temp-staff-session').slice(0, 12)}…
            </div>
          </div>
        </aside>

        {/* Mobile Quick Horizontal Tab Bar */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto border-b border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#141923] px-4 py-2 shrink-0">
            <button
              type="button"
              onClick={() => switchTab('profile')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-[#004B97] text-white'
                  : 'text-[#5A606B] dark:text-slate-300'
              }`}
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => switchTab('orders')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-[#004B97] text-white'
                  : 'text-[#5A606B] dark:text-slate-300'
              }`}
            >
              Orders ({userOrders.length})
            </button>
            {isStaffOrAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => switchTab('admin-overview')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin-overview'
                      ? 'bg-[#004B97] text-white'
                      : 'text-[#5A606B] dark:text-slate-300'
                  }`}
                >
                  Overview
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('admin-orders')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin-orders'
                      ? 'bg-[#004B97] text-white'
                      : 'text-[#5A606B] dark:text-slate-300'
                  }`}
                >
                  Dispatch ({allOrders.length})
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('admin-inventory')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin-inventory'
                      ? 'bg-[#004B97] text-white'
                      : 'text-[#5A606B] dark:text-slate-300'
                  }`}
                >
                  Inventory ({activeCatalogProducts.length})
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('admin-customers')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin-customers'
                      ? 'bg-[#004B97] text-white'
                      : 'text-[#5A606B] dark:text-slate-300'
                  }`}
                >
                  Customers
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('admin-staff')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin-staff'
                      ? 'bg-[#004B97] text-white'
                      : 'text-[#5A606B] dark:text-slate-300'
                  }`}
                >
                  Staff
                </button>
              </>
            )}
          </div>

          {/* Internally Scrollable Main Workspace Content with Ambient Glass Light Field */}
          <main className="relative flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 lg:p-8">
            <div
              className="pointer-events-none fixed inset-0 lg:left-64 top-14 overflow-hidden z-0"
              aria-hidden="true"
            >
              <div className="absolute -top-24 right-8 h-96 w-96 rounded-full bg-[#004B97]/15 dark:bg-[#004B97]/28 blur-3xl" />
              <div className="absolute top-1/3 left-1/4 h-80 w-80 rounded-full bg-sky-400/12 dark:bg-sky-500/16 blur-3xl" />
              <div className="absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-emerald-500/8 dark:bg-emerald-500/12 blur-3xl" />
            </div>
            <div className="relative z-10 mx-auto max-w-6xl space-y-6">
              {/* 1. WORKSHOP PROFILE TAB */}
              {activeTab === 'profile' && (
                <section className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/75 dark:bg-[#111827]/60 backdrop-blur-xl ring-1 ring-inset ring-white/50 dark:ring-white/[0.06] shadow-[0_8px_32px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-6 sm:p-8">
                  <div className="border-b border-[#E2E4E8] dark:border-[#262A33] pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h1 className="font-display text-xl font-bold text-[#111315] dark:text-white">
                        Workshop &amp; Procurement Profile
                      </h1>
                      <p className="mt-1 text-xs text-[#5A606B] dark:text-slate-400">
                        Saved details automatically pre-fill Checkout, KRA eTIMS tax invoices, and Official Quotations.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xs text-[#5A606B] dark:text-slate-400 shrink-0">
                      <span>UID: {(user?.uid || 'temp-staff').slice(0, 10)}…</span>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyText('profile-uid', user?.uid || 'temp-staff-session')
                        }
                        className="inline-flex items-center gap-1 font-semibold text-[#004B97] dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        {copiedItemKey === 'profile-uid' ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-5 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1.5">
                          Contact Person Name *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2.5 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1.5">
                          Company / Workshop Name
                        </label>
                        <input
                          type="text"
                          maxLength={120}
                          value={workshopName}
                          onChange={(e) => setWorkshopName(e.target.value)}
                          placeholder="e.g. Rift Valley Joinery Ltd"
                          className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2.5 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1.5">
                          Safaricom / Contact Phone
                        </label>
                        <input
                          type="tel"
                          maxLength={30}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="07XX XXX XXX"
                          className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2.5 font-mono text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1.5">
                          KRA PIN (For Tax Invoice)
                        </label>
                        <input
                          type="text"
                          maxLength={20}
                          value={kraPin}
                          onChange={(e) => setKraPin(e.target.value)}
                          placeholder="P05XXXXXXXX"
                          className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2.5 font-mono text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1.5">
                          Preferred County Dispatch Hub
                        </label>
                        <select
                          value={preferredCountyId}
                          onChange={(e) => setPreferredCountyId(e.target.value)}
                          className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2.5 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none cursor-pointer"
                        >
                          {KENYAN_COUNTY_HUBS.map((hub) => (
                            <option key={hub.id} value={hub.id}>
                              {hub.county} ({hub.mainTown})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1.5">
                          Street / Industrial Park Landmark
                        </label>
                        <input
                          type="text"
                          maxLength={200}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Plot / Industrial Area Rd"
                          className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2.5 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E2E4E8] dark:border-[#262A33]">
                      <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        {profileSaved && (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Saved to cloud account &amp; synced to Checkout</span>
                          </>
                        )}
                      </span>
                      <button
                        type="submit"
                        disabled={isSavingProfile}
                        className="btn-press rounded-md bg-[#004B97] hover:bg-[#003B78] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                      >
                        {isSavingProfile ? 'Saving...' : 'Save Workshop Details'}
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {/* 2. MY ORDERS TAB */}
              {activeTab === 'orders' && (
                <section className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/75 dark:bg-[#111827]/60 backdrop-blur-xl ring-1 ring-inset ring-white/50 dark:ring-white/[0.06] shadow-[0_8px_32px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-6 sm:p-8">
                  <div className="border-b border-[#E2E4E8] dark:border-[#262A33] pb-4 mb-5 flex items-center justify-between">
                    <div>
                      <h1 className="font-display text-xl font-bold text-[#111315] dark:text-white">
                        My Procurement Orders
                      </h1>
                      <p className="mt-1 text-xs text-[#5A606B] dark:text-slate-400">
                        Live dispatch progress and KRA eTIMS records linked to your verified account.
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#5A606B] dark:text-slate-400 tabular-nums">
                      {userOrders.length} {userOrders.length === 1 ? 'order' : 'orders'}
                    </span>
                  </div>

                  {userOrders.length === 0 ? (
                    <div className="py-12 text-center text-xs text-[#5A606B] dark:text-slate-400">
                      <PackageCheck className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600 mb-2.5" />
                      <p className="font-semibold text-sm text-[#111315] dark:text-white">
                        No procurement orders recorded yet
                      </p>
                      <p className="mt-1 max-w-md mx-auto">
                        Orders placed at Checkout while signed in appear here automatically with live dispatch updates.
                      </p>
                      <button
                        type="button"
                        onClick={onClose}
                        className="btn-press mt-4 rounded-md bg-[#004B97] hover:bg-[#003B78] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        Browse Machinery Catalog
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E2E4E8] dark:divide-[#262A33] border border-[#E2E4E8] dark:border-[#262A33] rounded-md">
                      {userOrders.map((order) => (
                        <div key={order.orderId} className="p-4 text-xs space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 font-mono">
                              <span className="font-bold text-[#004B97] dark:text-sky-400">
                                {order.orderId}
                              </span>
                              {order.etimsControlNumber && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#5A606B] dark:text-slate-400">
                                    eTIMS: {order.etimsControlNumber}
                                  </span>
                                </>
                              )}
                            </div>
                            <span
                              className={`font-mono text-xs capitalize font-semibold ${
                                order.status === 'completed'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : order.status === 'dispatched'
                                    ? 'text-amber-700 dark:text-amber-300'
                                    : 'text-[#004B97] dark:text-sky-400'
                              }`}
                            >
                              {order.status}
                            </span>
                          </div>
                          <p className="font-medium text-[#111315] dark:text-white">
                            {order.itemsSummary}
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#5A606B] dark:text-slate-400 tabular-nums">
                            <span>
                              {order.itemCount} {order.itemCount === 1 ? 'unit' : 'units'} · {order.countyId} · {order.deliveryMode} · {order.settlementMode}
                            </span>
                            <span className="font-bold text-sm text-[#111315] dark:text-white">
                              {formatKSh(order.totalAmountKes)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* 3. ADMIN OVERVIEW DASHBOARD */}
              {isStaffOrAdmin && activeTab === 'admin-overview' && (
                <div className="space-y-6">
                  {/* HaoSail Theme Frosted Glass Hero Header Banner */}
                  <div className="relative overflow-hidden rounded-2xl border border-white/80 dark:border-white/12 bg-white/70 dark:bg-[#0F172A]/65 backdrop-blur-xl ring-1 ring-inset ring-white/60 dark:ring-white/10 shadow-[0_12px_40px_rgba(0,75,151,0.09)] dark:shadow-[0_16px_48px_rgba(0,0,0,0.55)]">
                    <img
                      src={HERO_IMAGE_PATH}
                      alt="HaoSail industrial workshop floor"
                      referrerPolicy="no-referrer"
                      className="pointer-events-none absolute inset-y-0 right-0 h-full w-full sm:w-3/5 object-cover opacity-25 dark:opacity-45"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/88 to-white/55 dark:from-[#0A101E]/95 dark:via-[#0E182D]/85 dark:to-[#0A101E]/35" />

                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-7">
                      <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111315] dark:text-white">
                          Operations Overview
                        </h1>
                        <p className="mt-1 text-xs sm:text-sm text-[#5A606B] dark:text-slate-300">
                          Live dispatch throughput, order revenue, and Nairobi yard stock health at a glance.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCustomProduct(null);
                            setIsEquipmentModalOpen(true);
                          }}
                          className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#004B97] to-[#0066CC] hover:from-[#003B78] hover:to-[#0052A3] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_22px_rgba(0,75,151,0.42)] cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Equipment</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => switchTab('admin-orders')}
                          className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[#E2E4E8] dark:border-white/15 bg-white/80 dark:bg-white/[0.08] backdrop-blur-md hover:border-[#004B97] dark:hover:border-sky-400 px-4 py-2.5 text-xs font-medium text-[#111315] dark:text-white cursor-pointer whitespace-nowrap"
                        >
                          <span>Dispatch Queue</span>
                          <span className="font-mono text-xs font-semibold text-[#004B97] dark:text-sky-400 tabular-nums">
                            ({adminMetrics.confirmedCount})
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 4 Frosted Glass Bento KPI Cards (HaoSail Palette) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {/* Card 1: HaoSail Cobalt Blue Glass */}
                    <div className="relative overflow-hidden rounded-2xl border border-[#004B97]/20 dark:border-sky-400/25 bg-gradient-to-br from-[#EFF6FF]/85 via-white/75 to-[#DBEAFE]/80 dark:from-[#0E2F6B]/60 dark:via-[#0F1B36]/70 dark:to-[#081226]/85 backdrop-blur-xl ring-1 ring-inset ring-white/70 dark:ring-white/12 shadow-[0_10px_34px_rgba(0,75,151,0.1)] dark:shadow-[0_14px_38px_rgba(0,75,151,0.28)] p-5 flex flex-col justify-between min-h-[152px]">
                      <svg
                        viewBox="0 0 280 64"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute bottom-0 left-0 w-full h-14 text-[#004B97] dark:text-sky-400"
                        aria-hidden="true"
                      >
                        <path
                          d="M0,44 C65,14 150,58 280,22 L280,64 L0,64 Z"
                          fill="currentColor"
                          fillOpacity="0.18"
                        />
                        <path
                          d="M0,44 C65,14 150,58 280,22"
                          fill="none"
                          stroke="currentColor"
                          strokeOpacity="0.45"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <div className="relative z-10 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#004B97] to-[#0066CC] text-white shadow-[0_4px_16px_rgba(0,75,151,0.45)] shrink-0">
                          <TrendingUp className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">
                          Gross Order Volume
                        </span>
                      </div>
                      <div className="relative z-10 mt-3 font-mono text-2xl font-bold tracking-tight text-[#111315] dark:text-white tabular-nums">
                        {formatKSh(adminMetrics.grossRevenue)}
                      </div>
                      <div className="relative z-10 mt-1 font-mono text-xs text-[#475569] dark:text-sky-200/85 tabular-nums">
                        {allOrders.length} orders · Avg {formatKSh(adminMetrics.avgOrderValue)}
                      </div>
                    </div>

                    {/* Card 2: Steel Sky / Cyan Glass */}
                    <div className="relative overflow-hidden rounded-2xl border border-sky-600/20 dark:border-cyan-400/25 bg-gradient-to-br from-[#ECFEFF]/85 via-white/75 to-[#CFFAFE]/75 dark:from-[#0B364B]/60 dark:via-[#0E2133]/70 dark:to-[#081523]/85 backdrop-blur-xl ring-1 ring-inset ring-white/70 dark:ring-white/12 shadow-[0_10px_34px_rgba(2,132,199,0.1)] dark:shadow-[0_14px_38px_rgba(14,165,233,0.22)] p-5 flex flex-col justify-between min-h-[152px]">
                      <svg
                        viewBox="0 0 280 64"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute bottom-0 left-0 w-full h-14 text-sky-600 dark:text-cyan-400"
                        aria-hidden="true"
                      >
                        <path
                          d="M0,38 C85,60 175,10 280,32 L280,64 L0,64 Z"
                          fill="currentColor"
                          fillOpacity="0.18"
                        />
                        <path
                          d="M0,38 C85,60 175,10 280,32"
                          fill="none"
                          stroke="currentColor"
                          strokeOpacity="0.45"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <div className="relative z-10 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-[0_4px_16px_rgba(14,165,233,0.45)] shrink-0">
                          <Truck className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">
                          Dispatch Pipeline
                        </span>
                      </div>
                      <div className="relative z-10 mt-3 font-mono text-2xl font-bold tracking-tight text-[#0369A1] dark:text-cyan-300 tabular-nums">
                        {adminMetrics.confirmedCount} Pending
                      </div>
                      <div className="relative z-10 mt-1 font-mono text-xs text-[#475569] dark:text-cyan-100/85 tabular-nums">
                        {adminMetrics.dispatchedCount} in transit · {adminMetrics.completedCount} completed
                      </div>
                    </div>

                    {/* Card 3: Industrial Amber Glass */}
                    <div className="relative overflow-hidden rounded-2xl border border-amber-600/20 dark:border-amber-400/25 bg-gradient-to-br from-[#FFFBEB]/85 via-white/75 to-[#FEF3C7]/75 dark:from-[#472A0B]/60 dark:via-[#261B12]/70 dark:to-[#17110B]/85 backdrop-blur-xl ring-1 ring-inset ring-white/70 dark:ring-white/12 shadow-[0_10px_34px_rgba(217,119,6,0.1)] dark:shadow-[0_14px_38px_rgba(217,119,6,0.2)] p-5 flex flex-col justify-between min-h-[152px]">
                      <svg
                        viewBox="0 0 280 64"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute bottom-0 left-0 w-full h-14 text-amber-500 dark:text-amber-400"
                        aria-hidden="true"
                      >
                        <path
                          d="M0,48 C90,18 190,52 280,22 L280,64 L0,64 Z"
                          fill="currentColor"
                          fillOpacity="0.18"
                        />
                        <path
                          d="M0,48 C90,18 190,52 280,22"
                          fill="none"
                          stroke="currentColor"
                          strokeOpacity="0.45"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <div className="relative z-10 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-[0_4px_16px_rgba(217,119,6,0.45)] shrink-0">
                          <Package className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">
                          Active Catalog SKUs
                        </span>
                      </div>
                      <div className="relative z-10 mt-3 font-mono text-2xl font-bold tracking-tight text-[#111315] dark:text-white tabular-nums">
                        {activeCatalogProducts.length} Models
                      </div>
                      <div className="relative z-10 mt-1 font-mono text-xs text-amber-700 dark:text-amber-300 tabular-nums">
                        {adminMetrics.lowStockItems.length} low stock · {adminMetrics.outOfStockItems.length} out of stock
                      </div>
                    </div>

                    {/* Card 4: Emerald Green Glass */}
                    <div className="relative overflow-hidden rounded-2xl border border-emerald-600/20 dark:border-emerald-400/25 bg-gradient-to-br from-[#ECFDF5]/85 via-white/75 to-[#D1FAE5]/75 dark:from-[#0B3B2B]/60 dark:via-[#0E241E]/70 dark:to-[#081713]/85 backdrop-blur-xl ring-1 ring-inset ring-white/70 dark:ring-white/12 shadow-[0_10px_34px_rgba(5,150,105,0.1)] dark:shadow-[0_14px_38px_rgba(16,185,129,0.2)] p-5 flex flex-col justify-between min-h-[152px]">
                      <svg
                        viewBox="0 0 280 64"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute bottom-0 left-0 w-full h-14 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      >
                        <path
                          d="M0,42 C85,14 185,54 280,24 L280,64 L0,64 Z"
                          fill="currentColor"
                          fillOpacity="0.18"
                        />
                        <path
                          d="M0,42 C85,14 185,54 280,24"
                          fill="none"
                          stroke="currentColor"
                          strokeOpacity="0.45"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <div className="relative z-10 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-[0_4px_16px_rgba(16,185,129,0.45)] shrink-0">
                          <Boxes className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">
                          Yard Inventory Valuation
                        </span>
                      </div>
                      <div className="relative z-10 mt-3 font-mono text-2xl font-bold tracking-tight text-[#111315] dark:text-white tabular-nums">
                        {formatKSh(adminMetrics.totalYardValuation)}
                      </div>
                      <div className="relative z-10 mt-1 font-mono text-xs text-emerald-700 dark:text-emerald-300 tabular-nums">
                        {adminMetrics.totalYardUnits.toLocaleString()} ready units · {archivedProductIds.size} archived
                      </div>
                    </div>
                  </div>

                  {/* Dispatch Throughput Bar */}
                  <DispatchPipelineBar
                    confirmed={adminMetrics.confirmedCount}
                    dispatched={adminMetrics.dispatchedCount}
                    completed={adminMetrics.completedCount}
                    onFilterStatus={(st) => {
                      setOrderStatusFilter(st);
                      switchTab('admin-orders');
                    }}
                  />

                  {/* Interactive Frosted Glass Charts: Division Valuation & Payment Donut */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 rounded-2xl border border-white/80 dark:border-white/10 bg-white/75 dark:bg-[#111827]/60 backdrop-blur-xl ring-1 ring-inset ring-white/50 dark:ring-white/[0.06] shadow-[0_8px_32px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-5">
                      <DivisionValuationChart
                        divisions={adminMetrics.divisionBreakdown}
                        totalValuation={adminMetrics.totalYardValuation}
                        onSelectDivision={(divisionId) => {
                          setInventoryCategoryFilter(divisionId);
                          setInventoryViewFilter('active');
                          switchTab('admin-inventory');
                        }}
                      />
                    </div>

                    <div className="lg:col-span-5 rounded-2xl border border-white/80 dark:border-white/10 bg-white/75 dark:bg-[#111827]/60 backdrop-blur-xl ring-1 ring-inset ring-white/50 dark:ring-white/[0.06] shadow-[0_8px_32px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-5">
                      <PaymentMixDonut
                        payments={adminMetrics.paymentBreakdown}
                        totalOrders={allOrders.length}
                        lipaCount={adminMetrics.lipaCount}
                        onViewOrders={() => switchTab('admin-orders')}
                      />
                    </div>
                  </div>

                  {/* Low-Stock Watchlist (Glass Card) */}
                  <div className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/75 dark:bg-[#111827]/60 backdrop-blur-xl ring-1 ring-inset ring-white/50 dark:ring-white/[0.06] shadow-[0_8px_32px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-5">
                    <div className="flex items-center justify-between border-b border-[#E2E4E8]/80 dark:border-white/10 pb-3.5 mb-3">
                      <h2 className="font-display text-base font-bold text-[#111315] dark:text-white">
                        Low-Stock &amp; Replenishment Watchlist (3 Units or Less)
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setInventoryViewFilter('low-stock');
                          switchTab('admin-inventory');
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#004B97] dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        <span>Open Inventory Manager</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {adminMetrics.lowStockItems.length === 0 &&
                    adminMetrics.outOfStockItems.length === 0 ? (
                      <p className="py-4 text-xs text-[#5A606B] dark:text-slate-400">
                        All active catalog machines hold healthy yard stock (&gt; 3 units).
                      </p>
                    ) : (
                      <div className="divide-y divide-[#E2E4E8]/70 dark:divide-white/10 text-xs">
                        {[...adminMetrics.outOfStockItems, ...adminMetrics.lowStockItems]
                          .slice(0, 6)
                          .map((item) => (
                            <div
                              key={item.id}
                              className="py-3 flex flex-wrap items-center justify-between gap-3"
                            >
                              <div className="min-w-0 flex items-center gap-3">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  referrerPolicy="no-referrer"
                                  className="h-9 w-11 rounded-md border border-[#E2E4E8] dark:border-white/15 object-cover bg-[#ECECE8] dark:bg-[#0D111A] shrink-0"
                                />
                                <div className="min-w-0 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                  <span className="rounded-md border border-[#004B97]/25 dark:border-sky-400/30 bg-[#004B97]/10 dark:bg-[#004B97]/35 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#004B97] dark:text-sky-300 shrink-0">
                                    {item.sku}
                                  </span>
                                  <span className="font-medium text-[#111315] dark:text-white truncate">
                                    {item.name}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2.5 shrink-0">
                                <span
                                  className={`font-mono text-xs font-semibold tabular-nums ${
                                    item.stockCount === 0
                                      ? 'text-rose-600 dark:text-rose-400'
                                      : 'text-amber-700 dark:text-amber-300'
                                  }`}
                                >
                                  {item.stockCount === 0
                                    ? 'Out of stock'
                                    : `${item.stockCount} left`}
                                </span>
                                <button
                                  type="button"
                                  disabled={isSavingInventory}
                                  onClick={() => void handleQuickStockStep(item, 5)}
                                  className="rounded-md border border-[#E2E4E8] dark:border-white/15 bg-white/75 dark:bg-white/[0.06] backdrop-blur-md hover:border-[#004B97] dark:hover:border-sky-400 px-2.5 py-1.5 font-mono text-xs font-semibold text-[#111315] dark:text-white cursor-pointer"
                                >
                                  +5 Units
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setInspectorTarget({ kind: 'product', product: item })}
                                  className="rounded-md border border-[#E2E4E8] dark:border-white/15 bg-white/75 dark:bg-white/[0.06] backdrop-blur-md hover:border-[#004B97] dark:hover:border-sky-400 px-2.5 py-1.5 text-xs font-medium text-[#111315] dark:text-white cursor-pointer"
                                >
                                  Inspect
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 4. ADMIN ORDERS & DISPATCH CONSOLE (LIST + KANBAN BOARD) */}
              {isStaffOrAdmin && activeTab === 'admin-orders' && (
                <section className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/75 dark:bg-[#111827]/60 backdrop-blur-xl ring-1 ring-inset ring-white/50 dark:ring-white/[0.06] shadow-[0_8px_32px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-5 sm:p-6 space-y-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#E2E4E8] dark:border-[#262A33] pb-4">
                    <div>
                      <h1 className="font-display text-xl font-bold text-[#111315] dark:text-white">
                        Orders &amp; Dispatch Queue
                      </h1>
                      <p className="mt-0.5 text-xs text-[#5A606B] dark:text-slate-400">
                        Inspect buyer KRA details in the slide-over drawer, switch between List and Dispatch Board, and send status updates.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {/* List vs Kanban Toggle */}
                      <div className="inline-flex items-center rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] p-0.5">
                        <button
                          type="button"
                          onClick={() => setOrderViewMode('list')}
                          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                            orderViewMode === 'list'
                              ? 'bg-white dark:bg-[#1C2029] text-[#004B97] dark:text-white shadow-xs font-semibold'
                              : 'text-[#5A606B] dark:text-slate-400 hover:text-[#111315] dark:hover:text-white'
                          }`}
                        >
                          <LayoutList className="h-3.5 w-3.5" />
                          <span>List</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setOrderViewMode('board')}
                          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                            orderViewMode === 'board'
                              ? 'bg-white dark:bg-[#1C2029] text-[#004B97] dark:text-white shadow-xs font-semibold'
                              : 'text-[#5A606B] dark:text-slate-400 hover:text-[#111315] dark:hover:text-white'
                          }`}
                        >
                          <Columns3 className="h-3.5 w-3.5" />
                          <span>Board</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={handleExportOrdersCsv}
                        disabled={filteredOrders.length === 0}
                        className="btn-press inline-flex items-center gap-1.5 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#1C2029] hover:border-[#004B97] px-3.5 py-2 text-xs font-medium text-[#111315] dark:text-white cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Export CSV ({filteredOrders.length})</span>
                      </button>
                    </div>
                  </div>

                  {/* Filter & Search Bar */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
                    {orderViewMode === 'list' ? (
                      <div className="flex items-center gap-1 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] p-1 overflow-x-auto">
                        {(['all', 'confirmed', 'dispatched', 'completed'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setOrderStatusFilter(st)}
                            className={`rounded px-3 py-1 font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                              orderStatusFilter === st
                                ? 'bg-white dark:bg-[#1C2029] text-[#004B97] dark:text-white shadow-xs font-semibold'
                                : 'text-[#5A606B] dark:text-slate-400 hover:text-[#111315] dark:hover:text-white'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-xs text-[#5A606B] dark:text-slate-400">
                        Showing all 3 dispatch stages side by side
                      </div>
                    )}

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                      <div className="relative flex-1 sm:w-64">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5A606B]" />
                        <input
                          type="search"
                          value={orderSearch}
                          onChange={(e) => setOrderSearch(e.target.value)}
                          placeholder="Search order ID, workshop, county..."
                          className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] pl-8 pr-3 py-1.5 text-xs text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                        />
                      </div>

                      <select
                        value={orderPaymentFilter}
                        onChange={(e) => setOrderPaymentFilter(e.target.value)}
                        className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-2.5 py-1.5 text-xs text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none cursor-pointer"
                      >
                        <option value="all">All Payment Channels</option>
                        <option value="mpesa">M-Pesa STK / Paybill</option>
                        <option value="bank-wire">Bank RTGS / EFT</option>
                        <option value="lpo-credit">Corporate LPO</option>
                        <option value="depot-pay">Depot Pay</option>
                        <option value="lipa-pole-pole">Lipa Pole Pole Only</option>
                      </select>
                    </div>
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="py-12 text-center text-xs text-[#5A606B] dark:text-slate-400 border border-dashed border-[#E2E4E8] dark:border-[#262A33] rounded-md">
                      <PackageCheck className="mx-auto h-7 w-7 text-slate-300 dark:text-slate-600 mb-2" />
                      <p className="font-semibold text-sm text-[#111315] dark:text-white">
                        No matching orders found
                      </p>
                      <p className="mt-1">
                        Adjust search or payment filters, or wait for new verified customer checkouts.
                      </p>
                    </div>
                  ) : orderViewMode === 'board' ? (
                    /* KANBAN DISPATCH BOARD */
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
                      {(
                        [
                          {
                            id: 'confirmed',
                            label: 'Confirmed',
                            accent: 'text-[#004B97] dark:text-sky-400',
                          },
                          {
                            id: 'dispatched',
                            label: 'Dispatched',
                            accent: 'text-amber-700 dark:text-amber-300',
                          },
                          {
                            id: 'completed',
                            label: 'Completed',
                            accent: 'text-emerald-700 dark:text-emerald-400',
                          },
                        ] as const
                      ).map((col) => {
                        const colOrders = allOrders.filter((ord) => {
                          if (ord.status !== col.id) return false;
                          if (orderPaymentFilter !== 'all') {
                            if (
                              orderPaymentFilter === 'lipa-pole-pole' &&
                              ord.settlementMode !== 'lipa-pole-pole'
                            ) {
                              return false;
                            }
                            if (
                              orderPaymentFilter !== 'lipa-pole-pole' &&
                              ord.paymentMethod !== orderPaymentFilter
                            ) {
                              return false;
                            }
                          }
                          const q = orderSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            ord.orderId.toLowerCase().includes(q) ||
                            (ord.companyName || '').toLowerCase().includes(q) ||
                            ord.countyId.toLowerCase().includes(q) ||
                            ord.itemsSummary.toLowerCase().includes(q)
                          );
                        });

                        return (
                          <div
                            key={col.id}
                            className="rounded-lg border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#0D0F12] p-3.5 space-y-3"
                          >
                            <div className="flex items-center justify-between px-1">
                              <span className={`font-display text-sm font-bold ${col.accent}`}>
                                {col.label}
                              </span>
                              <span className="font-mono text-xs font-semibold text-[#5A606B] dark:text-slate-400 tabular-nums">
                                {colOrders.length}
                              </span>
                            </div>

                            {colOrders.length === 0 ? (
                              <div className="rounded-md border border-dashed border-[#E2E4E8] dark:border-[#262A33] py-8 text-center text-xs text-[#5A606B] dark:text-slate-400">
                                No {col.label.toLowerCase()} orders
                              </div>
                            ) : (
                              <div className="space-y-2.5">
                                {colOrders.map((order) => {
                                  const key = `${order.userId}:${order.orderId}`;
                                  const isBusy = updatingOrderKey === key;
                                  return (
                                    <div
                                      key={key}
                                      className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#141923] p-3.5 text-xs space-y-2"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono font-bold text-[#004B97] dark:text-sky-400">
                                          {order.orderId}
                                        </span>
                                        <span className="font-mono font-bold text-[#111315] dark:text-white tabular-nums">
                                          {formatKSh(order.totalAmountKes)}
                                        </span>
                                      </div>

                                      <div className="font-semibold text-[#111315] dark:text-white truncate">
                                        {order.companyName || 'Verified Workshop'}
                                      </div>

                                      <p className="text-xs text-[#5A606B] dark:text-slate-400 line-clamp-2">
                                        {order.itemsSummary}
                                      </p>

                                      <div className="font-mono text-xs text-[#5A606B] dark:text-slate-400 capitalize">
                                        {order.countyId} · {order.itemCount}{' '}
                                        {order.itemCount === 1 ? 'unit' : 'units'}
                                      </div>

                                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E4E8] dark:border-[#262A33]">
                                        <button
                                          type="button"
                                          onClick={() => void openOrderInspector(order)}
                                          className="text-xs font-semibold text-[#004B97] dark:text-sky-400 hover:underline cursor-pointer"
                                        >
                                          Inspect Buyer
                                        </button>

                                        {order.status === 'confirmed' && (
                                          <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() =>
                                              void handleAdvanceStatus(order, 'dispatched')
                                            }
                                            className="rounded border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100 cursor-pointer disabled:opacity-50"
                                          >
                                            Dispatch
                                          </button>
                                        )}

                                        {order.status === 'dispatched' && (
                                          <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() =>
                                              void handleAdvanceStatus(order, 'completed')
                                            }
                                            className="rounded border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
                                          >
                                            Complete
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* LIST / TABLE VIEW */
                    <div className="divide-y divide-[#E2E4E8] dark:divide-[#262A33] border border-[#E2E4E8] dark:border-[#262A33] rounded-md">
                      {filteredOrders.map((order) => {
                        const key = `${order.userId}:${order.orderId}`;
                        const isBusy = updatingOrderKey === key;
                        return (
                          <div
                            key={key}
                            className="p-4 text-xs space-y-2 hover:bg-[#F6F6F4]/60 dark:hover:bg-[#1C2029]/40 transition-colors"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-bold text-[#004B97] dark:text-sky-400">
                                  {order.orderId}
                                </span>
                                {order.companyName && (
                                  <span className="font-medium text-[#111315] dark:text-slate-200">
                                    · {order.companyName}
                                  </span>
                                )}
                                {order.etimsControlNumber && (
                                  <span className="font-mono text-xs text-[#5A606B] dark:text-slate-400">
                                    · {order.etimsControlNumber}
                                  </span>
                                )}
                              </div>
                              <span
                                className={`font-mono text-xs capitalize font-semibold ${
                                  order.status === 'completed'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : order.status === 'dispatched'
                                      ? 'text-amber-700 dark:text-amber-300'
                                      : 'text-[#004B97] dark:text-sky-400'
                                }`}
                              >
                                {order.status}
                              </span>
                            </div>

                            <p className="font-medium text-[#111315] dark:text-white">
                              {order.itemsSummary}
                            </p>

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                              <span className="font-mono text-xs text-[#5A606B] dark:text-slate-400 tabular-nums">
                                {order.itemCount} {order.itemCount === 1 ? 'unit' : 'units'} · {order.countyId} · {order.deliveryMode} · {order.settlementMode}
                                {order.paymentMethod ? ` · ${order.paymentMethod}` : ''} ·{' '}
                                <strong className="text-[#111315] dark:text-white">
                                  {formatKSh(order.totalAmountKes)}
                                </strong>
                              </span>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => void openOrderInspector(order)}
                                  className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#1C2029] px-3 py-1.5 text-xs font-medium text-[#111315] dark:text-slate-200 hover:border-[#004B97] cursor-pointer"
                                >
                                  Inspect &amp; Buyer
                                </button>
                                {order.status === 'confirmed' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleAdvanceStatus(order, 'dispatched')}
                                    className="rounded-md border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100 cursor-pointer disabled:opacity-50"
                                  >
                                    Mark Dispatched
                                  </button>
                                )}
                                {order.status !== 'completed' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleAdvanceStatus(order, 'completed')}
                                    className="rounded-md border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
                                  >
                                    Mark Completed
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* 5. ADMIN INVENTORY & CATALOG CRUD (SLIDE-OVER INSPECTOR + BULK ACTIONS) */}
              {isStaffOrAdmin && activeTab === 'admin-inventory' && (
                <section className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/75 dark:bg-[#111827]/60 backdrop-blur-xl ring-1 ring-inset ring-white/50 dark:ring-white/[0.06] shadow-[0_8px_32px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#E2E4E8] dark:border-[#262A33] pb-4">
                    <div>
                      <h1 className="font-display text-xl font-bold text-[#111315] dark:text-white">
                        Inventory &amp; Catalog Management
                      </h1>
                      <p className="mt-0.5 text-xs text-[#5A606B] dark:text-slate-400">
                        Manage yard stock, inspect or replace machine photos with live card preview, or bulk-update selected SKUs.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleExportInventoryCsv}
                        className="btn-press inline-flex items-center gap-1.5 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#1C2029] hover:border-[#004B97] px-3 py-2 text-xs font-medium text-[#111315] dark:text-white cursor-pointer whitespace-nowrap"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Export CSV</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCustomProduct(null);
                          setIsEquipmentModalOpen(true);
                        }}
                        className="btn-press inline-flex items-center gap-1.5 rounded-md bg-[#004B97] hover:bg-[#003B78] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add New Equipment</span>
                      </button>
                    </div>
                  </div>

                  {/* Inventory Segment Tabs, Division Filter & Search */}
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-1 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] p-1 overflow-x-auto">
                      {[
                        { id: 'active', label: `Active (${activeCatalogProducts.length})` },
                        { id: 'low-stock', label: `Low Stock (${adminMetrics.lowStockItems.length})` },
                        { id: 'out-of-stock', label: `Out of Stock (${adminMetrics.outOfStockItems.length})` },
                        { id: 'custom', label: `Custom (${customProductIds.size})` },
                        { id: 'overrides', label: `Overrides (${Object.keys(overridesMap).length})` },
                        { id: 'archived', label: `Archived (${archivedProductIds.size})` },
                      ].map((seg) => (
                        <button
                          key={seg.id}
                          type="button"
                          onClick={() =>
                            setInventoryViewFilter(seg.id as typeof inventoryViewFilter)
                          }
                          className={`rounded px-2.5 py-1 font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            inventoryViewFilter === seg.id
                              ? 'bg-white dark:bg-[#1C2029] text-[#004B97] dark:text-white shadow-xs font-semibold'
                              : 'text-[#5A606B] dark:text-slate-400 hover:text-[#111315] dark:hover:text-white'
                          }`}
                        >
                          {seg.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                      <select
                        value={inventoryCategoryFilter}
                        onChange={(e) => setInventoryCategoryFilter(e.target.value)}
                        aria-label="Filter by equipment division"
                        className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-2.5 py-1.5 text-xs text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none cursor-pointer"
                      >
                        <option value="all">All Divisions</option>
                        {CATEGORIES_CONFIG.filter((c) => c.id !== 'all').map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.shortLabel}
                          </option>
                        ))}
                      </select>

                      <div className="relative flex-1 sm:w-56">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5A606B]" />
                        <input
                          type="search"
                          value={inventorySearch}
                          onChange={(e) => setInventorySearch(e.target.value)}
                          placeholder="Filter SKU, model..."
                          className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] pl-8 pr-3 py-1.5 text-xs text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contextual Bulk Action Bar */}
                  {selectedProductIds.size > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#004B97]/30 dark:border-sky-500/40 bg-[#004B97]/5 dark:bg-sky-950/30 px-4 py-2.5 text-xs">
                      <span className="font-semibold text-[#004B97] dark:text-sky-300 tabular-nums">
                        {selectedProductIds.size}{' '}
                        {selectedProductIds.size === 1 ? 'machine' : 'machines'} selected
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isSavingInventory}
                          onClick={() => void handleBulkAdjustStock('add5')}
                          className="rounded-md bg-[#004B97] hover:bg-[#003B78] px-3 py-1.5 font-semibold text-white cursor-pointer disabled:opacity-50"
                        >
                          +5 Units All
                        </button>
                        <button
                          type="button"
                          disabled={isSavingInventory}
                          onClick={() => void handleBulkAdjustStock('zero')}
                          className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#141923] hover:border-rose-500 px-3 py-1.5 font-medium text-rose-600 dark:text-rose-400 cursor-pointer disabled:opacity-50"
                        >
                          Mark Out of Stock
                        </button>
                        <button
                          type="button"
                          onClick={handleExportSelectedCsv}
                          className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#141923] hover:border-[#004B97] px-3 py-1.5 font-medium text-[#111315] dark:text-white cursor-pointer"
                        >
                          Export Selected
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedProductIds(new Set())}
                          className="px-2 py-1 text-[#5A606B] hover:text-[#111315] dark:text-slate-400 dark:hover:text-white cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  )}

                  {filteredInventory.length === 0 ? (
                    <div className="py-10 text-center text-xs text-[#5A606B] dark:text-slate-400 border border-dashed border-[#E2E4E8] dark:border-[#262A33] rounded-md">
                      No equipment items match this inventory view.
                    </div>
                  ) : (
                    <div className="border border-[#E2E4E8] dark:border-[#262A33] rounded-md overflow-hidden">
                      {/* Sticky Selection Header */}
                      <div className="flex items-center justify-between gap-3 bg-[#F6F6F4] dark:bg-[#111318] border-b border-[#E2E4E8] dark:border-[#262A33] px-3.5 py-2.5 text-xs font-medium text-[#5A606B] dark:text-slate-400">
                        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={allVisibleSelected}
                            onChange={toggleSelectAllVisible}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-[#004B97] cursor-pointer"
                          />
                          <span>
                            Select all visible ({filteredInventory.length})
                          </span>
                        </label>
                        <span className="hidden sm:inline">
                          Price · Yard Units · Quick Actions
                        </span>
                      </div>

                      <div className="divide-y divide-[#E2E4E8] dark:divide-[#262A33]">
                        {filteredInventory.map((item) => {
                          const hasOverride = Boolean(overridesMap[item.id]);
                          const isCustom = customProductIds.has(item.id);
                          const isArchived = archivedProductIds.has(item.id);
                          const isConfirmingRemove = confirmRemoveId === item.id;
                          const isChecked = selectedProductIds.has(item.id);

                          return (
                            <div
                              key={item.id}
                              className={`p-3.5 text-xs transition-colors ${
                                isChecked
                                  ? 'bg-[#004B97]/5 dark:bg-sky-950/20'
                                  : 'hover:bg-[#F6F6F4]/50 dark:hover:bg-[#1C2029]/40'
                              }`}
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => toggleSelectProduct(item.id)}
                                    aria-label={`Select ${item.name}`}
                                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#004B97] cursor-pointer shrink-0"
                                  />
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-11 w-14 rounded-md border border-[#E2E4E8] dark:border-[#262A33] object-cover bg-[#ECECE8] dark:bg-[#1C2029] shrink-0"
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                                      <span className="font-semibold text-[#004B97] dark:text-sky-400">
                                        {item.sku}
                                      </span>
                                      <span className="text-[#5A606B] dark:text-slate-400">
                                        · {item.categoryLabel}
                                      </span>
                                      {isCustom && (
                                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                          · Custom Added
                                        </span>
                                      )}
                                      {hasOverride && !isArchived && (
                                        <span className="font-semibold text-amber-700 dark:text-amber-400">
                                          · Live Override
                                        </span>
                                      )}
                                      {isArchived && (
                                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                                          · Archived
                                        </span>
                                      )}
                                    </div>
                                    <p className="font-semibold text-sm text-[#111315] dark:text-white truncate">
                                      {item.name}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 shrink-0">
                                  {/* Price & Stock Status */}
                                  <div className="text-right font-mono tabular-nums">
                                    <div className="text-sm font-bold text-[#111315] dark:text-white">
                                      {formatKSh(item.price)}
                                    </div>
                                    <div
                                      className={`text-xs ${
                                        item.inStock
                                          ? item.stockCount <= 3
                                            ? 'text-amber-700 dark:text-amber-400 font-semibold'
                                            : 'text-emerald-700 dark:text-emerald-400'
                                          : 'text-rose-600 dark:text-rose-400'
                                      }`}
                                    >
                                      {item.inStock
                                        ? `${item.stockCount} ready`
                                        : 'Out of stock'}
                                    </div>
                                  </div>

                                  {!isArchived && (
                                    <div className="flex items-center rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#0D0F12]">
                                      <button
                                        type="button"
                                        disabled={isSavingInventory || item.stockCount <= 0}
                                        onClick={() => void handleQuickStockStep(item, -1)}
                                        aria-label={`Decrease stock for ${item.sku}`}
                                        className="px-2 py-1.5 text-[#5A606B] hover:text-[#111315] dark:text-slate-300 dark:hover:text-white cursor-pointer disabled:opacity-40"
                                      >
                                        <Minus className="h-3.5 w-3.5" />
                                      </button>
                                      <span className="px-2 font-mono text-xs font-semibold tabular-nums text-[#111315] dark:text-white">
                                        {item.stockCount}
                                      </span>
                                      <button
                                        type="button"
                                        disabled={isSavingInventory}
                                        onClick={() => void handleQuickStockStep(item, 1)}
                                        aria-label={`Increase stock for ${item.sku}`}
                                        className="px-2 py-1.5 text-[#5A606B] hover:text-[#111315] dark:text-slate-300 dark:hover:text-white cursor-pointer disabled:opacity-40"
                                      >
                                        <Plus className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  )}

                                  {/* Action Buttons */}
                                  <div className="flex items-center gap-1.5">
                                    {!isArchived && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setInspectorTarget({ kind: 'product', product: item })
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#1C2029] px-3 py-1.5 text-xs font-medium text-[#111315] dark:text-slate-200 hover:border-[#004B97] cursor-pointer"
                                      >
                                        <SlidersHorizontal className="h-3.5 w-3.5" />
                                        <span>Edit &amp; Photo</span>
                                      </button>
                                    )}

                                    {isCustom && !isArchived && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingCustomProduct(item);
                                          setIsEquipmentModalOpen(true);
                                        }}
                                        title="Edit full equipment details"
                                        className="inline-flex items-center gap-1 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#1C2029] px-2.5 py-1.5 text-xs font-medium text-[#111315] dark:text-slate-200 hover:border-[#004B97] cursor-pointer"
                                      >
                                        <Pencil className="h-3.5 w-3.5" />
                                        <span>Specs</span>
                                      </button>
                                    )}

                                    {isArchived ? (
                                      <button
                                        type="button"
                                        disabled={isSavingInventory}
                                        onClick={() => void handleRestoreArchived(item)}
                                        className="inline-flex items-center gap-1 rounded-md border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                                      >
                                        <ArchiveRestore className="h-3.5 w-3.5" />
                                        <span>Restore</span>
                                      </button>
                                    ) : isConfirmingRemove ? (
                                      <div className="flex items-center gap-1">
                                        <button
                                          type="button"
                                          disabled={isSavingInventory}
                                          onClick={() => void handleRemoveOrArchiveItem(item)}
                                          className="rounded-md bg-rose-600 hover:bg-rose-700 px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                                        >
                                          {isCustom ? 'Delete' : 'Archive'}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmRemoveId(null)}
                                          className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] px-2.5 py-1.5 text-xs text-[#5A606B] dark:text-slate-300 cursor-pointer"
                                        >
                                          No
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmRemoveId(item.id)}
                                        title={
                                          isCustom
                                            ? 'Permanently delete custom listing'
                                            : 'Archive from live storefront'
                                        }
                                        className="inline-flex items-center gap-1 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#1C2029] px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:border-rose-500 cursor-pointer"
                                      >
                                        {isCustom ? (
                                          <Trash2 className="h-3.5 w-3.5" />
                                        ) : (
                                          <Archive className="h-3.5 w-3.5" />
                                        )}
                                        <span className="hidden md:inline">Remove</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* 6. ADMIN CUSTOMERS & B2B DIRECTORY */}
              {isStaffOrAdmin && activeTab === 'admin-customers' && (
                <section className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/75 dark:bg-[#111827]/60 backdrop-blur-xl ring-1 ring-inset ring-white/50 dark:ring-white/[0.06] shadow-[0_8px_32px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-5 sm:p-6 space-y-4">
                  <div className="border-b border-[#E2E4E8] dark:border-[#262A33] pb-4">
                    <h1 className="font-display text-xl font-bold text-[#111315] dark:text-white">
                      B2B Workshops &amp; Customer Directory
                    </h1>
                    <p className="mt-0.5 text-xs text-[#5A606B] dark:text-slate-400">
                      Aggregated procurement accounts sorted by cumulative spend across verified checkouts.
                    </p>
                  </div>

                  {customerDirectory.length === 0 ? (
                    <div className="py-12 text-center text-xs text-[#5A606B] dark:text-slate-400">
                      Customer workshop accounts appear here as soon as orders are submitted.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E2E4E8] dark:divide-[#262A33] border border-[#E2E4E8] dark:border-[#262A33] rounded-md">
                      {customerDirectory.map((cust) => {
                        const details = buyerDetailsMap[cust.userId];
                        return (
                          <div key={cust.userId} className="p-4 text-xs space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <div className="text-sm font-bold text-[#111315] dark:text-white">
                                  {details?.account?.workshopName || cust.companyName}
                                </div>
                                <div className="font-mono text-xs text-[#5A606B] dark:text-slate-400 tabular-nums">
                                  {cust.orderCount} {cust.orderCount === 1 ? 'order' : 'orders'} · Primary Hub: {cust.lastCounty}
                                  {cust.usesLipa ? ' · Lipa Pole Pole' : ''}
                                  {cust.usesLpo ? ' · Corporate LPO' : ''}
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <span className="font-mono text-sm font-bold text-[#111315] dark:text-white tabular-nums">
                                  {formatKSh(cust.totalSpendKes)}
                                </span>
                                {!details && (
                                  <button
                                    type="button"
                                    disabled={loadingBuyerUid === cust.userId}
                                    onClick={() => void handleLoadCustomerRecord(cust.userId)}
                                    className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#1C2029] hover:border-[#004B97] px-3 py-1.5 text-xs font-medium text-[#111315] dark:text-slate-200 cursor-pointer"
                                  >
                                    {loadingBuyerUid === cust.userId
                                      ? 'Loading...'
                                      : 'Load Contact & KRA'}
                                  </button>
                                )}
                              </div>
                            </div>

                            {details && (
                              <div className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] p-3 text-xs text-[#5A606B] dark:text-slate-300 flex flex-wrap gap-x-5 gap-y-1">
                                <span className="font-semibold text-[#111315] dark:text-white">
                                  {details.account?.displayName || 'Contact'}
                                </span>
                                <span className="font-mono">
                                  {details.privateInfo?.email || 'No email'}
                                </span>
                                {details.privateInfo?.phone && (
                                  <span className="font-mono">
                                    Tel: {details.privateInfo.phone}
                                  </span>
                                )}
                                {details.privateInfo?.kraPin && (
                                  <span className="font-mono">
                                    KRA PIN: {details.privateInfo.kraPin}
                                  </span>
                                )}
                                {details.privateInfo?.address && (
                                  <span>{details.privateInfo.address}</span>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* 7. ADMIN STAFF & ACCESS CONTROL */}
              {isStaffOrAdmin && activeTab === 'admin-staff' && (
                <section className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/75 dark:bg-[#111827]/60 backdrop-blur-xl ring-1 ring-inset ring-white/50 dark:ring-white/[0.06] shadow-[0_8px_32px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-5 sm:p-6 space-y-6">
                  <div className="border-b border-[#E2E4E8] dark:border-[#262A33] pb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h1 className="font-display text-xl font-bold text-[#111315] dark:text-white">
                        Staff &amp; Dispatch Access Control
                      </h1>
                      <p className="mt-0.5 text-xs text-[#5A606B] dark:text-slate-400">
                        Invite team members by email so they can manage Orders &amp; Dispatch, Inventory &amp; Catalog, and B2B Customers.
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#5A606B] dark:text-slate-400">
                      Root: {BOOTSTRAP_ADMIN_EMAIL}
                    </span>
                  </div>

                  {isBootstrappedAdmin ? (
                    <>
                      {/* Invite Staff by Email */}
                      <form
                        onSubmit={handleInviteStaffByEmail}
                        className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] p-4 sm:p-5 space-y-3.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-semibold text-sm text-[#111315] dark:text-white flex items-center gap-2">
                            <Mail className="h-4 w-4 text-[#004B97] dark:text-sky-400" />
                            <span>Invite Staff Member by Email</span>
                          </div>
                          <span className="text-xs text-[#5A606B] dark:text-slate-400">
                            Auto-activates on verified sign-in
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-5">
                            <label className="block text-xs font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                              Staff Email Address *
                            </label>
                            <input
                              type="email"
                              required
                              maxLength={120}
                              value={inviteEmail}
                              onChange={(e) => setInviteEmail(e.target.value)}
                              placeholder="grace.wanjiku@company.co.ke"
                              className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2 text-xs text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block text-xs font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                              Full Name
                            </label>
                            <input
                              type="text"
                              maxLength={100}
                              value={inviteStaffName}
                              onChange={(e) => setInviteStaffName(e.target.value)}
                              placeholder="Grace Wanjiku"
                              className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2 text-xs text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-4">
                            <label className="block text-xs font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                              Role / Desk
                            </label>
                            <input
                              type="text"
                              maxLength={80}
                              value={inviteRoleLabel}
                              onChange={(e) => setInviteRoleLabel(e.target.value)}
                              placeholder="Yard Dispatch & Orders"
                              className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2 text-xs text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                          <p className="text-xs text-[#5A606B] dark:text-slate-400">
                            Have them click <strong>Sign In</strong> and continue with Google or verified Email &amp; Password using this email.
                          </p>
                          <button
                            type="submit"
                            disabled={isInvitingStaff}
                            className="btn-press inline-flex items-center justify-center gap-1.5 rounded-md bg-[#004B97] hover:bg-[#003B78] px-4 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap disabled:opacity-60"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            <span>{isInvitingStaff ? 'Saving Invite...' : 'Invite Staff Admin'}</span>
                          </button>
                        </div>
                      </form>

                      {/* Active Administrators List */}
                      <div className="space-y-2">
                        <h2 className="text-xs font-semibold text-[#5A606B] dark:text-slate-400">
                          Active Administrators ({1 + adminUsers.length})
                        </h2>
                        <div className="divide-y divide-[#E2E4E8] dark:divide-[#262A33] border border-[#E2E4E8] dark:border-[#262A33] rounded-md text-xs">
                          <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#F6F6F4] dark:bg-[#111318]">
                            <div>
                              <div className="font-semibold text-[#111315] dark:text-white">
                                {BOOTSTRAP_ADMIN_EMAIL}
                              </div>
                              <div className="text-xs text-[#5A606B] dark:text-slate-400">
                                Root Administrator
                              </div>
                            </div>
                            <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              Active Root
                            </span>
                          </div>

                          {adminUsers.map((adm) => (
                            <div
                              key={adm.uid}
                              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-[#111315] dark:text-white truncate">
                                    {adm.staffName || adm.email}
                                  </span>
                                  {adm.roleLabel && (
                                    <span className="text-xs text-[#004B97] dark:text-sky-400">
                                      · {adm.roleLabel}
                                    </span>
                                  )}
                                </div>
                                <div className="font-mono text-xs text-[#5A606B] dark:text-slate-400 truncate">
                                  {adm.email} · UID: {adm.uid}
                                </div>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                  Active Staff
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void handleRevokeActiveAdmin(adm.uid, adm.email)}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Revoke</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Pending & Historical Email Invitations */}
                      {adminInvites.filter((inv) => inv.status !== 'claimed').length > 0 && (
                        <div className="space-y-2">
                          <h2 className="text-xs font-semibold text-[#5A606B] dark:text-slate-400">
                            Email Invitations Queue ({adminInvites.filter((inv) => inv.status !== 'claimed').length})
                          </h2>
                          <div className="divide-y divide-[#E2E4E8] dark:divide-[#262A33] border border-[#E2E4E8] dark:border-[#262A33] rounded-md text-xs">
                            {adminInvites
                              .filter((inv) => inv.status !== 'claimed')
                              .map((inv) => {
                                const portalUrl =
                                  typeof window !== 'undefined' ? window.location.origin : '';
                                const instructions = [
                                  `You have been invited as Staff Admin on HaoSail Machinery Kenya.`,
                                  `1. Open: ${portalUrl}`,
                                  `2. Click Sign In.`,
                                  `3. Continue with Google or Email & Password using: ${inv.email}`,
                                  `Your Staff Operations, Inventory & Dispatch console activates automatically once signed in.`,
                                ].join('\n');

                                return (
                                  <div
                                    key={inv.inviteId}
                                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                                  >
                                    <div className="min-w-0">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-semibold text-[#111315] dark:text-white truncate">
                                          {inv.staffName || inv.email}
                                        </span>
                                        {inv.roleLabel && (
                                          <span className="text-xs text-[#5A606B] dark:text-slate-400">
                                            · {inv.roleLabel}
                                          </span>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2 font-mono text-xs text-[#5A606B] dark:text-slate-400 truncate">
                                        <span>{inv.email}</span>
                                        <span>·</span>
                                        {inv.status === 'pending' ? (
                                          <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold">
                                            <Clock className="h-3 w-3" />
                                            <span>Pending First Sign-In</span>
                                          </span>
                                        ) : (
                                          <span className="text-rose-600 dark:text-rose-400 font-semibold">
                                            Revoked
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-3 shrink-0">
                                      {inv.status === 'pending' ? (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              void handleCopyText(`inv-${inv.inviteId}`, instructions)
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#1C2029] hover:border-[#004B97] px-3 py-1.5 text-xs font-medium text-[#111315] dark:text-slate-200 cursor-pointer"
                                          >
                                            {copiedItemKey === `inv-${inv.inviteId}` ? (
                                              <>
                                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                                <span>Copied Note</span>
                                              </>
                                            ) : (
                                              <>
                                                <Copy className="h-3.5 w-3.5" />
                                                <span>Copy Invite</span>
                                              </>
                                            )}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              void handleRevokeStaffInvite(inv.inviteId, inv.email)
                                            }
                                            className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                                          >
                                            Revoke
                                          </button>
                                        </>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void handleReinviteRevokedStaff(
                                              inv.email,
                                              inv.staffName,
                                              inv.roleLabel
                                            )
                                          }
                                          className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#1C2029] hover:border-[#004B97] px-3 py-1.5 text-xs font-semibold text-[#004B97] dark:text-sky-400 cursor-pointer"
                                        >
                                          Re-Invite
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      )}

                      {/* Collapsible Advanced Direct UID Fallback */}
                      <div className="border-t border-[#E2E4E8] dark:border-[#262A33] pt-4">
                        <button
                          type="button"
                          onClick={() => setShowUidFallback((v) => !v)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A606B] dark:text-slate-400 hover:text-[#111315] dark:hover:text-white cursor-pointer"
                        >
                          {showUidFallback ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                          <span>Advanced: Grant Directly by Account UID</span>
                        </button>

                        {showUidFallback && (
                          <form
                            onSubmit={handleGrantAdmin}
                            className="mt-3 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] p-4 space-y-3 text-xs"
                          >
                            <p className="text-xs text-[#5A606B] dark:text-slate-400">
                              Use if the staff member already signed in and shared their Account UID from Workshop Profile.
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                              <input
                                type="text"
                                required
                                value={newAdminUid}
                                onChange={(e) => setNewAdminUid(e.target.value)}
                                placeholder="User UID *"
                                className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2 font-mono text-xs text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                              />
                              <input
                                type="email"
                                required
                                value={newAdminEmail}
                                onChange={(e) => setNewAdminEmail(e.target.value)}
                                placeholder="Staff Email *"
                                className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2 text-xs text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                              />
                              <input
                                type="text"
                                value={newAdminName}
                                onChange={(e) => setNewAdminName(e.target.value)}
                                placeholder="Full Name (optional)"
                                className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2 text-xs text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                              />
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={newAdminRole}
                                  onChange={(e) => setNewAdminRole(e.target.value)}
                                  placeholder="Role (optional)"
                                  className="min-w-0 flex-1 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2 text-xs text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                                />
                                <button
                                  type="submit"
                                  className="btn-press rounded-md bg-[#004B97] hover:bg-[#003B78] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                                >
                                  Grant
                                </button>
                              </div>
                            </div>
                          </form>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] p-4 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#111315] dark:text-white">
                          Your Clearance: Active Staff Dispatch Admin
                        </span>
                        <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          Verified Operations Access
                        </span>
                      </div>
                      <p className="text-[#5A606B] dark:text-slate-400 leading-relaxed">
                        Signed in as{' '}
                        <span className="font-mono font-semibold text-[#111315] dark:text-white">
                          {user?.email || tempStaffSession?.staffName || 'Temporary Staff'}
                        </span>{' '}
                        (UID: <span className="font-mono">{user?.uid || 'temp-staff-session'}</span>). You have full access to{' '}
                        <strong>Overview</strong>, <strong>Orders &amp; Dispatch</strong>,{' '}
                        <strong>Inventory &amp; Catalog</strong>, and{' '}
                        <strong>Customers &amp; B2B</strong>. Only the Root Administrator (
                        <span className="font-mono">{BOOTSTRAP_ADMIN_EMAIL}</span>) can invite or revoke other staff accounts.
                      </p>
                    </div>
                  )}
                </section>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Right Slide-Over Inspector Drawer */}
      <AdminInspectorDrawer
        target={inspectorTarget}
        onClose={() => setInspectorTarget(null)}
        hasOverride={
          inspectorTarget?.kind === 'product'
            ? Boolean(overridesMap[inspectorTarget.product.id])
            : false
        }
        hasCustomImageOverride={
          inspectorTarget?.kind === 'product'
            ? Boolean(overridesMap[inspectorTarget.product.id]?.image)
            : false
        }
        isCustomProduct={
          inspectorTarget?.kind === 'product'
            ? customProductIds.has(inspectorTarget.product.id)
            : false
        }
        isSavingInventory={isSavingInventory}
        onSaveProductOverride={handleSaveDrawerOverride}
        onResetOverride={handleResetOverride}
        onRevertPhotoOverride={handleRevertPhotoOverride}
        onEditFullCustomProduct={(prod) => {
          setEditingCustomProduct(prod);
          setIsEquipmentModalOpen(true);
        }}
        buyerRecord={
          inspectorTarget?.kind === 'order'
            ? buyerDetailsMap[inspectorTarget.order.userId]
            : undefined
        }
        loadingBuyer={
          inspectorTarget?.kind === 'order'
            ? loadingBuyerUid === inspectorTarget.order.userId
            : false
        }
        updatingOrderKey={updatingOrderKey}
        onAdvanceOrderStatus={handleAdvanceStatus}
        onCopyText={(key, txt) => void handleCopyText(key, txt)}
        copiedItemKey={copiedItemKey}
      />

      {/* Quick Jump Command Palette (Cmd/Ctrl+K) */}
      <AdminCommandModal
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        isStaffOrAdmin={isStaffOrAdmin}
        hasUser={Boolean(user)}
        products={activeCatalogProducts}
        orders={allOrders}
        onNavigateTab={switchTab}
        onInspectProduct={(p) => setInspectorTarget({ kind: 'product', product: p })}
        onInspectOrder={(o) => void openOrderInspector(o)}
      />

      {/* Add / Edit Equipment Modal */}
      <AddEditEquipmentModal
        isOpen={isEquipmentModalOpen}
        editingProduct={editingCustomProduct}
        onClose={() => {
          setIsEquipmentModalOpen(false);
          setEditingCustomProduct(null);
        }}
        onSubmit={handleSaveEquipmentModal}
      />

      {/* Floating Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-80 flex max-w-md items-start gap-2.5 rounded-lg border px-4 py-3 text-xs shadow-lg ${
            toast.type === 'success'
              ? 'border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#141923] text-emerald-800 dark:text-emerald-200'
              : 'border-rose-200 dark:border-rose-800 bg-white dark:bg-[#141923] text-rose-800 dark:text-rose-200'
          }`}
        >
          {toast.type === 'success' ? (
            <Check className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          )}
          <span className="flex-1 leading-relaxed text-[#111315] dark:text-white">
            {toast.message}
          </span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-[#5A606B] hover:text-[#111315] dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
