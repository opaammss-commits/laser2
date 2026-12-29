import {
  AlertTriangle,
  ArrowLeft,
  FileCode2,
  TrendingUp,
} from 'lucide-react';
import type {
  ActivityItem,
  Customer,
  MaterialItem,
  NavSection,
  Order,
} from '../../types/lasercalc';
import {
  ORDER_STATUS_META,
  formatPersianDate,
  formatToman,
  toPersianDigits,
} from '../../utils/formatters';

interface DashboardViewProps {
  orders: Order[];
  customers: Customer[];
  materials: MaterialItem[];
  monthlyRevenue: number;
  monthlyProfit: number;
  activities: ActivityItem[];
  onNavigate: (section: NavSection) => void;
}

export function DashboardView({
  orders,
  customers,
  materials,
  monthlyRevenue,
  monthlyProfit,
  activities,
  onNavigate,
}: DashboardViewProps) {
  const newOrders = orders.filter((o) => o.status === 'new');
  const inProgressOrders = orders.filter((o) => o.status === 'in_progress');
  const activeOrders = [...orders]
    .filter((o) => o.status === 'new' || o.status === 'in_progress')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const lowStockMaterials = materials.filter(
    (m) => m.fullSheets <= m.lowStockThreshold,
  );

  const getCustomerName = (id: string) =>
    customers.find((c) => c.id === id)?.name ?? 'مشتری نامشخص';

  return (
    <div className="space-y-6">
      {/* Quick DXF Action Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-[#edf0f5]">
            شروع سریع محاسبه برش و حکاکی
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-[#8b96aa]">
            فایل DXF را وارد کنید، مسیرها را ببینید و در چند ثانیه قیمت و زمان کار را محاسبه کنید.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('dxf')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <FileCode2 className="w-4 h-4" />
          <span>ورود به محاسبه DXF</span>
        </button>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="min-w-0 text-start p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] hover:border-slate-300 dark:hover:border-[#343e50] transition-colors cursor-pointer"
        >
          <div className="text-xs text-slate-500 dark:text-[#8b96aa]">سفارش‌های جدید</div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-sky-600 dark:text-sky-400">
            {toPersianDigits(newOrders.length)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">در انتظار شروع کار</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="min-w-0 text-start p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] hover:border-slate-300 dark:hover:border-[#343e50] transition-colors cursor-pointer"
        >
          <div className="text-xs text-slate-500 dark:text-[#8b96aa]">در حال انجام</div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {toPersianDigits(inProgressOrders.length)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">سفارش‌های روی میز کار</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('inventory')}
          className="min-w-0 text-start p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] hover:border-slate-300 dark:hover:border-[#343e50] transition-colors cursor-pointer"
        >
          <div className="text-xs text-slate-500 dark:text-[#8b96aa]">مواد کم‌موجودی</div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
            {toPersianDigits(lowStockMaterials.length)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">نیاز به شارژ انبار</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('finance')}
          className="min-w-0 text-start p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] hover:border-slate-300 dark:hover:border-[#343e50] transition-colors cursor-pointer"
        >
          <div className="text-xs text-slate-500 dark:text-[#8b96aa]">مجموع درآمد ثبت‌شده</div>
          <div className="mt-2 max-w-full break-words text-lg font-bold tabular-nums text-slate-900 dark:text-[#edf0f5]">
            {formatToman(monthlyRevenue)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">مجموع دریافتی ثبت‌شده</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('finance')}
          className="min-w-0 text-start p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] hover:border-slate-300 dark:hover:border-[#343e50] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#8b96aa]">
            <span>سود خالص ثبت‌شده</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="mt-2 max-w-full break-words text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatToman(monthlyProfit)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">پس از کسر هزینه‌ها</div>
        </button>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Active Orders (oldest first) */}
        <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#252c38]">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
                سفارش‌های فعال (قدیمی‌ترین ابتدا)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>مشاهده همه</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          {activeOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-[#8b96aa]">
              در حال حاضر سفارش فعالی ثبت نشده است.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#202632]">
              {activeOrders.map((order) => {
                const status = ORDER_STATUS_META[order.status];
                return (
                  <div
                    key={order.id}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#191f2a] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-[#edf0f5] truncate" title={order.description}>
                        {order.description}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#8b96aa]">
                        <span>{getCustomerName(order.customerId)}</span>
                        <span>·</span>
                        <span className="tabular-nums">{formatPersianDate(order.date)}</span>
                        <span>·</span>
                        <span className={`font-medium ${status.colorClass}`}>{status.label}</span>
                      </div>
                    </div>
                    <div className="text-sm font-semibold tabular-nums text-slate-900 dark:text-[#edf0f5] shrink-0 max-w-full sm:max-w-[45%] text-end whitespace-normal break-words">
                      {formatToman(order.totalAmount)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Low Stock + Recent Activity */}
        <div className="xl:col-span-5 space-y-5">
          {/* Low Stock Alerts */}
          <section className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#252c38]">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                <span>هشدار کمبود موجودی</span>
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                مدیریت انبار
              </button>
            </div>
            {lowStockMaterials.length === 0 ? (
              <div className="p-6 text-xs text-slate-500 dark:text-[#8b96aa]">
                موجودی همه متریال‌ها در وضعیت مناسب است.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#202632]">
                {lowStockMaterials.map((item) => (
                  <div
                    key={item.id}
                    className="px-5 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-[#edf0f5] truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-[#8b96aa] tabular-nums">
                        {toPersianDigits(item.sheetWidthCm)}×{toPersianDigits(item.sheetHeightCm)} سانتی‌متر
                      </div>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-rose-600 dark:text-rose-400 shrink-0">
                      {toPersianDigits(item.fullSheets)} ورق
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Activity */}
          <section className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-[#252c38]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
                فعالیت‌های اخیر کارگاه
              </h3>
            </div>
            {activities.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-slate-500 dark:text-[#8b96aa]">
                هنوز فعالیتی ثبت نشده است.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#202632]">
                {activities.slice(0, 4).map((act) => (
                  <button
                  key={act.id}
                  type="button"
                  onClick={() => onNavigate(act.section)}
                  className="w-full text-start px-5 py-3 hover:bg-slate-50 dark:hover:bg-[#191f2a] transition-colors cursor-pointer"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-slate-800 dark:text-[#e2e7f0] truncate">
                      {act.title}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-[#768298] shrink-0 whitespace-nowrap">
                      {act.timeLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8b96aa] truncate">
                    {act.detail}
                  </p>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
