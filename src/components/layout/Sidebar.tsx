import { useEffect, useRef } from 'react';
import {
  ClipboardList,
  Cpu,
  FileCode2,
  Home,
  Layers,
  Moon,
  Sun,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { NavSection } from '../../types/lasercalc';
import { toPersianDigits } from '../../utils/formatters';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  openOrdersCount: number;
  lowStockCount: number;
}

const MANAGEMENT_ITEMS: {
  id: NavSection;
  label: string;
  icon: typeof Home;
}[] = [
  { id: 'dxf', label: 'محاسبه و نمایش DXF', icon: FileCode2 },
  { id: 'orders', label: 'مدیریت سفارش‌ها', icon: ClipboardList },
  { id: 'machines', label: 'مدیریت دستگاه‌ها', icon: Cpu },
  { id: 'customers', label: 'مدیریت مشتریان', icon: Users },
  { id: 'inventory', label: 'مدیریت مواد و انبار', icon: Layers },
  { id: 'finance', label: 'مدیریت مالی', icon: Wallet },
];

export function Sidebar({
  activeSection,
  onSelect,
  theme,
  onToggleTheme,
  mobileOpen,
  onCloseMobile,
  openOrdersCount,
  lowStockCount,
}: SidebarProps) {
  const mobileMenuRef = useRef<HTMLElement>(null);
  const onCloseMobileRef = useRef(onCloseMobile);
  onCloseMobileRef.current = onCloseMobile;

  useEffect(() => {
    if (!mobileOpen) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      const first = mobileMenuRef.current?.querySelector<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      (first ?? mobileMenuRef.current)?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseMobileRef.current();
        return;
      }
      if (event.key !== 'Tab' || !mobileMenuRef.current) return;

      const focusable = Array.from(
        mobileMenuRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

      if (focusable.length === 0) {
        event.preventDefault();
        mobileMenuRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;
      const focusIsInside = activeElement instanceof Node && mobileMenuRef.current.contains(activeElement);

      if (!focusIsInside) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (!(event.target instanceof Node) || !mobileMenuRef.current?.contains(event.target)) {
        const first = mobileMenuRef.current?.querySelector<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        (first ?? mobileMenuRef.current)?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', handleFocusIn);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocusIn);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [mobileOpen]);

  const handleSelect = (section: NavSection) => {
    onSelect(section);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#11151c] border-e border-slate-200 dark:border-[#222834]">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-[#222834] shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg"
        >
          <span className="w-8 h-8 rounded-lg bg-amber-600/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 24 24"
              className="w-4.5 h-4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2v6" />
              <path d="M9 8h6l-1.5 4h-3L9 8Z" />
              <path d="M12 12v6" />
              <path d="M4 20h16" />
              <path d="m8 16 4 2 4-2" />
            </svg>
          </span>
          <span
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-[#edf0f5] whitespace-nowrap"
            dir="ltr"
          >
            LaserCalc
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-[#8b96aa] dark:hover:bg-[#1b212c] cursor-pointer"
          aria-label="بستن منو"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1" aria-label="منوی اصلی">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          aria-current={activeSection === 'dashboard' ? 'page' : undefined}
          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            activeSection === 'dashboard'
              ? 'bg-amber-600/12 text-amber-700 dark:text-amber-400'
              : 'text-slate-600 dark:text-[#a5b0c2] hover:bg-slate-100 dark:hover:bg-[#1a202b] hover:text-slate-900 dark:hover:text-[#edf0f5]'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Home className="w-4 h-4 shrink-0" />
            <span className="truncate">داشبورد کارگاه</span>
          </span>
        </button>

        <div className="my-2.5 mx-2 h-px bg-slate-200 dark:bg-[#222834]" />

        <div className="px-3 pb-1 text-[11px] font-medium text-slate-400 dark:text-[#6e7a90]">
          بخش‌های مدیریت
        </div>

        {MANAGEMENT_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const trailingCount =
            item.id === 'orders' && openOrdersCount > 0
              ? openOrdersCount
              : item.id === 'inventory' && lowStockCount > 0
                ? lowStockCount
                : null;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-amber-600/12 text-amber-700 dark:text-amber-400'
                  : 'text-slate-600 dark:text-[#a5b0c2] hover:bg-slate-100 dark:hover:bg-[#1a202b] hover:text-slate-900 dark:hover:text-[#edf0f5]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {trailingCount !== null && (
                <span
                  className={`text-xs tabular-nums shrink-0 ${
                    item.id === 'inventory'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-400 dark:text-[#7a869c]'
                  }`}
                >
                  {toPersianDigits(trailingCount)}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Theme Footer */}
      <div className="px-3 py-3.5 border-t border-slate-200 dark:border-[#222834] shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-[#a5b0c2] hover:bg-slate-100 dark:hover:bg-[#1a202b] transition-colors cursor-pointer whitespace-nowrap"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600 shrink-0" />
            )}
            <span>{theme === 'dark' ? 'حالت روشن' : 'حالت تیره'}</span>
          </span>
          <span className="text-[11px] text-slate-400 dark:text-[#6e7a90]">
            {theme === 'dark' ? 'تیره' : 'روشن'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 z-30">
        {navContent}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-black/50 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        >
          <aside
            ref={mobileMenuRef}
            role="dialog"
            aria-modal="true"
            aria-label="منوی اصلی"
            tabIndex={-1}
            className="w-64 max-w-[82vw] h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
