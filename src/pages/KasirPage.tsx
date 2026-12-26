import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Minus,
  PenLine,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { MenuCategory, PaymentMethod, SaleTransaction } from '../types';
import { useApp } from '../context/AppContext';
import { formatRupiah } from '../utils/currency';
import { CustomPriceModal } from '../components/CustomPriceModal';
import { CheckoutModal } from '../components/CheckoutModal';
import { ReceiptModal } from '../components/ReceiptModal';
import { MenuPhoto } from '../components/MenuPhoto';

const CATEGORY_TABS: ('Semua' | MenuCategory)[] = [
  'Semua',
  'Makanan',
  'Minuman',
  'Tambahan',
];

const CATEGORY_BADGE_CLASS: Record<MenuCategory, string> = {
  Makanan: 'bg-orange-50 text-orange-700 border-orange-200',
  Minuman: 'bg-sky-50 text-sky-700 border-sky-200',
  Tambahan: 'bg-purple-50 text-purple-700 border-purple-200',
};

export function KasirPage() {
  const {
    menuItems,
    cart,
    cartCount,
    cartTotal,
    addMenuToCart,
    addCustomItemToCart,
    updateCartQty,
    removeCartItem,
    clearCart,
    completeSale,
    requestConfirm,
    setActiveTab,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<
    'Semua' | MenuCategory
  >('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCartExpanded, setIsCartExpanded] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<SaleTransaction | null>(null);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchCategory =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchSearch = !q || item.name.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const cartQtyByMenuId = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cart) {
      if (item.menu_id) {
        map[item.menu_id] = (map[item.menu_id] || 0) + item.qty;
      }
    }
    return map;
  }, [cart]);

  const handleConfirmSale = (
    paymentMethod: PaymentMethod,
    cashReceived?: number
  ) => {
    const tx = completeSale({
      payment_method: paymentMethod,
      cash_received: cashReceived,
    });
    if (tx) {
      setIsCartExpanded(false);
      setLastReceipt(tx);
    }
  };

  const handleClearCart = () => {
    requestConfirm({
      title: 'Kosongkan Keranjang?',
      message: 'Semua pesanan yang belum dibayar akan dihapus dari keranjang.',
      confirmLabel: 'Ya, Kosongkan',
      onConfirm: () => {
        clearCart();
        setIsCartExpanded(false);
      },
    });
  };

  return (
    <div className={cartCount > 0 ? 'pb-44' : 'pb-28'}>
      {/* Aksi cepat: Input Harga Bebas + Cari Menu */}
      <div className="mb-3 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={() => setIsCustomOpen(true)}
          className="flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 text-sm font-extrabold text-amber-800 shadow-card transition hover:bg-amber-100 active:scale-[0.98] sm:w-auto"
        >
          <PenLine className="h-5 w-5" />
          Input Harga Bebas
        </button>

        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari menu..."
            aria-label="Cari menu"
            className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-10 text-base font-medium text-slate-900 shadow-card outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-100 text-slate-500"
              aria-label="Hapus pencarian"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Kategori */}
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1">
        {CATEGORY_TABS.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[44px] shrink-0 rounded-full px-4 text-sm font-bold transition active:scale-95 ${
                isActive
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Grid Kartu Menu */}
      {menuItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-lg font-extrabold text-slate-800">
            Belum ada menu warung
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
            Tambahkan menu beserta fotonya di tab Menu agar mudah dipilih saat
            melayani pembeli, atau langsung pakai Input Harga Bebas.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className="mt-5 inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
          >
            <Plus className="h-5 w-5" />
            Tambah Menu Pertama
          </button>
        </div>
      ) : filteredMenu.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-base font-bold text-slate-700">
            Menu tidak ditemukan
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Coba ganti kategori, hapus pencarian, atau pakai tombol Input Harga
            Bebas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {filteredMenu.map((item) => {
            const qtyInCart = cartQtyByMenuId[item.id] || 0;
            const isAvailable = item.is_available;

            return (
              <div
                key={item.id}
                className={`relative flex flex-col overflow-hidden rounded-3xl border-2 bg-white shadow-card transition ${
                  !isAvailable
                    ? 'border-slate-200 bg-slate-100 opacity-75'
                    : qtyInCart > 0
                      ? 'border-emerald-600 bg-emerald-50/40'
                      : 'border-slate-100 hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => addMenuToCart(item)}
                  className="flex flex-1 flex-col items-stretch text-left active:scale-[0.98] disabled:cursor-not-allowed"
                >
                  {/* Foto Menu (rasio 4:3) */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <MenuPhoto
                      src={item.image_url}
                      alt={item.name}
                      category={item.category}
                      className={!isAvailable ? 'grayscale' : ''}
                    />
                    <span
                      className={`absolute left-2 top-2 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-sm backdrop-blur-sm ${
                        isAvailable
                          ? CATEGORY_BADGE_CLASS[item.category]
                          : 'border-slate-300 bg-slate-800/80 text-white'
                      }`}
                    >
                      {isAvailable ? item.category : 'Habis'}
                    </span>
                    {!isAvailable && (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900/35">
                        <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                          Habis
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-3">
                    <h3 className="line-clamp-2 text-[14px] font-extrabold leading-snug text-slate-900">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-base font-extrabold tabular-nums text-emerald-700">
                      {formatRupiah(item.price)}
                    </p>
                  </div>
                </button>

                {/* Kontrol qty cepat jika sudah ada di keranjang */}
                {qtyInCart > 0 && isAvailable && (
                  <div className="px-2.5 pb-2.5">
                    <div className="flex items-center justify-between gap-1 rounded-2xl bg-white p-1 ring-1 ring-emerald-200">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, -1)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition active:scale-95"
                        aria-label={`Kurangi ${item.name}`}
                      >
                        <Minus className="h-4 w-4 stroke-[2.5]" />
                      </button>
                      <span className="text-base font-extrabold tabular-nums text-emerald-800">
                        {qtyInCart}
                      </span>
                      <button
                        type="button"
                        onClick={() => addMenuToCart(item)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white transition active:scale-95"
                        aria-label={`Tambah ${item.name}`}
                      >
                        <Plus className="h-4 w-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                )}

                {qtyInCart > 0 && (
                  <span className="absolute right-2 top-2 flex h-7 min-w-[28px] items-center justify-center rounded-full bg-emerald-600 px-1.5 text-xs font-extrabold text-white shadow-md ring-2 ring-white">
                    {qtyInCart}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Panel Keranjang Mengambang */}
      {cartCount > 0 && (
        <div className="fixed bottom-[72px] left-0 right-0 z-30 px-3 pb-2 safe-bottom">
          <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-float">
            {isCartExpanded && (
              <div className="max-h-60 overflow-y-auto border-b border-slate-100 p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-800">
                    Daftar Pesanan ({cartCount} porsi)
                  </h3>
                  <button
                    type="button"
                    onClick={handleClearCart}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Kosongkan
                  </button>
                </div>
                <ul className="space-y-2.5">
                  {cart.map((item) => (
                    <li
                      key={item.cart_key}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 p-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {item.name}
                          {item.menu_id === null && (
                            <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              Bebas
                            </span>
                          )}
                        </p>
                        <p className="text-xs font-semibold tabular-nums text-slate-500">
                          {formatRupiah(item.price)} × {item.qty} ={' '}
                          <span className="text-slate-800">
                            {formatRupiah(item.price * item.qty)}
                          </span>
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cart_key, -1)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 active:scale-95"
                          aria-label={`Kurangi ${item.name}`}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-6 text-center text-sm font-extrabold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cart_key, 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white active:scale-95"
                          aria-label={`Tambah ${item.name}`}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCartItem(item.cart_key)}
                          className="ml-1 flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 active:scale-95"
                          aria-label={`Hapus ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 bg-slate-900 p-3 text-white">
              <button
                type="button"
                onClick={() => setIsCartExpanded((v) => !v)}
                className="flex min-h-[52px] min-w-0 flex-1 items-center gap-3 rounded-2xl px-2 text-left transition hover:bg-white/10"
              >
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <ShoppingCart className="h-5 w-5" />
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-slate-900">
                    {cartCount}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-300">
                    <span>{cartCount} porsi</span>
                    {isCartExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronUp className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <p className="truncate text-xl font-extrabold tabular-nums leading-tight">
                    {formatRupiah(cartTotal)}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsCheckoutOpen(true)}
                className="min-h-[52px] shrink-0 rounded-2xl bg-emerald-500 px-6 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-400 active:scale-95"
              >
                Bayar
              </button>
            </div>
          </div>
        </div>
      )}

      <CustomPriceModal
        isOpen={isCustomOpen}
        onClose={() => setIsCustomOpen(false)}
        onAdd={addCustomItemToCart}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        total={cartTotal}
        onConfirmSale={handleConfirmSale}
      />

      <ReceiptModal
        transaction={lastReceipt}
        onClose={() => setLastReceipt(null)}
      />
    </div>
  );
}
