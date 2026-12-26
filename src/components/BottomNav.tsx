import { BarChart3, ShoppingBag, Store, UtensilsCrossed } from 'lucide-react';
import { ActiveTab } from '../types';
import { useApp } from '../context/AppContext';

const NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  icon: typeof Store;
}[] = [
  { id: 'kasir', label: 'Kasir', icon: Store },
  { id: 'belanja', label: 'Belanja', icon: ShoppingBag },
  { id: 'ringkasan', label: 'Ringkasan', icon: BarChart3 },
  { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
];

export function BottomNav() {
  const { activeTab, setActiveTab, cartCount } = useApp();

  return (
    <nav
      className="safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white shadow-nav"
      aria-label="Navigasi utama"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-4 px-2 py-1.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-xs font-bold transition active:scale-95 ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <span className="relative">
                <Icon
                  className={`h-6 w-6 ${isActive ? 'stroke-[2.5]' : 'stroke-[2]'}`}
                  aria-hidden="true"
                />
                {id === 'kasir' && cartCount > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-extrabold text-white shadow-sm">
                    {cartCount}
                  </span>
                )}
              </span>
              <span className="leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
