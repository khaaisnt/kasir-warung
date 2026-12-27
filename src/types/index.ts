export type MenuCategory = 'Makanan' | 'Minuman' | 'Tambahan';
export type PaymentMethod = 'TUNAI' | 'QRIS';
export type ExpenseCategory = 'Bahan Baku' | 'Gas & Kemasan' | 'Lainnya';
export type ExpenseSource = 'MODAL_PAGI' | 'LACI_KASIR';

export type ActiveTab = 'kasir' | 'belanja' | 'buku_kas' | 'menu';

export interface ShopProfile {
  shopName: string;
  capitalBalance: number; // Saldo modal warung (selamanya, berkurang saat belanja dari modal)
  capitalConfigured: boolean;
  capitalUpdatedAt?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: MenuCategory;
  is_available: boolean;
  image_url?: string; // Foto menu (data URL terkompresi)
  created_at: string;
}

export interface SaleItem {
  menu_id: string | null; // null jika dari Input Harga Bebas
  name: string;
  price: number;
  qty: number;
  subtotal: number;
}

export interface SaleTransaction {
  id: string;
  created_at: string;
  business_date: string; // YYYY-MM-DD (waktu lokal)
  items: SaleItem[];
  total_amount: number;
  payment_method: PaymentMethod;
  cash_received?: number;
  change_amount?: number;
}

export interface ExpenseRecord {
  id: string;
  created_at: string;
  business_date: string; // YYYY-MM-DD (waktu lokal)
  title: string;
  category: ExpenseCategory;
  amount: number;
  source: ExpenseSource;
}

export interface CartItem {
  cart_key: string; // menu_id atau key unik untuk harga bebas
  menu_id: string | null;
  name: string;
  price: number;
  qty: number;
}

export interface DailySummary {
  businessDate: string;
  totalSales: number;
  totalCashSales: number;
  totalQrisSales: number;
  totalExpenses: number;
  cashDrawerExpenses: number;
  morningCapitalExpenses: number;
  netProfit: number;
  expectedCashInDrawer: number;
  transactionCount: number;
  cashTransactionCount: number;
  qrisTransactionCount: number;
  expenseCount: number;
  totalItemsSold: number;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
}

export type AppMode = 'firebase' | 'local';
export type SyncState = 'syncing' | 'synced' | 'offline' | 'error';

export interface AuthUserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

