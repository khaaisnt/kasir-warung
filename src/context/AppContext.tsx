import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActiveTab,
  AppMode,
  AuthUserProfile,
  CartItem,
  ConfirmDialogOptions,
  DailySummary,
  ExpenseCategory,
  ExpenseRecord,
  ExpenseSource,
  MenuCategory,
  MenuItem,
  PaymentMethod,
  SaleItem,
  SaleTransaction,
  SyncState,
  ToastMessage,
  ToastType,
} from '../types';
import { storageService } from '../services/storage';
import { isFirebaseConfigured } from '../services/firebase';
import { authService } from '../services/authService';
import { firestoreService } from '../services/firestoreService';
import { getLocalDateString } from '../utils/date';
import { calculateDailySummary } from '../utils/summary';
import { generateId } from '../utils/id';

interface AddMenuInput {
  name: string;
  price: number;
  category: MenuCategory;
  is_available?: boolean;
  image_url?: string;
}

interface UpdateMenuInput {
  name: string;
  price: number;
  category: MenuCategory;
  is_available: boolean;
  image_url?: string;
}

interface AddExpenseInput {
  title: string;
  category: ExpenseCategory;
  amount: number;
  source: ExpenseSource;
  business_date?: string;
}

interface CompleteSaleInput {
  payment_method: PaymentMethod;
  cash_received?: number;
}

interface AppContextValue {
  // Backend & auth state
  isFirebaseConfigured: boolean;
  authLoading: boolean;
  dataLoading: boolean;
  user: AuthUserProfile | null;
  appMode: AppMode | null; // null berarti tampilkan halaman Login
  syncState: SyncState;
  isOnline: boolean;
  enterLocalMode: () => void;
  exitLocalMode: () => void;
  logout: () => Promise<void>;
  hasLocalDataToImport: boolean;
  importLocalDataToCloud: () => Promise<void>;

  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  todayDate: string;
  shopName: string;
  updateShopName: (name: string) => void;

  // Saldo Modal Warung (selamanya / lintas hari)
  capitalBalance: number;
  capitalConfigured: boolean;
  capitalUpdatedAt?: string;
  setCapitalBalance: (amount: number) => void;
  addCapitalBalance: (amount: number) => void;

  menuItems: MenuItem[];
  sales: SaleTransaction[];
  expenses: ExpenseRecord[];
  cart: CartItem[];

  daySales: SaleTransaction[];
  dayExpenses: ExpenseRecord[];
  dailySummary: DailySummary;
  todaySummary: DailySummary;
  cartCount: number;
  cartTotal: number;

  // Cart actions
  addMenuToCart: (item: MenuItem) => void;
  addCustomItemToCart: (name: string, price: number, qty: number) => void;
  updateCartQty: (cartKey: string, delta: number) => void;
  removeCartItem: (cartKey: string) => void;
  clearCart: () => void;

  // Sales actions
  completeSale: (input: CompleteSaleInput) => SaleTransaction | null;
  deleteSale: (saleId: string) => void;

  // Expense actions
  addExpense: (input: AddExpenseInput) => ExpenseRecord;
  deleteExpense: (expenseId: string) => void;

  // Menu actions
  addMenuItem: (input: AddMenuInput) => MenuItem;
  updateMenuItem: (id: string, input: UpdateMenuInput) => void;
  toggleMenuAvailability: (id: string) => void;
  deleteMenuItem: (id: string) => void;

