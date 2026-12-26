import { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Cloud,
  CloudUpload,
  HardDrive,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Search,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { MenuCategory, MenuItem } from '../types';
import { useApp } from '../context/AppContext';
import { formatRupiah } from '../utils/currency';
import { compressMenuImage } from '../utils/image';
import { CurrencyInput } from '../components/CurrencyInput';
import { MenuPhoto } from '../components/MenuPhoto';

const MENU_CATEGORIES: MenuCategory[] = ['Makanan', 'Minuman', 'Tambahan'];

export function MenuPage() {
  const {
    shopName,
    updateShopName,
    menuItems,
    addMenuItem,
    updateMenuItem,
    toggleMenuAvailability,
    deleteMenuItem,
    requestConfirm,
    appMode,
    user,
    logout,
    exitLocalMode,
    hasLocalDataToImport,
    importLocalDataToCloud,
  } = useApp();

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<'Semua' | MenuCategory>(
    'Semua'
  );
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState(0);
  const [category, setCategory] = useState<MenuCategory>('Makanan');
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [imageError, setImageError] = useState('');
  const [nameError, setNameError] = useState('');
  const [priceError, setPriceError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isEditingShop, setIsEditingShop] = useState(false);
  const [draftShopName, setDraftShopName] = useState(shopName);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchCat =
        filterCategory === 'Semua' || item.category === filterCategory;
      const matchSearch = !q || item.name.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [menuItems, filterCategory, search]);

  const openAddForm = () => {
    setEditingItem(null);
    setName('');
    setPrice(0);
    setCategory('Makanan');
    setIsAvailable(true);
    setImageUrl('');
    setImageError('');
    setNameError('');
    setPriceError('');
    setIsFormOpen(true);
  };

  const openEditForm = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setPrice(item.price);
    setCategory(item.category);
    setIsAvailable(item.is_available);
    setImageUrl(item.image_url || '');
    setImageError('');
    setNameError('');
    setPriceError('');
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImageError('');
    setIsProcessingImage(true);
    try {
      const compressed = await compressMenuImage(file);
      setImageUrl(compressed);
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : 'Gagal memproses foto menu.'
      );
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSaveMenu = (e: React.FormEvent) => {
    e.preventDefault();
    let valid = true;

    if (!name.trim()) {
      setNameError('Mohon isi nama menu');
      valid = false;
    } else {
      setNameError('');
    }

    if (price <= 0) {
      setPriceError('Harga harus lebih dari Rp 0');
      valid = false;
    } else {
      setPriceError('');
    }

    if (!valid || isProcessingImage) return;

    if (editingItem) {
      updateMenuItem(editingItem.id, {
        name: name.trim(),
        price,
        category,
        is_available: isAvailable,
        image_url: imageUrl || undefined,
      });
    } else {
      addMenuItem({
        name: name.trim(),
        price,
        category,
        is_available: isAvailable,
        image_url: imageUrl || undefined,
      });
    }
    closeForm();
  };

  const handleDelete = (item: MenuItem) => {
    requestConfirm({
      title: 'Hapus Menu?',
      message: `Menu "${item.name}" (${formatRupiah(item.price)}) akan dihapus dari daftar. Riwayat transaksi lama tetap aman.`,
      confirmLabel: 'Ya, Hapus',
      onConfirm: () => deleteMenuItem(item.id),
    });
  };

  const handleSaveShopName = (e: React.FormEvent) => {
    e.preventDefault();
    updateShopName(draftShopName);
    setIsEditingShop(false);
  };

  const handleLogout = () => {
    requestConfirm({
      title: 'Keluar dari Akun?',
      message:
        'Semua data warung Anda sudah tersimpan aman di Cloud Firebase. Anda bisa masuk lagi kapan saja dari HP ini atau HP lain.',
      confirmLabel: 'Ya, Keluar',
      onConfirm: () => {
        void logout();
      },
    });
  };

  const handleImportLocal = () => {
    requestConfirm({
      title: 'Impor Data Lokal ke Cloud?',
      message:
        'Menu, transaksi, dan catatan belanja yang sebelumnya tersimpan di perangkat ini akan diunggah ke akun Firebase Anda.',
      confirmLabel: 'Ya, Impor',
      onConfirm: () => {
        void importLocalDataToCloud();
      },
    });
  };

  return (
    <div className="space-y-4 pb-28">
      {/* Status Akun & Cloud Firebase */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                appMode === 'firebase'
                  ? 'bg-blue-50 text-blue-600'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {appMode === 'firebase' ? (
                <Cloud className="h-5 w-5" />
              ) : (
                <HardDrive className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                {appMode === 'firebase'
                  ? 'Terhubung ke Firebase Cloud'
                  : 'Mode Lokal (Belum Login)'}
              </p>
              <p className="truncate text-sm font-extrabold text-slate-900">
                {appMode === 'firebase'
                  ? user?.displayName || user?.email || 'Akun Warung'
                  : 'Data tersimpan di HP ini saja'}
              </p>
              {appMode === 'firebase' && user?.email && (
                <p className="truncate text-xs font-medium text-slate-500">
                  {user.email}
                </p>
              )}
            </div>
          </div>

          {appMode === 'firebase' ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-3 text-xs font-extrabold text-rose-700 transition hover:bg-rose-100 active:scale-95"
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </button>
          ) : (
            <button
              type="button"
              onClick={exitLocalMode}
              className="min-h-[44px] shrink-0 rounded-2xl bg-blue-600 px-3.5 text-xs font-extrabold text-white transition hover:bg-blue-700 active:scale-95"
            >
              Login Cloud
            </button>
          )}
        </div>

        {appMode === 'firebase' && hasLocalDataToImport && (
          <button
            type="button"
            onClick={handleImportLocal}
            className="mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-4 text-xs font-extrabold text-blue-700 transition hover:bg-blue-100 active:scale-[0.99]"
          >
            <CloudUpload className="h-4 w-4" />
            Impor Data Lokal Lama ke Firebase
          </button>
        )}
      </div>

      {/* Nama Warung (tampil di Header & Laporan WA) */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-card">
        {!isEditingShop ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <Store className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  Nama Warung (Untuk Laporan WA)
                </p>
                <p className="truncate text-base font-extrabold text-slate-900">
                  {shopName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setDraftShopName(shopName);
                setIsEditingShop(true);
              }}
              className="min-h-[44px] shrink-0 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 active:scale-95"
            >
              Ubah
            </button>
          </div>
        ) : (
          <form onSubmit={handleSaveShopName} className="space-y-2.5">
            <label
              htmlFor="shop-name-input"
              className="block text-xs font-bold text-slate-600"
            >
              Ubah Nama Warung
            </label>
            <input
              id="shop-name-input"
              type="text"
              value={draftShopName}
              onChange={(e) => setDraftShopName(e.target.value)}
              placeholder="Contoh: Warung Bu Siti"
              className="min-h-[48px] w-full rounded-2xl border-2 border-slate-200 px-4 text-base font-bold text-slate-900 outline-none focus:border-emerald-600"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsEditingShop(false)}
                className="min-h-[44px] flex-1 rounded-2xl border border-slate-200 text-sm font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[44px] flex-1 rounded-2xl bg-emerald-600 text-sm font-bold text-white"
              >
                Simpan Nama
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Tombol Tambah Menu */}
      <button
        type="button"
        onClick={openAddForm}
        className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
      >
        <Plus className="h-5 w-5 stroke-[2.5]" />
        Tambah Menu Baru
      </button>

      {/* Pencarian & Filter */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama menu..."
          aria-label="Cari nama menu"
          className="min-h-[50px] w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-10 text-base font-medium text-slate-900 shadow-card outline-none transition focus:border-blue-500"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-100 text-slate-500"
            aria-label="Hapus pencarian"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {(['Semua', ...MENU_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCategory(cat)}
            className={`min-h-[42px] shrink-0 rounded-full px-4 text-sm font-bold transition active:scale-95 ${
              filterCategory === cat
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Daftar Menu */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-base font-bold text-slate-700">
            Belum ada menu yang cocok
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Tekan tombol "Tambah Menu Baru" untuk menambahkan dagangan warung.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {filteredItems.map((item) => (
            <li
              key={item.id}
              className={`rounded-3xl border bg-white p-4 shadow-card transition ${
                item.is_available
                  ? 'border-slate-200'
                  : 'border-slate-200 bg-slate-50 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl border border-slate-100 bg-slate-100">
                    <MenuPhoto
                      src={item.image_url}
                      alt={item.name}
                      category={item.category}
                      iconClassName="h-7 w-7"
                      className={!item.is_available ? 'grayscale' : ''}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                        {item.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.is_available
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {item.is_available ? 'Tersedia' : 'Habis'}
                      </span>
                    </div>
                    <h3 className="mt-1 truncate text-base font-extrabold text-slate-900">
                      {item.name}
                    </h3>
                    <p className="text-lg font-extrabold tabular-nums text-emerald-700">
                      {formatRupiah(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition hover:bg-blue-100 active:scale-95"
                    aria-label={`Ubah ${item.name}`}
                  >
                    <Pencil className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 transition hover:bg-rose-100 active:scale-95"
                    aria-label={`Hapus ${item.name}`}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Tombol Besar Ubah Status Tersedia / Habis */}
              <button
                type="button"
                onClick={() => toggleMenuAvailability(item.id)}
                className={`mt-3 flex min-h-[46px] w-full items-center justify-between rounded-2xl px-4 text-sm font-bold transition active:scale-[0.99] ${
                  item.is_available
                    ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                <span>
                  {item.is_available
                    ? 'Status: Masih Ada (Tekan jika habis)'
                    : 'Status: Sedang Habis (Tekan jika tersedia)'}
                </span>
                <span
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
                    item.is_available ? 'bg-emerald-600' : 'bg-slate-400'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      item.is_available ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Modal Tambah / Edit Menu */}
      {isFormOpen && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-form-title"
          onClick={closeForm}
        >
          <form
            onSubmit={handleSaveMenu}
            className="animate-slide-up max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="menu-form-title"
                className="text-xl font-extrabold text-slate-900"
              >
                {editingItem ? 'Ubah Menu' : 'Tambah Menu Baru'}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Upload / Preview Foto Menu */}
              <div>
                <p className="mb-1.5 text-sm font-bold text-slate-700">
                  Foto Menu{' '}
                  <span className="font-normal text-slate-400">(opsional)</span>
                </p>
                <div className="flex items-center gap-3">
                  <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50">
                    <MenuPhoto
                      src={imageUrl || undefined}
                      alt={name || 'Preview menu'}
                      category={category}
                      iconClassName="h-8 w-8"
                    />
                    {isProcessingImage && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/80">
                        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isProcessingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-3 text-xs font-extrabold text-slate-800 transition hover:bg-slate-50 active:scale-95 disabled:opacity-60"
                    >
                      <Camera className="h-4 w-4 text-emerald-600" />
                      {imageUrl ? 'Ganti Foto' : 'Pilih / Ambil Foto'}
                    </button>
                    {imageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setImageUrl('');
                          setImageError('');
                        }}
                        className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-2xl bg-rose-50 px-3 text-xs font-bold text-rose-600 transition hover:bg-rose-100 active:scale-95"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus Foto
                      </button>
                    )}
                  </div>
                </div>
                {imageError ? (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600">
                    {imageError}
                  </p>
                ) : (
                  <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                    Otomatis diperkecil agar ringan &amp; cepat dimuat di HP.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="menu-name-input"
                  className="mb-1.5 block text-sm font-bold text-slate-700"
                >
                  Nama Menu
                </label>
                <input
                  id="menu-name-input"
                  type="text"
                  autoFocus
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError && e.target.value.trim()) setNameError('');
                  }}
                  placeholder="Contoh: Nasi Rawon"
                  className={`min-h-[52px] w-full rounded-2xl border-2 bg-white px-4 text-base font-semibold text-slate-900 outline-none focus:border-emerald-600 ${
                    nameError ? 'border-rose-500' : 'border-slate-200'
                  }`}
                />
                {nameError && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">
                    {nameError}
                  </p>
                )}
              </div>

              <CurrencyInput
                id="menu-price-input"
                label="Harga Jual"
                value={price}
                onChange={(val) => {
                  setPrice(val);
                  if (priceError && val > 0) setPriceError('');
                }}
                error={priceError}
              />

              <div>
                <p className="mb-2 text-sm font-bold text-slate-700">
                  Kategori
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {MENU_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`min-h-[48px] rounded-2xl border-2 text-sm font-bold transition active:scale-95 ${
                        category === cat
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAvailable((v) => !v)}
                className={`flex min-h-[50px] w-full items-center justify-between rounded-2xl px-4 text-sm font-bold ${
                  isAvailable
                    ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                <span>
                  {isAvailable ? 'Status: Tersedia' : 'Status: Sedang Habis'}
                </span>
                <span
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    isAvailable ? 'bg-emerald-600' : 'bg-slate-400'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      isAvailable ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>

              <button
                type="submit"
                className="min-h-[54px] w-full rounded-2xl bg-emerald-600 px-5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
              >
                {editingItem ? 'Simpan Perubahan' : 'Simpan Menu'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
