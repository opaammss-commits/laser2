import { useState } from 'react';
import {
  Eye,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  SYNC_DIRECTION_LABELS,
  SYNC_STATUS_META,
  formatPersianDateTime,
} from '../../data/denavandPlaceholder';
import type { SyncCategory, SyncCategoryId } from '../../types/denavand';
import { toPersianDigits } from '../../utils/formatters';
import { Modal } from '../ui/Modal';

interface DenavandSyncManagerProps {
  categories: SyncCategory[];
  isSyncPaused: boolean;
  isBusy: boolean;
  onSyncAll: () => void;
  onSyncCategory: (categoryId: SyncCategoryId) => void;
  onToggleCategoryAuto: (categoryId: SyncCategoryId) => void;
  onPauseSync: () => void;
  onResumeSync: () => void;
}

export function DenavandSyncManager({
  categories,
  isSyncPaused,
  isBusy,
  onSyncAll,
  onSyncCategory,
  onToggleCategoryAuto,
  onPauseSync,
  onResumeSync,
}: DenavandSyncManagerProps) {
  const [detailCategory, setDetailCategory] = useState<SyncCategory | null>(null);

  return (
    <div className="space-y-5">
      {/* Important Pricing Protection Notice */}
      <div className="flex items-start gap-3 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 text-slate-800 dark:text-[#dce2ec]">
        <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm leading-6">
          <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
            قانون محافظت از قیمت فروش:
          </strong>{' '}
          نرم‌افزار LaserCalc هرگز قیمت فروش محصولات روی سایت DENAVAND را به‌صورت خودکار بازنویسی یا منتشر نمی‌کند. هزینه‌های تولید و قیمت‌های پیشنهادی فقط در فیلدهای اطلاعاتی جداگانه برای بازبینی مدیر سایت آماده می‌شوند.
        </div>
      </div>

      {/* Global Sync Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs sm:text-sm text-slate-500 dark:text-[#8b96aa]">
          مدیریت وضعیت {toPersianDigits(categories.length)} دسته همگام‌سازی
          {isSyncPaused && (
            <span className="ms-2 font-medium text-amber-600 dark:text-amber-400">
              (همگام‌سازی موقتاً متوقف شده است)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isBusy || isSyncPaused}
            onClick={onSyncAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-amber-600 hover:bg-amber-700 disabled:opacity-45 disabled:pointer-events-none text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${isBusy ? 'animate-spin' : ''}`} />
            <span>همگام‌سازی همه</span>
          </button>

          {isSyncPaused ? (
            <button
              type="button"
              onClick={onResumeSync}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-emerald-500/35 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              <span>ادامه همگام‌سازی</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPauseSync}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-200 dark:border-[#2e3748] text-slate-700 dark:text-[#cbd3e1] hover:bg-slate-50 dark:hover:bg-[#1c2330] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Pause className="w-4 h-4" />
              <span>توقف موقت</span>
            </button>
          )}
        </div>
      </div>

      {/* Categories Table */}
      <div className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start border-collapse min-w-[940px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#10141b] text-xs font-medium text-slate-500 dark:text-[#8b96aa]">
                <th className="py-3 px-4 text-start">دسته‌بندی</th>
                <th className="py-3 px-4 text-start">وضعیت</th>
                <th className="py-3 px-4 text-start">آخرین همگام‌سازی</th>
                <th className="py-3 px-4 text-start">در انتظار</th>
                <th className="py-3 px-4 text-start">موفق</th>
                <th className="py-3 px-4 text-start">ناموفق</th>
                <th className="py-3 px-4 text-start">خودکار</th>
                <th className="py-3 px-4 text-end">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#202632]">
              {categories.map((cat) => {
                const statusMeta = SYNC_STATUS_META[isSyncPaused ? 'paused' : cat.status];
                return (
                  <tr
                    key={cat.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-[#181e28] transition-colors"
                  >
                    <td className="py-3.5 px-4 max-w-[280px]">
                      <div className="font-medium text-slate-900 dark:text-[#edf0f5]">
                        {cat.label}
                      </div>
                      <div className="text-xs text-slate-400 dark:text-[#768298] mt-0.5">
                        {SYNC_DIRECTION_LABELS[cat.direction]}
                        {cat.pricingSafetyNote ? ' · قیمت فروش محافظت‌شده' : ''}
                      </div>
                    </td>
                    <td className={`py-3.5 px-4 text-xs font-medium whitespace-nowrap ${statusMeta.colorClass}`}>
                      {statusMeta.label}
                    </td>
                    <td className="py-3.5 px-4 text-xs tabular-nums text-slate-500 dark:text-[#8b96aa] whitespace-nowrap">
                      {formatPersianDateTime(cat.lastSyncAt)}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-xs text-slate-700 dark:text-[#cbd3e1]">
                      {toPersianDigits(cat.pendingCount)}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-xs text-emerald-600 dark:text-emerald-400">
                      {toPersianDigits(cat.successCount)}
                    </td>
                    <td
                      className={`py-3.5 px-4 tabular-nums text-xs ${
                        cat.failedCount > 0
                          ? 'text-rose-600 dark:text-rose-400 font-semibold'
                          : 'text-slate-500 dark:text-[#8b96aa]'
                      }`}
                    >
                      {toPersianDigits(cat.failedCount)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleCategoryAuto(cat.id)}
                        className={`text-xs font-medium cursor-pointer transition-colors ${
                          cat.autoSyncEnabled
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400 dark:text-[#6e7a90]'
                        }`}
                      >
                        {cat.autoSyncEnabled ? 'فعال' : 'غیرفعال'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy || isSyncPaused}
                          onClick={() => onSyncCategory(cat.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-200 dark:border-[#2c3545] text-slate-700 dark:text-[#cbd3e1] hover:bg-slate-100 dark:hover:bg-[#1f2633] disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>همگام‌سازی</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDetailCategory(cat)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-[#8b96aa] dark:hover:text-white dark:hover:bg-[#232b38] cursor-pointer"
                          title="مشاهده جزئیات"
                          aria-label="مشاهده جزئیات"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Category Details Modal */}
      <Modal
        open={Boolean(detailCategory)}
        onClose={() => setDetailCategory(null)}
        title={detailCategory ? `جزئیات همگام‌سازی: ${detailCategory.label}` : ''}
        maxWidthClass="max-w-lg"
      >
        {detailCategory && (
          <div className="space-y-4 text-sm">
            <p className="text-slate-600 dark:text-[#b4bece] leading-6">
              {detailCategory.description}
            </p>

            {detailCategory.pricingSafetyNote && (
              <div className="p-3.5 rounded-lg border border-emerald-500/30 bg-emerald-500/5 text-xs leading-5 text-emerald-800 dark:text-emerald-300">
                {detailCategory.pricingSafetyNote}
              </div>
            )}

            <div className="divide-y divide-slate-100 dark:divide-[#202632] text-xs">
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500 dark:text-[#8b96aa]">جهت تبادل داده</span>
                <span className="text-slate-900 dark:text-[#edf0f5]">
                  {SYNC_DIRECTION_LABELS[detailCategory.direction]}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500 dark:text-[#8b96aa]">وضعیت فعلی</span>
                <span className={SYNC_STATUS_META[detailCategory.status].colorClass}>
                  {SYNC_STATUS_META[detailCategory.status].label}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500 dark:text-[#8b96aa]">آخرین همگام‌سازی</span>
                <span className="tabular-nums text-slate-900 dark:text-[#edf0f5]">
                  {formatPersianDateTime(detailCategory.lastSyncAt)}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500 dark:text-[#8b96aa]">همگام‌سازی خودکار</span>
                <span className="text-slate-900 dark:text-[#edf0f5]">
                  {detailCategory.autoSyncEnabled ? 'فعال' : 'غیرفعال'}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-[#252c38]">
              <button
                type="button"
                onClick={() => setDetailCategory(null)}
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
