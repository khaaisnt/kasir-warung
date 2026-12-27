import { ExpenseRecord, MenuItem, SaleTransaction, ShopProfile } from '../types';

const STORAGE_KEYS = {
  MENU_ITEMS: 'kasirwarung_v1_menu_items',
  SALES: 'kasirwarung_v1_sales',
  EXPENSES: 'kasirwarung_v1_expenses',
  SHOP_NAME: 'kasirwarung_v1_shop_name',
  CAPITAL_BALANCE: 'kasirwarung_v1_capital_balance',
  CAPITAL_CONFIGURED: 'kasirwarung_v1_capital_configured',
  CAPITAL_UPDATED_AT: 'kasirwarung_v1_capital_updated_at',
  INITIALIZED: 'kasirwarung_v1_initialized',
} as const;

const DEFAULT_SHOP_NAME = 'Warung Makan';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`Gagal membaca ${key} dari localStorage:`, error);
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Gagal menyimpan ${key} ke localStorage:`, error);
    return false;
  }
}

/**
 * Modular storage service berbasis localStorage.
 * Seluruh akses baca/tulis data dipusatkan di sini agar mudah
 * dimigrasi ke backend lain di masa depan.
 */
export const storageService = {
  init(): void {
    try {
      const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
      if (!initialized) {
        writeJson(STORAGE_KEYS.MENU_ITEMS, []);
        writeJson(STORAGE_KEYS.SALES, []);
        writeJson(STORAGE_KEYS.EXPENSES, []);
        localStorage.setItem(STORAGE_KEYS.SHOP_NAME, DEFAULT_SHOP_NAME);
        localStorage.setItem(STORAGE_KEYS.CAPITAL_BALANCE, '0');
        localStorage.setItem(STORAGE_KEYS.CAPITAL_CONFIGURED, 'false');
        localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      }
    } catch (error) {
      console.error('Gagal menginisialisasi penyimpanan:', error);
    }
  },

  getMenuItems(): MenuItem[] {
    return readJson<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, []);
  },

  saveMenuItems(items: MenuItem[]): boolean {
    return writeJson(STORAGE_KEYS.MENU_ITEMS, items);
  },

  getSales(): SaleTransaction[] {
    return readJson<SaleTransaction[]>(STORAGE_KEYS.SALES, []);
  },

  saveSales(sales: SaleTransaction[]): boolean {
    return writeJson(STORAGE_KEYS.SALES, sales);
  },

  getExpenses(): ExpenseRecord[] {
    return readJson<ExpenseRecord[]>(STORAGE_KEYS.EXPENSES, []);
  },

  saveExpenses(expenses: ExpenseRecord[]): boolean {
    return writeJson(STORAGE_KEYS.EXPENSES, expenses);
  },

  getShopName(): string {
    try {
      return localStorage.getItem(STORAGE_KEYS.SHOP_NAME) || DEFAULT_SHOP_NAME;
    } catch {
      return DEFAULT_SHOP_NAME;
    }
  },

  saveShopName(name: string): boolean {
    try {
      const trimmed = name.trim() || DEFAULT_SHOP_NAME;
      localStorage.setItem(STORAGE_KEYS.SHOP_NAME, trimmed);
      return true;
    } catch {
      return false;
    }
  },

  getCapitalProfile(): Pick<
    ShopProfile,
    'capitalBalance' | 'capitalConfigured' | 'capitalUpdatedAt'
  > {
    try {
      const rawBalance = Number(localStorage.getItem(STORAGE_KEYS.CAPITAL_BALANCE));
      const capitalBalance = Number.isFinite(rawBalance) ? rawBalance : 0;
      const capitalConfigured =
        localStorage.getItem(STORAGE_KEYS.CAPITAL_CONFIGURED) === 'true';
      const capitalUpdatedAt =
        localStorage.getItem(STORAGE_KEYS.CAPITAL_UPDATED_AT) || undefined;
      return { capitalBalance, capitalConfigured, capitalUpdatedAt };
    } catch {
      return { capitalBalance: 0, capitalConfigured: false };
    }
  },

  saveCapitalProfile(
    balance: number,
    configured: boolean,
    updatedAt?: string
  ): boolean {
    try {
      const safeBalance = Number.isFinite(balance) ? Math.round(balance) : 0;
      localStorage.setItem(STORAGE_KEYS.CAPITAL_BALANCE, String(safeBalance));
      localStorage.setItem(
        STORAGE_KEYS.CAPITAL_CONFIGURED,
        configured ? 'true' : 'false'
      );
      if (updatedAt) {
        localStorage.setItem(STORAGE_KEYS.CAPITAL_UPDATED_AT, updatedAt);
      }
      return true;
    } catch {
      return false;
    }
  },

  clearAllData(): void {
    try {
      Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
      this.init();
    } catch (error) {
      console.error('Gagal menghapus data:', error);
    }
  },
};
