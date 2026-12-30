import { useMemo, useState } from 'react';
import { Eye, History } from 'lucide-react';
import {
  SYNC_CATEGORY_LABELS,
  SYNC_OPERATION_LABELS,
  SYNC_RESULT_META,
  formatPersianDateTime,
} from '../../data/denavandPlaceholder';
import type {
  SyncCategoryId,
  SyncHistoryItem,
  SyncHistoryResult,
  SyncOperationType,
} from '../../types/denavand';
import { formatNumber, toPersianDigits } from '../../utils/formatters';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';

interface DenavandHistoryProps {
  items: SyncHistoryItem[];
}

export function DenavandHistory({ items }: DenavandHistoryProps) {
  const [dateFilter, setDateFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<SyncCategoryId | 'system' | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<SyncHistoryResult | 'all'>('all');
  const [operationFilter, setOperationFilter] = useState<SyncOperationType | 'all'>('all');
  const [selectedItem, setSelectedItem] = useState<SyncHistoryItem | null>(null);

  const filtered = useMemo(() => {
    return [...items]
      .filter((item) => {
        if (dateFilter && item.date !== dateFilter) return false;
        if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) return false;
        if (statusFilter !== 'all' && item.result !== statusFilter) return false;
        if (operationFilter !== 'all' && item.operationType !== operationFilter) return false;
        return true;
      })
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [items, dateFilter, categoryFilter, statusFilter, operationFilter]);

  const hasActiveFilters =
    Boolean(dateFilter) ||
    categoryFilter !== 'all' ||
    statusFilter !== 'all' ||
    operationFilter !== 'all';

  return (
    <div className="space-y-4">
      {/* Filter Controls */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-[#8b96aa] mb-1">
            تاریخ
          </label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            dir="ltr"
            className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-xs font-mono text-slate-900 dark:text-[#edf0f5]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-[#8b96aa] mb-1">
            دسته‌بندی
          </label>
          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as SyncCategoryId | 'system' | 'all')
            }
            className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-xs text-slate-900 dark:text-[#edf0f5]"
          >
            <option value="all">همه دسته‌ها</option>
            {(Object.keys(SYNC_CATEGORY_LABELS) as (SyncCategoryId | 'system')[]).map((k) => (
              <option key={k} value={k}>
                {SYNC_CATEGORY_LABELS[k]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-[#8b96aa] mb-1">
            وضعیت / نتیجه
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as SyncHistoryResult | 'all')}
            className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-xs text-slate-900 dark:text-[#edf0f5]"
          >
            <option value="all">همه نتایج</option>
            {(Object.keys(SYNC_RESULT_META) as SyncHistoryResult[]).map((k) => (
              <option key={k} value={k}>
                {SYNC_RESULT_META[k].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-[#8b96aa] mb-1">
            نوع عملیات
          </label>
          <select
            value={operationFilter}
            onChange={(e) =>
              setOperationFilter(e.target.value as SyncOperationType | 'all')
            }
            className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-xs text-slate-900 dark:text-[#edf0f5]"
          >
            <option value="all">همه عملیات‌ها</option>
            {(Object.keys(SYNC_OPERATION_LABELS) as SyncOperationType[]).map((k) => (
              <option key={k} value={k}>
                {SYNC_OPERATION_LABELS[k]}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setDateFilter('');
                setCategoryFilter('all');
                setStatusFilter('all');
                setOperationFilter('all');
              }}
              className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
            >
              پاک‌کردن فیلترها
            </button>
          </div>
        )}
      </div>

      {/* History Table */}
      <div className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<History className="w-5 h-5" />}
            title={
              items.length === 0
                ? 'هنوز هیچ تاریخچه همگام‌سازی ثبت نشده است'
                : 'موردی مطابق فیلترهای انتخاب‌شده پیدا نشد'
            }
            description={
              items.length === 0
                ? 'پس از اتصال به سرویس پشتیبان DENAVAND یا اجرای آزمایش اتصال، سوابق عملیات در این جدول نمایش داده می‌شوند.'
                : 'فیلتر تاریخ، دسته‌بندی، نتیجه یا نوع عملیات را تغییر دهید.'
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#10141b] text-xs font-medium text-slate-500 dark:text-[#8b96aa]">
                  <th className="py-3 px-4 text-start">تاریخ و زمان</th>
                  <th className="py-3 px-4 text-start">دسته‌بندی</th>
                  <th className="py-3 px-4 text-start">نوع عملیات</th>
                  <th className="py-3 px-4 text-start">نتیجه</th>
                  <th className="py-3 px-4 text-start">تعداد رکورد</th>
                  <th className="py-3 px-4 text-start">مدت زمان</th>
                  <th className="py-3 px-4 text-end">جزئیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#202632]">
                {filtered.map((item) => {
                  const resMeta = SYNC_RESULT_META[item.result];
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-[#181e28] transition-colors"
                    >
                      <td className="py-3.5 px-4 text-xs tabular-nums text-slate-600 dark:text-[#a5b0c2] whitespace-nowrap">
                        {formatPersianDateTime(item.timestamp)}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-slate-900 dark:text-[#edf0f5] whitespace-nowrap">
                        {SYNC_CATEGORY_LABELS[item.categoryId]}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-[#cbd3e1] whitespace-nowrap">
                        {SYNC_OPERATION_LABELS[item.operationType]}
                      </td>
                      <td className={`py-3.5 px-4 text-xs font-medium whitespace-nowrap ${resMeta.colorClass}`}>
                        {resMeta.label}
                      </td>
                      <td className="py-3.5 px-4 text-xs tabular-nums text-slate-700 dark:text-[#cbd3e1]">
                        {toPersianDigits(item.processedRecords)}
                      </td>
                      <td className="py-3.5 px-4 text-xs tabular-nums text-slate-500 dark:text-[#8b96aa] whitespace-nowrap">
                        {formatNumber(item.durationMs)} میلی‌ثانیه
                      </td>
                      <td className="py-3.5 px-4 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-[#8b96aa] dark:hover:text-white dark:hover:bg-[#232b38] cursor-pointer"
                          aria-label="مشاهده جزئیات"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title="جزئیات رویداد همگام‌سازی"
        maxWidthClass="max-w-lg"
      >
        {selectedItem && (
          <div className="space-y-4 text-xs">
            <div className="divide-y divide-slate-100 dark:divide-[#202632]">
              <div className="py-2.5 flex justify-between gap-4">
                <span className="text-slate-500 dark:text-[#8b96aa]">زمان ثبت</span>
                <span className="tabular-nums text-slate-900 dark:text-[#edf0f5]">
                  {formatPersianDateTime(selectedItem.timestamp)}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <span className="text-slate-500 dark:text-[#8b96aa]">دسته و عملیات</span>
                <span className="text-slate-900 dark:text-[#edf0f5]">
                  {SYNC_CATEGORY_LABELS[selectedItem.categoryId]} ·{' '}
                  {SYNC_OPERATION_LABELS[selectedItem.operationType]}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <span className="text-slate-500 dark:text-[#8b96aa]">نتیجه</span>
                <span className={SYNC_RESULT_META[selectedItem.result].colorClass}>
                  {SYNC_RESULT_META[selectedItem.result].label}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <span className="text-slate-500 dark:text-[#8b96aa]">تعداد رکورد پردازش‌شده</span>
                <span className="tabular-nums text-slate-900 dark:text-[#edf0f5]">
                  {toPersianDigits(selectedItem.processedRecords)}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <span className="text-slate-500 dark:text-[#8b96aa]">منشأ گزارش</span>
                <span className="text-slate-700 dark:text-[#cbd3e1]">
                  {selectedItem.isLocalDiagnostic ? 'تشخیص محلی رابط کاربری' : 'سرویس پشتیبان DENAVAND'}
                </span>
              </div>
            </div>

            {selectedItem.errorDetails && (
              <div className="p-3.5 rounded-lg border border-rose-500/30 bg-rose-500/5 text-rose-700 dark:text-rose-300 leading-5">
                {selectedItem.errorDetails}
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-[#252c38]">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 dark:bg-[#232b38] text-white cursor-pointer"
              >
                بستن
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
