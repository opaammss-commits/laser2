import { useState } from 'react';
import { AlertCircle, Eye, RotateCcw } from 'lucide-react';
import {
  SYNC_CATEGORY_LABELS,
  SYNC_OPERATION_LABELS,
  formatPersianDateTime,
} from '../../data/denavandPlaceholder';
import type { SyncError } from '../../types/denavand';
import { toPersianDigits } from '../../utils/formatters';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';

interface DenavandErrorsProps {
  errors: SyncError[];
  isBusy: boolean;
  onRetryError: (errorId: string) => void;
  onRetryAll: () => void;
}

export function DenavandErrors({
  errors,
  isBusy,
  onRetryError,
  onRetryAll,
}: DenavandErrorsProps) {
  const [selectedError, setSelectedError] = useState<SyncError | null>(null);
  const activeErrors = errors.filter((e) => !e.resolved);
  const retryableCount = activeErrors.filter((e) => e.retryAvailable).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-500 dark:text-[#8b96aa]">
          عملیات‌های ناموفق هرگز به‌صورت بی‌صدا حذف نمی‌شوند و تا زمان بررسی یا تلاش مجدد در این بخش باقی می‌مانند.
        </p>

        {retryableCount > 0 && (
          <button
            type="button"
            disabled={isBusy}
            onClick={onRetryAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>تلاش مجدد همه ({toPersianDigits(retryableCount)})</span>
          </button>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
        {activeErrors.length === 0 ? (
          <EmptyState
            icon={<AlertCircle className="w-5 h-5" />}
            title="خطای فعالی برای بررسی وجود ندارد"
            description="در صورت بروز خطا هنگام آزمایش اتصال یا همگام‌سازی، شرح خطا، رکوردهای تحت تاثیر و امکان تلاش مجدد در این صفحه نمایش داده می‌شوند."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start border-collapse min-w-[840px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#10141b] text-xs font-medium text-slate-500 dark:text-[#8b96aa]">
                  <th className="py-3 px-4 text-start">زمان بروز خطا</th>
                  <th className="py-3 px-4 text-start">دسته / عملیات</th>
                  <th className="py-3 px-4 text-start">شرح خطا</th>
                  <th className="py-3 px-4 text-start">رکوردهای متأثر</th>
                  <th className="py-3 px-4 text-start">تلاش مجدد</th>
                  <th className="py-3 px-4 text-end">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#202632]">
                {activeErrors.map((err) => (
                  <tr
                    key={err.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-[#181e28] transition-colors"
                  >
                    <td className="py-3.5 px-4 text-xs tabular-nums text-slate-500 dark:text-[#8b96aa] whitespace-nowrap">
                      {formatPersianDateTime(err.occurredAt)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="text-xs font-medium text-slate-900 dark:text-[#edf0f5]">
                        {SYNC_CATEGORY_LABELS[err.categoryId]}
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-[#768298]">
                        {SYNC_OPERATION_LABELS[err.operationType]}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 max-w-[280px]">
                      <div className="text-xs font-medium text-rose-700 dark:text-rose-400 truncate" title={err.summary}>
                        {err.summary}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-[#a5b0c2] tabular-nums">
                      {err.affectedRecords.length > 0
                        ? `${toPersianDigits(err.affectedRecords.length)} مورد`
                        : 'عمومی'}
                    </td>
                    <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                      <span
                        className={
                          err.retryAvailable
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400 dark:text-[#6e7a90]'
                        }
                      >
                        {err.retryAvailable ? 'در دسترس' : 'غیرفعال'}
                        {err.retryCount > 0 ? ` · ${toPersianDigits(err.retryCount)} بار` : ''}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {err.retryAvailable && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onRetryError(err.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-200 dark:border-[#2c3545] text-slate-700 dark:text-[#cbd3e1] hover:bg-slate-100 dark:hover:bg-[#1f2633] disabled:opacity-45 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>تلاش مجدد</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedError(err)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-[#8b96aa] dark:hover:text-white dark:hover:bg-[#232b38] cursor-pointer"
                          title="مشاهده جزئیات خطا"
                          aria-label="مشاهده جزئیات خطا"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selectedError)}
        onClose={() => setSelectedError(null)}
        title="جزئیات خطا"
        maxWidthClass="max-w-lg"
      >
        {selectedError && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-lg border border-rose-500/30 bg-rose-500/5 text-rose-700 dark:text-rose-300 leading-6">
              <div className="font-semibold mb-1">{selectedError.summary}</div>
              <div>{selectedError.details}</div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-[#202632]">
              <div className="py-2.5 flex justify-between gap-4">
                <span className="text-slate-500 dark:text-[#8b96aa]">زمان ثبت</span>
                <span className="tabular-nums text-slate-900 dark:text-[#edf0f5]">
                  {formatPersianDateTime(selectedError.occurredAt)}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <span className="text-slate-500 dark:text-[#8b96aa]">تعداد دفعات تلاش مجدد</span>
                <span className="tabular-nums text-slate-900 dark:text-[#edf0f5]">
                  {toPersianDigits(selectedError.retryCount)}
                </span>
              </div>
            </div>

            {selectedError.affectedRecords.length > 0 && (
              <div>
                <div className="font-medium text-slate-700 dark:text-[#cbd3e1] mb-1.5">
                  رکوردهای تحت تاثیر:
                </div>
                <ul className="space-y-1 text-slate-500 dark:text-[#8b96aa] list-disc list-inside">
                  {selectedError.affectedRecords.map((rec) => (
                    <li key={rec}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-[#252c38]">
              {selectedError.retryAvailable && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    onRetryError(selectedError.id);
                    setSelectedError(null);
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
                >
                  تلاش مجدد
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedError(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-[#2d3646] text-slate-700 dark:text-[#cbd3e1] cursor-pointer"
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
