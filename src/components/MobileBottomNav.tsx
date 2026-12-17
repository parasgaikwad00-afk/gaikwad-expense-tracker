import React from 'react';
import { NAV_ITEMS, type AppTab } from './DesktopSidebar';

interface MobileBottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed right-3 bottom-3 left-3 z-40 mx-auto max-w-md md:hidden"
    >
      <div className="flex items-center justify-between gap-1 rounded-[28px] border border-emerald-700/40 bg-[#063D32]/95 p-1.5 shadow-2xl shadow-[#063D32]/45 backdrop-blur-md dark:border-emerald-800/70 dark:bg-[#051F18]/95">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.label}
              className={`relative flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] px-1.5 py-1.5 transition-all duration-200 active:scale-95 ${
                isActive
                  ? 'bg-[#C8F55A] text-[#063D32] shadow-sm'
                  : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span
                className={`max-w-full truncate text-[10px] leading-tight ${
                  isActive ? 'font-extrabold' : 'font-medium'
                }`}
              >
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
