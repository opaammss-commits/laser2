import { Menu, Moon, Sun } from 'lucide-react';
import type { NavSection } from '../../types/lasercalc';

interface HeaderProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onQuickDxf: () => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'داشبورد کارگاه',
  dxf: 'محاسبه و نمایش DXF',
  orders: 'مدیریت سفارش‌ها',
  machines: 'مدیریت دستگاه‌ها',
  customers: 'مدیریت مشتریان',
  inventory: 'مدیریت مواد و انبار',
  finance: 'مدیریت مالی',
};

export function Header({
  activeSection,
  onOpenMobileMenu,
  theme,
  onToggleTheme,
  onQuickDxf,
}: HeaderProps) {
  return (
    <header className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 border-b border-slate-200 dark:border-[#222834] bg-white/90 dark:bg-[#11151c]/90 backdrop-blur-sm sticky top-0 z-20 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ms-2 rounded-lg text-slate-600 dark:text-[#a5b0c2] hover:bg-slate-100 dark:hover:bg-[#1b212c] cursor-pointer shrink-0"
          aria-label="باز کردن منو"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 title={SECTION_TITLES[activeSection]} className="text-base sm:text-lg font-semibold text-slate-900 dark:text-[#edf0f5] truncate whitespace-nowrap">
          {SECTION_TITLES[activeSection]}
        </h1>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-[#a5b0c2] hover:bg-slate-100 dark:hover:bg-[#1b212c] cursor-pointer shrink-0"
          aria-label={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تیره'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        {activeSection !== 'dxf' && (
          <button
            type="button"
            onClick={onQuickDxf}
            className="px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            محاسبه فایل DXF
          </button>
        )}
      </div>
    </header>
  );
}
