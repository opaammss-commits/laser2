import {
  Activity,
  AlertCircle,
  Link2,
  RefreshCw,
  Settings,
  Unplug,
  Wifi,
} from 'lucide-react';
import {
  CONNECTION_HEALTH_META,
  CONNECTION_STATUS_META,
  formatPersianDateTime,
} from '../../data/denavandPlaceholder';
import type {
  DenavandConnectionState,
  DeviceInfo,
  IntegrationSettings,
  SyncCategory,
  SyncError,
} from '../../types/denavand';
import { toPersianDigits } from '../../utils/formatters';

interface DenavandDashboardProps {
  connectionState: DenavandConnectionState;
  settings: IntegrationSettings;
  currentDevice: DeviceInfo | undefined;
  categories: SyncCategory[];
  errors: SyncError[];
  isBusy: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onTestConnection: () => void;
  onSyncNow: () => void;
  onOpenSettings: () => void;
  onOpenErrors: () => void;
  onOpenSync: () => void;
}

export function DenavandDashboard({
  connectionState,
  settings,
  currentDevice,
  categories,
  errors,
  isBusy,
  onConnect,
  onDisconnect,
  onTestConnection,
  onSyncNow,
  onOpenSettings,
  onOpenErrors,
  onOpenSync,
}: DenavandDashboardProps) {
  const statusMeta = CONNECTION_STATUS_META[connectionState.status];
  const healthMeta = CONNECTION_HEALTH_META[connectionState.health];
  const pendingTasksCount = categories.reduce((sum, cat) => sum + cat.pendingCount, 0);
  const unresolvedErrorsCount = errors.filter((e) => !e.resolved).length;

  return (
    <div className="space-y-5">
      {/* Primary Connection Status Surface */}
      <section className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] p-5 sm:p-6">
        <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-[#8b96aa]">
              وضعیت فعلی اتصال
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className={`text-xl font-bold ${statusMeta.colorClass}`}>
                {statusMeta.label}
              </h2>
              <span className="text-slate-300 dark:text-[#343e50]">·</span>
              <span className={`text-xs font-medium ${healthMeta.colorClass}`}>
                سلامت اتصال: {healthMeta.label}
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-6 text-slate-600 dark:text-[#a5b0c2] max-w-2xl">
              {connectionState.statusMessage}
            </p>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isBusy}
              onClick={onConnect}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-amber-600 hover:bg-amber-700 disabled:opacity-55 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Link2 className="w-4 h-4" />
              <span>اتصال</span>
            </button>
            <button
              type="button"
              disabled={isBusy || connectionState.status === 'not_configured' || connectionState.status === 'disconnected'}
              onClick={onDisconnect}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-200 dark:border-[#2e3748] text-slate-700 dark:text-[#cbd3e1] hover:bg-slate-50 dark:hover:bg-[#1c2330] disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Unplug className="w-4 h-4" />
              <span>قطع اتصال</span>
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={onTestConnection}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-200 dark:border-[#2e3748] text-slate-700 dark:text-[#cbd3e1] hover:bg-slate-50 dark:hover:bg-[#1c2330] disabled:opacity-55 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Wifi className={`w-4 h-4 ${isBusy ? 'animate-pulse' : ''}`} />
              <span>آزمایش اتصال</span>
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={onSyncNow}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-200 dark:border-[#2e3748] text-slate-700 dark:text-[#cbd3e1] hover:bg-slate-50 dark:hover:bg-[#1c2330] disabled:opacity-55 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${isBusy ? 'animate-spin' : ''}`} />
              <span>همگام‌سازی اکنون</span>
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-200 dark:border-[#2e3748] text-slate-700 dark:text-[#cbd3e1] hover:bg-slate-50 dark:hover:bg-[#1c2330] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Settings className="w-4 h-4" />
              <span>تنظیمات اتصال</span>
            </button>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
          <div className="text-xs text-slate-500 dark:text-[#8b96aa]">آخرین همگام‌سازی موفق</div>
          <div className="mt-2 text-sm font-semibold tabular-nums text-slate-900 dark:text-[#edf0f5]">
            {formatPersianDateTime(connectionState.lastSuccessfulSyncAt)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">
            اتصال فعال ثبت نشده است
          </div>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
          <div className="text-xs text-slate-500 dark:text-[#8b96aa]">همگام‌سازی بعدی</div>
          <div className="mt-2 text-sm font-semibold tabular-nums text-slate-900 dark:text-[#edf0f5]">
            {settings.autoSyncEnabled && connectionState.status === 'connected'
              ? formatPersianDateTime(connectionState.nextScheduledSyncAt)
              : 'زمان‌بندی غیرفعال'}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">
            {settings.autoSyncEnabled
              ? `هر ${toPersianDigits(settings.syncIntervalMinutes)} دقیقه`
              : 'همگام‌سازی خودکار خاموش است'}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSync}
          className="text-start p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] hover:border-slate-300 dark:hover:border-[#343e50] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#8b96aa]">
            <span>موارد در صف همگام‌سازی</span>
            <Activity className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-[#edf0f5]">
            {toPersianDigits(pendingTasksCount)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">
            مشاهده وضعیت دسته‌ها
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenErrors}
          className="text-start p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] hover:border-slate-300 dark:hover:border-[#343e50] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#8b96aa]">
            <span>خطاهای همگام‌سازی</span>
            <AlertCircle
              className={`w-4 h-4 ${unresolvedErrorsCount > 0 ? 'text-rose-500' : 'text-slate-400'}`}
            />
          </div>
          <div
            className={`mt-2 text-2xl font-bold tabular-nums ${
              unresolvedErrorsCount > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-900 dark:text-[#edf0f5]'
            }`}
          >
            {toPersianDigits(unresolvedErrorsCount)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">
            {unresolvedErrorsCount > 0 ? 'نیازمند بررسی و تلاش مجدد' : 'خطای باز ثبت نشده است'}
          </div>
        </button>
      </div>

      {/* Website & Device Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] p-5 space-y-3.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
            مشخصات وب‌سایت متصل
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-[#202632] text-sm">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500 dark:text-[#8b96aa]">نشانی وب‌سایت</span>
              <span
                className={`text-xs font-mono truncate ${
                  settings.websiteUrl
                    ? 'text-slate-900 dark:text-[#edf0f5]'
                    : 'text-amber-600 dark:text-amber-400 font-sans'
                }`}
                dir={settings.websiteUrl ? 'ltr' : 'rtl'}
              >
                {settings.websiteUrl || 'تنظیم نشده'}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500 dark:text-[#8b96aa]">وضعیت سرویس پشتیبان</span>
              <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                {connectionState.backendAvailable ? 'فعال' : 'متصل‌نشده (آماده پیاده‌سازی)'}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500 dark:text-[#8b96aa]">سیاست قیمت‌گذاری</span>
              <span className="text-xs text-emerald-700 dark:text-emerald-400">
                عدم بازنویسی خودکار قیمت فروش
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] p-5 space-y-3.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
            مشخصات این دستگاه
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-[#202632] text-sm">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500 dark:text-[#8b96aa]">نام دستگاه</span>
              <span className="text-xs font-medium text-slate-900 dark:text-[#edf0f5]">
                {currentDevice?.name ?? settings.deviceName}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500 dark:text-[#8b96aa]">شناسه دستگاه</span>
              <span className="text-xs font-mono text-slate-700 dark:text-[#cbd3e1]" dir="ltr">
                {currentDevice?.identifier ?? '—'}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500 dark:text-[#8b96aa]">زمان‌بندی خودکار</span>
              <span className="text-xs text-slate-700 dark:text-[#cbd3e1]">
                {settings.autoSyncEnabled
                  ? `فعال · هر ${toPersianDigits(settings.syncIntervalMinutes)} دقیقه`
                  : 'غیرفعال'}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
