import {
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Home,
  ListOrdered,
  Moon,
  Palette,
  PieChart,
  Plus,
  Sun,
  User,
  Wallet,
} from 'lucide-react';
import type { ThemeMode } from '../types/expense';

export type AppTab = 'home' | 'transactions' | 'calendar' | 'analytics' | 'budgets' | 'settings';

export interface NavItemConfig {
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'transactions', label: 'Transactions', shortLabel: 'History', icon: ListOrdered },
  { id: 'calendar', label: 'Calendar', shortLabel: 'Calendar', icon: Calendar },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Analytics', icon: BarChart3 },
  { id: 'budgets', label: 'Budgets', shortLabel: 'Budgets', icon: PieChart },
  { id: 'settings', label: 'Profile & Settings', shortLabel: 'Profile', icon: User },
];

interface DesktopSidebarProps {
  activeTab: AppTab;
  collapsed: boolean;
  trackerName: string;
  userName: string;
  theme: ThemeMode;
  onSelectTab: (tab: AppTab) => void;
  onToggleCollapse: () => void;
  onToggleTheme: () => void;
  onOpenAddModal: () => void;
  onOpenThemeStudio?: () => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  activeTab,
  collapsed,
  trackerName,
  userName,
  theme,
  onSelectTab,
  onToggleCollapse,
  onToggleTheme,
  onOpenAddModal,
  onOpenThemeStudio,
}) => {
  const initials = userName.trim().slice(0, 1).toUpperCase() || 'P';

  return (
    <aside
      aria-label="Primary sidebar navigation"
      className={`sticky top-0 z-30 hidden h-dvh shrink-0 flex-col justify-between border-r border-emerald-900/20 bg-gradient-to-b from-[#075B46] via-[#064A39] to-[#063D32] text-white transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:flex dark:border-emerald-900/60 dark:from-[#06241C] dark:via-[#051B15] dark:to-[#041410] ${
        collapsed ? 'w-[84px]' : 'w-[260px]'
      }`}
    >
      {/* Top Brand & Collapse Toggle */}
      <div className="flex flex-col gap-6 p-4">
        <div
          className={`flex items-center ${
            collapsed ? 'justify-center' : 'justify-between'
          } gap-2 pt-1`}
        >
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex min-w-0 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F55A] rounded-xl"
            title={trackerName}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#C8F55A] text-[#063D32] shadow-md shadow-black/20">
              <Wallet className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0 overflow-hidden">
                <span className="block truncate font-display text-base font-extrabold tracking-tight text-white">
                  Gaikwad
                </span>
                <span className="block truncate text-[11px] font-medium text-emerald-200/80">
                  Expense Tracker
                </span>
              </div>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-emerald-100 transition-all hover:bg-white/20 hover:text-white active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-emerald-100 transition-all hover:bg-white/20 hover:text-white active:scale-95"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        {/* Quick Add Button */}
        <button
          type="button"
          onClick={onOpenAddModal}
          title="Add new transaction"
          className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#C8F55A] font-display text-sm font-bold text-[#063D32] shadow-lg shadow-black/15 transition-all hover:bg-[#d5f87a] active:scale-[0.98] ${
            collapsed ? 'px-0' : 'px-4'
          }`}
        >
          <Plus className="h-5 w-5 shrink-0" />
          {!collapsed && <span className="whitespace-nowrap">New Transaction</span>}
        </button>

        {/* Navigation Links */}
        <nav aria-label="Main menu" className="flex flex-col gap-1.5">
          {!collapsed && (
            <span className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-emerald-200/60">
              Menu
            </span>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                title={collapsed ? item.label : undefined}
                className={`group relative flex min-h-[46px] items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                  collapsed ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-white/15 text-white shadow-sm ring-1 ring-white/15'
                    : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {/* Active bar indicator */}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 bottom-2.5 left-1 w-1 rounded-full bg-[#C8F55A] transition-all"
                  />
                )}
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                    isActive
                      ? 'bg-[#C8F55A] text-[#063D32]'
                      : 'text-emerald-100/85 group-hover:text-white'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                {!collapsed && (
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Theme & Profile Footer */}
      <div className="flex flex-col gap-2.5 border-t border-white/10 p-4">
        {onOpenThemeStudio && (
          <button
            type="button"
            onClick={onOpenThemeStudio}
            title="Open Theme Studio (12 Prebuilt Themes, Wallpapers & Glassmorphism)"
            className={`flex min-h-[42px] items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-white/20 active:scale-[0.98] ${
              collapsed ? 'justify-center px-0' : ''
            }`}
          >
            <Palette className="h-4 w-4 shrink-0 text-[#C8F55A]" />
            {!collapsed && (
              <span className="truncate whitespace-nowrap">
                Theme Studio
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mint Mode' : 'Switch to Dark Forest Mode'}
          className={`flex min-h-[42px] items-center gap-3 rounded-2xl border border-white/10 bg-black/15 px-3 py-2 text-xs font-semibold text-emerald-100 transition-all hover:bg-white/10 hover:text-white active:scale-[0.98] ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 shrink-0 text-[#C8F55A]" />
          ) : (
            <Moon className="h-4 w-4 shrink-0 text-[#C8F55A]" />
          )}
          {!collapsed && (
            <span className="truncate whitespace-nowrap">
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('settings')}
          title="Open Profile & Settings"
          className={`flex min-h-[48px] items-center gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-white/10 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 font-display text-sm font-extrabold text-[#C8F55A] ring-1 ring-[#C8F55A]/40">
            {initials}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">{userName} Gaikwad</p>
              <p className="truncate text-[11px] text-emerald-200/75">Personal Workspace</p>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
