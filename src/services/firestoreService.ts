import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  where,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import { ExpenseRecord, MenuItem, SaleTransaction } from '../types';
import { createSeedMenuItems } from './seed';

const DEFAULT_SHOP_NAME = 'Warung Makan';

function requireDb() {
  if (!db) {
    throw new Error('Cloud Firestore belum dikonfigurasi di file .env');
  }
  return db;
}

function userDocRef(uid: string) {
  return doc(requireDb(), 'users', uid);
}

function menuCollectionRef(uid: string) {
  return collection(requireDb(), 'users', uid, 'menu_items');
}

function salesCollectionRef(uid: string) {
  return collection(requireDb(), 'users', uid, 'sales');
}

function expensesCollectionRef(uid: string) {
  return collection(requireDb(), 'users', uid, 'expenses');
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      clean[key] = value;
    }
  }
  return clean as T;
}

export const firestoreService = {
  /**
   * Membuat dokumen warung & menu awal secara otomatis saat pengguna baru login.
   * Bersifat idempoten sehingga tidak pernah menimpa data yang sudah ada.
   */
  async ensureUserWorkspace(
    uid: string,
    email: string | null,
    displayName: string | null
  ): Promise<void> {
    const firestore = requireDb();
    const profileRef = userDocRef(uid);
    const snap = await getDoc(profileRef);

    if (snap.exists() && snap.data()?.initialized) {
      return;
    }

    const now = new Date().toISOString();
    const defaultShop = displayName
      ? `Warung ${displayName.split(' ')[0]}`
      : DEFAULT_SHOP_NAME;

    const batch = writeBatch(firestore);
    batch.set(
      profileRef,
      {
        shop_name: defaultShop,
        owner_email: email || '',
        initialized: true,
        created_at: now,
        updated_at: now,
      },
      { merge: true }
    );

    const seedMenus = createSeedMenuItems();
    for (const item of seedMenus) {
      batch.set(doc(firestore, 'users', uid, 'menu_items', item.id), item);
    }

    await batch.commit();
  },

  subscribeShopProfile(
    uid: string,
    onData: (shopName: string) => void,
    onError: (err: Error) => void
  ): Unsubscribe {
    return onSnapshot(
      userDocRef(uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          onData(
            typeof data.shop_name === 'string' && data.shop_name.trim()
              ? data.shop_name
              : DEFAULT_SHOP_NAME
          );
        } else {
          onData(DEFAULT_SHOP_NAME);
        }
      },
      (err) => onError(err)
    );
  },

  async saveShopName(uid: string, name: string): Promise<void> {
    await setDoc(
      userDocRef(uid),
      {
        shop_name: name.trim() || DEFAULT_SHOP_NAME,
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );
  },

  subscribeMenuItems(
    uid: string,
    onData: (items: MenuItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe {
    return onSnapshot(
      menuCollectionRef(uid),
      (snap) => {
        const items = snap.docs
          .map((d) => d.data() as MenuItem)
          .sort((a, b) => {
            if (a.category !== b.category) {
              return a.category.localeCompare(b.category, 'id');
            }
            return a.name.localeCompare(b.name, 'id');
          });
        onData(items);
      },
      (err) => onError(err)
    );
  },

  async saveMenuItem(uid: string, item: MenuItem): Promise<void> {
    const ref = doc(requireDb(), 'users', uid, 'menu_items', item.id);
    await setDoc(ref, stripUndefined({ ...item }));
  },

  async deleteMenuItem(uid: string, menuId: string): Promise<void> {
    const ref = doc(requireDb(), 'users', uid, 'menu_items', menuId);
    await deleteDoc(ref);
  },

  /**
   * Mendengarkan transaksi untuk 1 tanggal lokal secara real-time.
   * Pengurutan dilakukan di client agar tidak memerlukan composite index manual.
   */
  subscribeSalesByDate(
    uid: string,
    businessDate: string,
    onData: (sales: SaleTransaction[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe {
    const q = query(
      salesCollectionRef(uid),
      where('business_date', '==', businessDate)
    );
    return onSnapshot(
      q,
      (snap) => {
        const sales = snap.docs
          .map((d) => d.data() as SaleTransaction)
          .sort((a, b) => b.created_at.localeCompare(a.created_at));
        onData(sales);
      },
      (err) => onError(err)
    );
  },

  async saveSale(uid: string, sale: SaleTransaction): Promise<void> {
    const ref = doc(requireDb(), 'users', uid, 'sales', sale.id);
    await setDoc(ref, stripUndefined({ ...sale }));
  },

  async deleteSale(uid: string, saleId: string): Promise<void> {
    const ref = doc(requireDb(), 'users', uid, 'sales', saleId);
    await deleteDoc(ref);
  },

  subscribeExpensesByDate(
    uid: string,
    businessDate: string,
    onData: (expenses: ExpenseRecord[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe {
    const q = query(
      expensesCollectionRef(uid),
      where('business_date', '==', businessDate)
    );
    return onSnapshot(
      q,
      (snap) => {
        const expenses = snap.docs
          .map((d) => d.data() as ExpenseRecord)
          .sort((a, b) => b.created_at.localeCompare(a.created_at));
        onData(expenses);
      },
      (err) => onError(err)
    );
  },

  async saveExpense(uid: string, expense: ExpenseRecord): Promise<void> {
    const ref = doc(requireDb(), 'users', uid, 'expenses', expense.id);
    await setDoc(ref, stripUndefined({ ...expense }));
  },

  async deleteExpense(uid: string, expenseId: string): Promise<void> {
    const ref = doc(requireDb(), 'users', uid, 'expenses', expenseId);
    await deleteDoc(ref);
  },

  /**
   * Mengimpor data lokal (localStorage) ke Cloud Firestore menggunakan writeBatch
   * agar data lama tidak hilang saat beralih ke Firebase.
   */
  async importLocalData(
    uid: string,
    data: {
      shopName?: string;
      menuItems: MenuItem[];
      sales: SaleTransaction[];
      expenses: ExpenseRecord[];
    }
  ): Promise<void> {
    const firestore = requireDb();
    const ops: Array<{ path: [string, string, string, string]; payload: Record<string, unknown> }> = [];

    for (const m of data.menuItems) {
      ops.push({
        path: ['users', uid, 'menu_items', m.id],
        payload: stripUndefined({ ...m }),
      });
    }
    for (const s of data.sales) {
      ops.push({
        path: ['users', uid, 'sales', s.id],
        payload: stripUndefined({ ...s }),
      });
    }
    for (const e of data.expenses) {
      ops.push({
        path: ['users', uid, 'expenses', e.id],
        payload: stripUndefined({ ...e }),
      });
    }

    // Firestore writeBatch maksimum 500 operasi per batch
    const chunkSize = 400;
    for (let i = 0; i < ops.length; i += chunkSize) {
      const batch = writeBatch(firestore);
      const chunk = ops.slice(i, i + chunkSize);
      for (const op of chunk) {
        batch.set(doc(firestore, ...op.path), op.payload);
      }
      await batch.commit();
    }

    if (data.shopName && data.shopName.trim()) {
      await this.saveShopName(uid, data.shopName);
    }
  },
};
