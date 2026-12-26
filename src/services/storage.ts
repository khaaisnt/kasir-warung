import { ExpenseRecord, MenuItem, SaleTransaction } from '../types';
import { createSeedMenuItems } from './seed';

const STORAGE_KEYS = {
  MENU_ITEMS: 'kasirwarung_v1_menu_items',
  SALES: 'kasirwarung_v1_sales',
  EXPENSES: 'kasirwarung_v1_expenses',
  SHOP_NAME: 'kasirwarung_v1_shop_name',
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
 * dimigrasi ke Supabase (atau backend lain) di masa depan.
 */
export const storageService = {
  init(): void {
    try {
      const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
      if (!initialized) {
        const seedMenus = createSeedMenuItems();
        writeJson(STORAGE_KEYS.MENU_ITEMS, seedMenus);
        writeJson(STORAGE_KEYS.SALES, []);
        writeJson(STORAGE_KEYS.EXPENSES, []);
        localStorage.setItem(STORAGE_KEYS.SHOP_NAME, DEFAULT_SHOP_NAME);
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

  resetMenuToDefault(): MenuItem[] {
    const seedMenus = createSeedMenuItems();
    writeJson(STORAGE_KEYS.MENU_ITEMS, seedMenus);
    return seedMenus;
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
