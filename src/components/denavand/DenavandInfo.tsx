import {
  CONNECTION_HEALTH_META,
  CREDENTIAL_STATUS_META,
  DEVICE_ACCESS_META,
  SUPPORTED_CAPABILITIES,
} from '../../data/denavandPlaceholder';
import type {
  DenavandConnectionState,
  DeviceInfo,
  IntegrationSettings,
} from '../../types/denavand';

interface DenavandInfoProps {
  settings: IntegrationSettings;
  connectionState: DenavandConnectionState;
  currentDevice: DeviceInfo | undefined;
}

export function DenavandInfo({
  settings,
  connectionState,
  currentDevice,
}: DenavandInfoProps) {
  const healthMeta = CONNECTION_HEALTH_META[connectionState.health];
  const credMeta = CREDENTIAL_STATUS_META[settings.credentialStatus];
  const deviceMeta = DEVICE_ACCESS_META[currentDevice?.accessStatus ?? 'unregistered'];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Technical Specification Summary */}
      <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5] mb-1">
          مشخصات فنی یکپارچه‌سازی
        </h2>
        <p className="text-xs text-slate-500 dark:text-[#8b96aa] mb-4">
          هیچ رمز عبور، توکن یا اعتبارنامه حساسی در این صفحه نمایش داده نمی‌شود.
        </p>

        <div className="divide-y divide-slate-100 dark:divide-[#202632] text-sm">
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="text-xs text-slate-500 dark:text-[#8b96aa]">نشانی وب‌سایت</span>
            <span
              className="text-xs font-mono text-slate-900 dark:text-[#edf0f5]"
              dir={settings.websiteUrl ? 'ltr' : 'rtl'}
            >
              {settings.websiteUrl || 'تنظیم نشده'}
            </span>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="text-xs text-slate-500 dark:text-[#8b96aa]">نشانی سرویس (Endpoint)</span>
            <span className="text-xs font-mono text-slate-700 dark:text-[#cbd3e1]" dir="ltr">
              {settings.apiEndpointPlaceholder}
            </span>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="text-xs text-slate-500 dark:text-[#8b96aa]">نسخه API</span>
            <span className="text-xs text-slate-700 dark:text-[#cbd3e1]">
              {settings.apiVersionPlaceholder}
            </span>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="text-xs text-slate-500 dark:text-[#8b96aa]">وضعیت ثبت دستگاه</span>
            <span className={`text-xs font-medium ${deviceMeta.colorClass}`}>
              {deviceMeta.label}
            </span>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="text-xs text-slate-500 dark:text-[#8b96aa]">وضعیت احراز هویت</span>
            <span className={`text-xs font-medium ${credMeta.colorClass}`}>
              {credMeta.label}
            </span>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="text-xs text-slate-500 dark:text-[#8b96aa]">سلامت اتصال</span>
            <span className={`text-xs font-medium ${healthMeta.colorClass}`}>
              {healthMeta.label}
            </span>
          </div>
        </div>
      </section>

      {/* Supported Capabilities */}
      <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5] mb-4">
          قابلیت‌های پشتیبانی‌شده در معماری
        </h3>
        <div className="divide-y divide-slate-100 dark:divide-[#202632]">
          {SUPPORTED_CAPABILITIES.map((cap) => (
            <div key={cap.title} className="py-3 first:pt-0 last:pb-0 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-[#edf0f5]">
                  {cap.title}
                </span>
                <span
                  className={`text-[11px] shrink-0 ${
                    cap.status === 'protected'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-400 dark:text-[#768298]'
                  }`}
                >
                  {cap.status === 'protected' ? 'محافظت‌شده' : 'آماده اتصال'}
                </span>
              </div>
              <p className="text-xs leading-5 text-slate-500 dark:text-[#8b96aa]">
                {cap.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
