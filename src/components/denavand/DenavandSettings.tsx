import { useEffect, useState } from 'react';
import { ShieldAlert, ShieldCheck, Unplug } from 'lucide-react';
import { CREDENTIAL_STATUS_META } from '../../data/denavandPlaceholder';
import type {
  DenavandConnectionState,
  IntegrationSettings,
} from '../../types/denavand';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Tooltip } from '../ui/Tooltip';

interface DenavandSettingsProps {
  settings: IntegrationSettings;
  connectionState: DenavandConnectionState;
  onSaveSettings: (next: Partial<IntegrationSettings>) => void;
  onSubmitPairingCode: (payload: {
    websiteUrl: string;
    pairingCode: string;
    deviceName: string;
  }) => void;
  onDisconnect: () => void;
  onRevokeAccess: () => void;
}

export function DenavandSettings({
  settings,
  connectionState,
  onSaveSettings,
  onSubmitPairingCode,
  onDisconnect,
  onRevokeAccess,
}: DenavandSettingsProps) {
  const [websiteUrl, setWebsiteUrl] = useState(settings.websiteUrl);
  const [deviceName, setDeviceName] = useState(settings.deviceName);
  // Transient one-time pairing input — never saved to settings or localStorage
  const [pairingCode, setPairingCode] = useState('');
  const [connectionTimeoutSec, setConnectionTimeoutSec] = useState(
    settings.connectionTimeoutSec,
  );
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(settings.autoSyncEnabled);
  const [syncIntervalMinutes, setSyncIntervalMinutes] = useState(
    settings.syncIntervalMinutes,
  );
  const [maxRetryAttempts, setMaxRetryAttempts] = useState(settings.maxRetryAttempts);
  const [retryDelaySec, setRetryDelaySec] = useState(settings.retryDelaySec);

  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(false);

  useEffect(() => {
    setWebsiteUrl(settings.websiteUrl);
    setDeviceName(settings.deviceName);
    setConnectionTimeoutSec(settings.connectionTimeoutSec);
    setAutoSyncEnabled(settings.autoSyncEnabled);
    setSyncIntervalMinutes(settings.syncIntervalMinutes);
    setMaxRetryAttempts(settings.maxRetryAttempts);
    setRetryDelaySec(settings.retryDelaySec);
  }, [settings]);

  const credMeta = CREDENTIAL_STATUS_META[settings.credentialStatus];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      websiteUrl: websiteUrl.trim(),
      deviceName: deviceName.trim() || 'ایستگاه کار اصلی کارگاه',
      connectionTimeoutSec: Math.min(120, Math.max(5, connectionTimeoutSec)),
      autoSyncEnabled,
      syncIntervalMinutes: Math.min(1440, Math.max(5, syncIntervalMinutes)),
      maxRetryAttempts: Math.min(10, Math.max(0, maxRetryAttempts)),
      retryDelaySec: Math.min(300, Math.max(5, retryDelaySec)),
    });
  };

  const handlePairingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!websiteUrl.trim() || !pairingCode.trim()) return;
    onSubmitPairingCode({
      websiteUrl: websiteUrl.trim(),
      pairingCode: pairingCode.trim(),
      deviceName: deviceName.trim() || settings.deviceName,
    });
    // Always clear transient pairing code from UI memory after submit
    setPairingCode('');
  };

  return (
    <div className="space-y-5">
      {/* Secure Credential Status */}
      <section className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          {settings.credentialStatus === 'paired_secure_store' ? (
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="text-xs text-slate-500 dark:text-[#8b96aa]">
              وضعیت نگهداری اعتبارنامه‌های امنیتی
            </div>
            <div className={`mt-0.5 text-sm font-semibold ${credMeta.colorClass}`}>
              {credMeta.label}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#8b96aa]">
              {credMeta.description} هیچ رمز عبور، کلید API یا توکن دسترسی در رابط کاربری یا حافظه متنی ذخیره نمی‌شود.
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* General Connection & Sync Settings */}
        <form
          onSubmit={handleSave}
          className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] p-5 sm:p-6 space-y-5"
        >
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
              تنظیمات عمومی اتصال و همگام‌سازی
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#8b96aa]">
              این تنظیمات بدون ذخیره هیچ اطلاعات محرمانه‌ای آماده اتصال به سرویس پشتیبان هستند.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="denavand-url"
                className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5"
              >
                نشانی وب‌سایت DENAVAND
              </label>
              <input
                id="denavand-url"
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://denavand.example.com"
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono text-slate-900 dark:text-[#edf0f5] placeholder:text-slate-400 dark:placeholder:text-[#5d687e] focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
              {websiteUrl.trim() &&
                !/^https?:\/\//i.test(websiteUrl.trim()) && (
                  <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-400">
                    نشانی وب‌سایت باید با <span dir="ltr">https://</span> شروع شود.
                  </p>
                )}
            </div>

            <div>
              <label
                htmlFor="denavand-device-name"
                className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5"
              >
                نام دستگاه
              </label>
              <input
                id="denavand-device-name"
                type="text"
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                placeholder="مثلاً: کامپیوتر کارگاه ۱"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5] focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
            </div>

            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <label
                  htmlFor="denavand-timeout"
                  className="text-xs font-medium text-slate-700 dark:text-[#c5cede]"
                >
                  مهلت پاسخ اتصال (ثانیه)
                </label>
                <Tooltip text="حداکثر زمانی که برنامه برای دریافت پاسخ از سرور صبر می‌کند." />
              </div>
              <input
                id="denavand-timeout"
                type="number"
                min={5}
                max={120}
                value={connectionTimeoutSec}
                onChange={(e) => setConnectionTimeoutSec(Number(e.target.value) || 15)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-[#252c38] space-y-4">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-[#edf0f5]">
                  همگام‌سازی خودکار
                </div>
                <div className="text-xs text-slate-500 dark:text-[#8b96aa]">
                  پس از فعال‌سازی سرویس پشتیبان، دسته‌های مجاز به‌صورت دوره‌ای بررسی می‌شوند.
                </div>
              </div>
              <input
                type="checkbox"
                checked={autoSyncEnabled}
                onChange={(e) => setAutoSyncEnabled(e.target.checked)}
                className="w-4 h-4 rounded accent-amber-600 shrink-0"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label
                  htmlFor="denavand-interval"
                  className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5"
                >
                  فاصله زمانی (دقیقه)
                </label>
                <input
                  id="denavand-interval"
                  type="number"
                  min={5}
                  max={1440}
                  value={syncIntervalMinutes}
                  onChange={(e) => setSyncIntervalMinutes(Number(e.target.value) || 30)}
                  dir="ltr"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
                />
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <label
                    htmlFor="denavand-retry-count"
                    className="text-xs font-medium text-slate-700 dark:text-[#c5cede]"
                  >
                    تعداد تلاش مجدد
                  </label>
                  <Tooltip text="تعداد دفعاتی که عملیات ناموفق به‌طور خودکار دوباره امتحان می‌شود." />
                </div>
                <input
                  id="denavand-retry-count"
                  type="number"
                  min={0}
                  max={10}
                  value={maxRetryAttempts}
                  onChange={(e) => setMaxRetryAttempts(Number(e.target.value) || 0)}
                  dir="ltr"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
                />
              </div>

              <div>
                <label
                  htmlFor="denavand-retry-delay"
                  className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5"
                >
                  تاخیر تلاش مجدد (ثانیه)
                </label>
                <input
                  id="denavand-retry-delay"
                  type="number"
                  min={5}
                  max={300}
                  value={retryDelaySec}
                  onChange={(e) => setRetryDelaySec(Number(e.target.value) || 10)}
                  dir="ltr"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end pt-3 border-t border-slate-200 dark:border-[#252c38]">
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer"
            >
              ذخیره تنظیمات
            </button>
          </div>
        </form>

        {/* Pairing Workflow & Access Revocation */}
        <div className="xl:col-span-5 space-y-5">
          <form
            onSubmit={handlePairingSubmit}
            className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] p-5 space-y-4"
          >
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
                جفت‌سازی امن دستگاه
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-[#8b96aa]">
                کد جفت‌سازی یک‌بارمصرف فقط در حافظه موقت فرم ارسال می‌شود و بلافاصله پس از ارسال پاک می‌گردد.
              </p>
            </div>

            <div>
              <label
                htmlFor="denavand-pairing-code"
                className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5"
              >
                کد جفت‌سازی یک‌بارمصرف
              </label>
              <input
                id="denavand-pairing-code"
                type="password"
                autoComplete="off"
                value={pairingCode}
                onChange={(e) => setPairingCode(e.target.value)}
                placeholder="مثال: DNV-XXXX-XXXX"
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono text-slate-900 dark:text-[#edf0f5] focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
            </div>

            <button
              type="submit"
              disabled={!websiteUrl.trim() || !pairingCode.trim()}
              className="w-full h-10 rounded-lg text-sm font-medium border border-slate-300 dark:border-[#323c4e] bg-slate-900 dark:bg-[#232b38] hover:bg-slate-800 dark:hover:bg-[#2d3748] disabled:opacity-45 disabled:pointer-events-none text-white transition-colors cursor-pointer"
            >
              ارسال درخواست جفت‌سازی
            </button>
          </form>

          <section className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] p-5 space-y-3.5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
              قطع اتصال و لغو دسترسی
            </h3>
            <p className="text-xs leading-5 text-slate-500 dark:text-[#8b96aa]">
              می‌توانید ارتباط موقت این دستگاه را قطع کنید یا مجوز دسترسی آن را به‌طور کامل لغو نمایید.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={connectionState.status === 'not_configured'}
                onClick={() => setConfirmDisconnect(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-[#2e3748] text-slate-700 dark:text-[#cbd3e1] hover:bg-slate-50 dark:hover:bg-[#1c2330] disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
              >
                <Unplug className="w-3.5 h-3.5" />
                <span>قطع اتصال دستگاه</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmRevoke(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
              >
                <span>لغو دسترسی دستگاه</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDisconnect}
        onClose={() => setConfirmDisconnect(false)}
        onConfirm={onDisconnect}
        title="قطع اتصال دستگاه"
        message="آیا می‌خواهید اتصال فعلی این دستگاه با وب‌سایت DENAVAND قطع شود؟"
        confirmLabel="قطع اتصال"
      />

      <ConfirmDialog
        open={confirmRevoke}
        onClose={() => setConfirmRevoke(false)}
        onConfirm={onRevokeAccess}
        title="لغو دسترسی دستگاه"
        message="با لغو دسترسی، این دستگاه دیگر مجاز به تبادل اطلاعات با سایت DENAVAND نخواهد بود و برای اتصال مجدد به جفت‌سازی دوباره نیاز دارد."
        confirmLabel="بله، دسترسی لغو شود"
      />
    </div>
  );
}