  // Feedback
  toast: ToastMessage | null;
  showToast: (message: string, type?: ToastType) => void;
  dismissToast: () => void;
  confirmDialog: ConfirmDialogOptions | null;
  requestConfirm: (options: ConfirmDialogOptions) => void;
  closeConfirm: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const LOCAL_MODE_KEY = 'kasirwarung_v1_use_local_mode';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [todayDate] = useState<string>(() => getLocalDateString());
  const [activeTab, setActiveTab] = useState<ActiveTab>('kasir');
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getLocalDateString()
  );

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [user, setUser] = useState<AuthUserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isFirebaseConfigured);
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [syncState, setSyncState] = useState<SyncState>('synced');
  const [preferLocalMode, setPreferLocalMode] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(LOCAL_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // State data untuk mode Firebase
  const [cloudShopName, setCloudShopName] = useState<string>('Warung Makan');
  const [cloudCapitalBalance, setCloudCapitalBalance] = useState<number>(0);
  const [cloudCapitalConfigured, setCloudCapitalConfigured] =
    useState<boolean>(false);
  const [cloudCapitalUpdatedAt, setCloudCapitalUpdatedAt] = useState<
    string | undefined
  >(undefined);
  const [cloudMenuItems, setCloudMenuItems] = useState<MenuItem[]>([]);
  const [cloudDaySales, setCloudDaySales] = useState<SaleTransaction[]>([]);
  const [cloudDayExpenses, setCloudDayExpenses] = useState<ExpenseRecord[]>([]);
  const [cloudTodaySales, setCloudTodaySales] = useState<SaleTransaction[]>([]);
  const [cloudTodayExpenses, setCloudTodayExpenses] = useState<ExpenseRecord[]>([]);

  // State data untuk mode Lokal (localStorage)
  const [localShopName, setLocalShopName] = useState<string>(() => {
    storageService.init();
    return storageService.getShopName();
  });
  const [localCapital, setLocalCapital] = useState(() => {
    storageService.init();
    return storageService.getCapitalProfile();
  });
  const [localMenuItems, setLocalMenuItems] = useState<MenuItem[]>(() => {
    storageService.init();
    return storageService.getMenuItems();
  });
  const [localSales, setLocalSales] = useState<SaleTransaction[]>(() => {
    storageService.init();
    return storageService.getSales();
  });
  const [localExpenses, setLocalExpenses] = useState<ExpenseRecord[]>(() => {
    storageService.init();
    return storageService.getExpenses();
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmDialog, setConfirmDialog] =
    useState<ConfirmDialogOptions | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Pantau status jaringan online/offline perangkat
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Dengarkan status autentikasi Firebase
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = authService.subscribe((nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
      if (nextUser) {
        setPreferLocalMode(false);
        try {
          sessionStorage.removeItem(LOCAL_MODE_KEY);
        } catch {
          // Abaikan
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const appMode: AppMode | null = useMemo(() => {
    if (isFirebaseConfigured && user) return 'firebase';
    if (preferLocalMode) return 'local';
    return null;
  }, [user, preferLocalMode]);

  // Sinkronisasi localStorage hanya pada mode lokal
  useEffect(() => {
    if (appMode === 'local') {
      storageService.saveMenuItems(localMenuItems);
    }
  }, [appMode, localMenuItems]);

  useEffect(() => {
    if (appMode === 'local') {
      storageService.saveSales(localSales);
    }
  }, [appMode, localSales]);

  useEffect(() => {
    if (appMode === 'local') {
      storageService.saveExpenses(localExpenses);
    }
  }, [appMode, localExpenses]);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'success') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      const id = generateId('toast');
      setToast({ id, message, type });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 2800);
    },
    []
  );

  const requestConfirm = useCallback((options: ConfirmDialogOptions) => {
    setConfirmDialog(options);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmDialog(null);
  }, []);

  // Inisialisasi workspace Firestore & real-time listener profil + menu
  useEffect(() => {
    if (appMode !== 'firebase' || !user) {
      return;
    }

    let isCancelled = false;
    setDataLoading(true);
    setSyncState(isOnline ? 'syncing' : 'offline');

    const handleFirestoreError = (err: Error) => {
      console.error('Firestore listener error:', err);
      if (!isCancelled) {
        setSyncState('error');
        setDataLoading(false);
        showToast('Gagal memuat data cloud. Periksa koneksi & rules.', 'error');
      }
    };

    let unsubShop = () => {};
    let unsubMenu = () => {};

    (async () => {
      try {
        await firestoreService.ensureUserWorkspace(
          user.uid,
          user.email,
          user.displayName
        );
      } catch (err) {
        console.error('Gagal menyiapkan ruang kerja warung:', err);
        if (!isCancelled) {
          setSyncState(navigator.onLine ? 'error' : 'offline');
          showToast(
            'Gagal menyiapkan data awal di Firebase. Cek Firestore Rules.',
            'error'
          );
        }
      }

      if (isCancelled) return;

      unsubShop = firestoreService.subscribeShopProfile(
        user.uid,
        (profile) => {
          setCloudShopName(profile.shopName);
          setCloudCapitalBalance(profile.capitalBalance);
          setCloudCapitalConfigured(profile.capitalConfigured);
          setCloudCapitalUpdatedAt(profile.capitalUpdatedAt);
          setSyncState(navigator.onLine ? 'synced' : 'offline');
        },
        handleFirestoreError
      );

      unsubMenu = firestoreService.subscribeMenuItems(
        user.uid,
        (items) => {
          setCloudMenuItems(items);
          setDataLoading(false);
          setSyncState(navigator.onLine ? 'synced' : 'offline');
        },
        handleFirestoreError
      );
    })();

    return () => {
      isCancelled = true;
      unsubShop();
      unsubMenu();
    };
  }, [appMode, user, showToast, isOnline]);

  // Real-time listener transaksi & belanja berdasarkan selectedDate
  useEffect(() => {
    if (appMode !== 'firebase' || !user) {
      return;
    }

    const onError = (err: Error) => {
      console.error('Firestore date query error:', err);
      setSyncState('error');
    };

    const unsubSales = firestoreService.subscribeSalesByDate(
      user.uid,
      selectedDate,
      (rows) => {
        setCloudDaySales(rows);
        if (selectedDate === todayDate) {
          setCloudTodaySales(rows);
        }
        setSyncState(navigator.onLine ? 'synced' : 'offline');
      },
      onError
    );

    const unsubExpenses = firestoreService.subscribeExpensesByDate(
      user.uid,
      selectedDate,
      (rows) => {
        setCloudDayExpenses(rows);
        if (selectedDate === todayDate) {
          setCloudTodayExpenses(rows);
        }
        setSyncState(navigator.onLine ? 'synced' : 'offline');
      },
      onError
    );

    return () => {
      unsubSales();
      unsubExpenses();
    };
  }, [appMode, user, selectedDate, todayDate]);

  // Listener khusus hari ini saat pengguna membuka tanggal lampau/lain
  useEffect(() => {
    if (appMode !== 'firebase' || !user || selectedDate === todayDate) {
      return;
    }

    const onError = (err: Error) => {
      console.error('Firestore today listener error:', err);
    };

    const unsubTodaySales = firestoreService.subscribeSalesByDate(
      user.uid,
      todayDate,
      setCloudTodaySales,
      onError
    );
    const unsubTodayExpenses = firestoreService.subscribeExpensesByDate(
      user.uid,
      todayDate,
      setCloudTodayExpenses,
      onError
    );

    return () => {
      unsubTodaySales();
      unsubTodayExpenses();
    };
  }, [appMode, user, selectedDate, todayDate]);

  useEffect(() => {
    if (appMode === 'firebase') {
      setSyncState((prev) =>
        prev === 'error' ? prev : isOnline ? 'synced' : 'offline'
      );
    }
  }, [appMode, isOnline]);

  // Pilih sumber data aktif
  const shopName = appMode === 'firebase' ? cloudShopName : localShopName;
  const capitalBalance =
    appMode === 'firebase' ? cloudCapitalBalance : localCapital.capitalBalance;
  const capitalConfigured =
    appMode === 'firebase'
      ? cloudCapitalConfigured
      : localCapital.capitalConfigured;
  const capitalUpdatedAt =
    appMode === 'firebase'
      ? cloudCapitalUpdatedAt
      : localCapital.capitalUpdatedAt;
  const menuItems = appMode === 'firebase' ? cloudMenuItems : localMenuItems;

  const daySales = useMemo(() => {
    if (appMode === 'firebase') return cloudDaySales;
    return localSales.filter((s) => s.business_date === selectedDate);
  }, [appMode, cloudDaySales, localSales, selectedDate]);

  const dayExpenses = useMemo(() => {
    if (appMode === 'firebase') return cloudDayExpenses;
    return localExpenses.filter((e) => e.business_date === selectedDate);
  }, [appMode, cloudDayExpenses, localExpenses, selectedDate]);

  const dailySummary = useMemo(
    () => calculateDailySummary(daySales, dayExpenses, selectedDate),
    [daySales, dayExpenses, selectedDate]
  );

  const todaySummary = useMemo(() => {
    if (appMode === 'firebase') {
      return calculateDailySummary(
        cloudTodaySales,
        cloudTodayExpenses,
        todayDate
      );
    }
    return calculateDailySummary(localSales, localExpenses, todayDate);
  }, [
    appMode,
    cloudTodaySales,
    cloudTodayExpenses,
    localSales,
    localExpenses,
    todayDate,
  ]);

  const hasLocalDataToImport = useMemo(
    () => localSales.length > 0 || localExpenses.length > 0,
    [localSales.length, localExpenses.length]
  );

  const enterLocalMode = useCallback(() => {
    storageService.init();
    setLocalShopName(storageService.getShopName());
    setLocalCapital(storageService.getCapitalProfile());
    setLocalMenuItems(storageService.getMenuItems());
    setLocalSales(storageService.getSales());
    setLocalExpenses(storageService.getExpenses());
    setPreferLocalMode(true);
    try {
      sessionStorage.setItem(LOCAL_MODE_KEY, 'true');
    } catch {
      // Abaikan
    }
  }, []);

  const exitLocalMode = useCallback(() => {
    setPreferLocalMode(false);
    setCart([]);
    try {
      sessionStorage.removeItem(LOCAL_MODE_KEY);
    } catch {
      // Abaikan
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
      setCart([]);
      setCloudMenuItems([]);
      setCloudDaySales([]);
      setCloudDayExpenses([]);
      setCloudTodaySales([]);
      setCloudTodayExpenses([]);
      setActiveTab('kasir');
      showToast('Anda sudah keluar dari akun', 'info');
    } catch (err) {
      console.error('Gagal logout:', err);
      showToast('Gagal keluar dari akun', 'error');
    }
  }, [showToast]);

  const importLocalDataToCloud = useCallback(async () => {
    if (appMode !== 'firebase' || !user) return;
    try {
      setSyncState('syncing');
      await firestoreService.importLocalData(user.uid, {
        shopName: localShopName,
        capitalBalance: localCapital.capitalBalance,
        capitalConfigured: localCapital.capitalConfigured,
        menuItems: localMenuItems,
        sales: localSales,
        expenses: localExpenses,
      });
      setSyncState('synced');
      showToast('Data lokal berhasil diunggah ke Firebase!');
    } catch (err) {
      console.error('Gagal impor data lokal:', err);
      setSyncState('error');
      showToast('Gagal mengimpor data ke cloud', 'error');
    }
  }, [
    appMode,
    user,
    localShopName,
    localCapital.capitalBalance,
    localCapital.capitalConfigured,
    localMenuItems,
    localSales,
    localExpenses,
    showToast,
  ]);

  const runCloudMutation = useCallback(
    (task: () => Promise<void>, errorMsg: string) => {
      setSyncState(navigator.onLine ? 'syncing' : 'offline');
      task()
        .then(() => {
          setSyncState(navigator.onLine ? 'synced' : 'offline');
        })
        .catch((err) => {
          console.error(errorMsg, err);
          setSyncState('error');
          showToast(errorMsg, 'error');
        });
    },
    [showToast]
  );

  const updateShopName = useCallback(
    (name: string) => {
      const cleaned = name.trim() || 'Warung Makan';
      if (appMode === 'firebase' && user) {
        setCloudShopName(cleaned);
        runCloudMutation(
          () => firestoreService.saveShopName(user.uid, cleaned),
          'Gagal menyimpan nama warung ke cloud'
        );
      } else {
        setLocalShopName(cleaned);
        storageService.saveShopName(cleaned);
      }
      showToast('Nama warung berhasil disimpan');
    },
    [appMode, user, runCloudMutation, showToast]
  );

  const setCapitalBalance = useCallback(
    (amount: number) => {
      const safe = Math.max(0, Math.round(amount));
      const now = new Date().toISOString();
      if (appMode === 'firebase' && user) {
        setCloudCapitalBalance(safe);
        setCloudCapitalConfigured(true);
        setCloudCapitalUpdatedAt(now);
        runCloudMutation(
          () => firestoreService.setCapitalBalance(user.uid, safe),
          'Gagal menyimpan saldo modal ke Firebase'
        );
      } else {
        setLocalCapital({
          capitalBalance: safe,
          capitalConfigured: true,
          capitalUpdatedAt: now,
        });
        storageService.saveCapitalProfile(safe, true, now);
      }
      showToast('Saldo modal berhasil diperbarui');
    },
    [appMode, user, runCloudMutation, showToast]
  );

  const addCapitalBalance = useCallback(
    (amount: number) => {
      const delta = Math.round(amount);
      if (delta <= 0) return;
      const now = new Date().toISOString();
      if (appMode === 'firebase' && user) {
        setCloudCapitalBalance((prev) => prev + delta);
        setCloudCapitalConfigured(true);
        setCloudCapitalUpdatedAt(now);
        runCloudMutation(
          () => firestoreService.adjustCapitalBalance(user.uid, delta),
          'Gagal menambah saldo modal ke Firebase'
        );
      } else {
        setLocalCapital((prev) => {
          const nextBalance = prev.capitalBalance + delta;
          storageService.saveCapitalProfile(nextBalance, true, now);
          return {
            capitalBalance: nextBalance,
            capitalConfigured: true,
            capitalUpdatedAt: now,
          };
        });
      }
      showToast('Modal berhasil ditambahkan');
    },
    [appMode, user, runCloudMutation, showToast]
  );

  // Cart actions
  const addMenuToCart = useCallback((item: MenuItem) => {
    if (!item.is_available) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.cart_key === item.id);
      if (existing) {
        return prev.map((c) =>
          c.cart_key === item.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [
        ...prev,
        {
          cart_key: item.id,
          menu_id: item.id,
          name: item.name,
          price: item.price,
          qty: 1,
        },
      ];
    });
  }, []);

  const addCustomItemToCart = useCallback(
    (name: string, price: number, qty: number) => {
      const cleanName = name.trim() || 'Harga Bebas';
      const safeQty = Math.max(1, Math.round(qty));
      const safePrice = Math.max(0, Math.round(price));
      if (safePrice <= 0) return;

      const cartKey = `custom_${generateId('c')}`;
      setCart((prev) => [
        ...prev,
        {
          cart_key: cartKey,
          menu_id: null,
          name: cleanName,
          price: safePrice,
          qty: safeQty,
        },
      ]);
      showToast(`${cleanName} ditambahkan`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cart_key === cartKey ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeCartItem = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cart_key !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  // Sales actions
  const completeSale = useCallback(
    ({
      payment_method,
      cash_received,
    }: CompleteSaleInput): SaleTransaction | null => {
      if (cart.length === 0) return null;

      const items: SaleItem[] = cart.map((c) => ({
        menu_id: c.menu_id,
        name: c.name,
        price: c.price,
        qty: c.qty,
        subtotal: c.price * c.qty,
      }));
      const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
      const businessDate = getLocalDateString();

      const tx: SaleTransaction = {
        id: generateId('sale'),
        created_at: new Date().toISOString(),
        business_date: businessDate,
        items,
        total_amount: totalAmount,
        payment_method,
      };

      if (payment_method === 'TUNAI') {
        const received =
          cash_received && cash_received >= totalAmount
            ? Math.round(cash_received)
            : totalAmount;
        tx.cash_received = received;
        tx.change_amount = received - totalAmount;
      }

      if (appMode === 'firebase' && user) {
        runCloudMutation(
          () => firestoreService.saveSale(user.uid, tx),
          'Gagal menyimpan transaksi ke Firebase'
        );
      } else {
        setLocalSales((prev) => [tx, ...prev]);
      }

      setCart([]);
      setSelectedDate(businessDate);
      showToast(
        payment_method === 'TUNAI'
          ? 'Transaksi Tunai berhasil disimpan'
          : 'Transaksi QRIS berhasil disimpan'
      );
      return tx;
    },
    [cart, appMode, user, runCloudMutation, showToast]
  );

  const deleteSale = useCallback(
    (saleId: string) => {
      if (appMode === 'firebase' && user) {
        runCloudMutation(
          () => firestoreService.deleteSale(user.uid, saleId),
          'Gagal menghapus transaksi dari Firebase'
        );
      } else {
        setLocalSales((prev) => prev.filter((s) => s.id !== saleId));
      }
      showToast('Transaksi berhasil dihapus', 'info');
    },
    [appMode, user, runCloudMutation, showToast]
  );

  // Expense actions
  const addExpense = useCallback(
    (input: AddExpenseInput): ExpenseRecord => {
      const record: ExpenseRecord = {
        id: generateId('exp'),
        created_at: new Date().toISOString(),
        business_date:
          input.business_date || selectedDate || getLocalDateString(),
        title: input.title.trim(),
        category: input.category,
        amount: Math.round(input.amount),
        source: input.source,
      };

      if (appMode === 'firebase' && user) {
        runCloudMutation(
          () => firestoreService.saveExpense(user.uid, record),
          'Gagal menyimpan belanja ke Firebase'
        );
      } else {
        setLocalExpenses((prev) => [record, ...prev]);
        if (record.source === 'MODAL_PAGI') {
          const now = new Date().toISOString();
          setLocalCapital((prev) => {
            const nextBalance = prev.capitalBalance - record.amount;
            storageService.saveCapitalProfile(
              nextBalance,
              prev.capitalConfigured,
              now
            );
            return {
              ...prev,
              capitalBalance: nextBalance,
              capitalUpdatedAt: now,
            };
          });
        }
      }
      showToast(
        record.source === 'MODAL_PAGI'
          ? 'Belanja disimpan & saldo modal berkurang'
          : 'Catatan belanja dari laci disimpan'
      );
      return record;
    },
    [selectedDate, appMode, user, runCloudMutation, showToast]
  );

  const deleteExpense = useCallback(
    (expenseId: string) => {
      const target = dayExpenses.find((e) => e.id === expenseId) ||
        localExpenses.find((e) => e.id === expenseId);

      if (appMode === 'firebase' && user) {
        if (target) {
          runCloudMutation(
            () => firestoreService.deleteExpense(user.uid, target),
            'Gagal menghapus belanja dari Firebase'
          );
        }
      } else {
        setLocalExpenses((prev) => prev.filter((e) => e.id !== expenseId));
        if (target && target.source === 'MODAL_PAGI') {
          const now = new Date().toISOString();
          setLocalCapital((prev) => {
            const nextBalance = prev.capitalBalance + target.amount;
            storageService.saveCapitalProfile(
              nextBalance,
              prev.capitalConfigured,
              now
            );
            return {
              ...prev,
              capitalBalance: nextBalance,
              capitalUpdatedAt: now,
            };
          });
        }
      }
      showToast(
        target?.source === 'MODAL_PAGI'
          ? 'Belanja dihapus & saldo modal dikembalikan'
          : 'Catatan belanja dihapus',
        'info'
      );
    },
    [appMode, user, dayExpenses, localExpenses, runCloudMutation, showToast]
  );

  // Menu actions
  const addMenuItem = useCallback(
    (input: AddMenuInput): MenuItem => {
      const newItem: MenuItem = {
        id: generateId('menu'),
        name: input.name.trim(),
        price: Math.round(input.price),
        category: input.category,
        is_available: input.is_available ?? true,
        ...(input.image_url ? { image_url: input.image_url } : {}),
        created_at: new Date().toISOString(),
      };

      if (appMode === 'firebase' && user) {
        runCloudMutation(
          () => firestoreService.saveMenuItem(user.uid, newItem),
          'Gagal menambah menu ke Firebase'
        );
      } else {
        setLocalMenuItems((prev) => [...prev, newItem]);
      }
      showToast('Menu baru berhasil ditambahkan');
      return newItem;
    },
    [appMode, user, runCloudMutation, showToast]
  );

  const updateMenuItem = useCallback(
    (id: string, input: UpdateMenuInput) => {
      const existing = menuItems.find((m) => m.id === id);
      const updated: MenuItem = {
        id,
        name: input.name.trim(),
        price: Math.round(input.price),
        category: input.category,
        is_available: input.is_available,
        ...(input.image_url ? { image_url: input.image_url } : {}),
        created_at: existing?.created_at || new Date().toISOString(),
      };

      if (appMode === 'firebase' && user) {
        runCloudMutation(
          () => firestoreService.saveMenuItem(user.uid, updated),
          'Gagal menyimpan perubahan menu ke Firebase'
        );
      } else {
        setLocalMenuItems((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
      }
      showToast('Perubahan menu disimpan');
    },
    [menuItems, appMode, user, runCloudMutation, showToast]
  );

  const toggleMenuAvailability = useCallback(
    (id: string) => {
      const existing = menuItems.find((m) => m.id === id);
      if (!existing) return;
      const nextAvailable = !existing.is_available;
      const updated: MenuItem = { ...existing, is_available: nextAvailable };

      if (appMode === 'firebase' && user) {
        runCloudMutation(
          () => firestoreService.saveMenuItem(user.uid, updated),
          'Gagal mengubah status menu di Firebase'
        );
      } else {
        setLocalMenuItems((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
      }
      setCart((prev) =>
        nextAvailable ? prev : prev.filter((c) => c.menu_id !== id)
      );
      showToast(
        nextAvailable ? 'Menu ditandai Tersedia' : 'Menu ditandai Habis',
        'info'
      );
    },
    [menuItems, appMode, user, runCloudMutation, showToast]
  );

  const deleteMenuItem = useCallback(
    (id: string) => {
      if (appMode === 'firebase' && user) {
        runCloudMutation(
          () => firestoreService.deleteMenuItem(user.uid, id),
          'Gagal menghapus menu dari Firebase'
        );
      } else {
        setLocalMenuItems((prev) => prev.filter((item) => item.id !== id));
      }
      setCart((prev) => prev.filter((c) => c.menu_id !== id));
      showToast('Menu berhasil dihapus', 'info');
    },
    [appMode, user, runCloudMutation, showToast]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      isFirebaseConfigured,
      authLoading,
      dataLoading,
      user,
      appMode,
      syncState,
      isOnline,
      enterLocalMode,
      exitLocalMode,
      logout,
      hasLocalDataToImport,
      importLocalDataToCloud,
      activeTab,
      setActiveTab,
      selectedDate,
      setSelectedDate,
      todayDate,
      shopName,
      updateShopName,
      capitalBalance,
      capitalConfigured,
      capitalUpdatedAt,
      setCapitalBalance,
      addCapitalBalance,
      menuItems,
      sales: daySales,
      expenses: dayExpenses,
      cart,
      daySales,
      dayExpenses,
      dailySummary,
      todaySummary,
      cartCount,
      cartTotal,
      addMenuToCart,
      addCustomItemToCart,
      updateCartQty,
      removeCartItem,
      clearCart,
      completeSale,
      deleteSale,
      addExpense,
      deleteExpense,
      addMenuItem,
      updateMenuItem,
      toggleMenuAvailability,
      deleteMenuItem,
      toast,
      showToast,
      dismissToast,
      confirmDialog,
      requestConfirm,
      closeConfirm,
    }),
    [
      authLoading,
      dataLoading,
      user,
      appMode,
      syncState,
      isOnline,
      enterLocalMode,
      exitLocalMode,
      logout,
      hasLocalDataToImport,
      importLocalDataToCloud,
      activeTab,
      selectedDate,
      todayDate,
      shopName,
      updateShopName,
      capitalBalance,
      capitalConfigured,
      capitalUpdatedAt,
      setCapitalBalance,
      addCapitalBalance,
      menuItems,
      daySales,
      dayExpenses,
      cart,
      dailySummary,
      todaySummary,
      cartCount,
      cartTotal,
      addMenuToCart,
      addCustomItemToCart,
      updateCartQty,
      removeCartItem,
      clearCart,
      completeSale,
      deleteSale,
      addExpense,
      deleteExpense,
      addMenuItem,
      updateMenuItem,
      toggleMenuAvailability,
      deleteMenuItem,
      toast,
      showToast,
      dismissToast,
      confirmDialog,
      requestConfirm,
      closeConfirm,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp harus digunakan di dalam AppProvider');
  }
  return ctx;
}
