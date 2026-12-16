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
