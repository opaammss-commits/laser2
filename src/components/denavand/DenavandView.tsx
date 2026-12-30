import { useState } from 'react';
import {
  AlertCircle,
  CloudOff,
  History,
  Info,
  LayoutDashboard,
  Monitor,
  RefreshCw,
  Settings,
} from 'lucide-react';
import type {
  DenavandConnectionState,
  DenavandSubSection,
  DeviceInfo,
  IntegrationSettings,
  SyncCategory,
  SyncCategoryId,
  SyncError,
  SyncHistoryItem,
} from '../../types/denavand';
import { toPersianDigits } from '../../utils/formatters';
import { DenavandDashboard } from './DenavandDashboard';
import { DenavandDevices } from './DenavandDevices';
import { DenavandErrors } from './DenavandErrors';
import { DenavandHistory } from './DenavandHistory';
import { DenavandInfo } from './DenavandInfo';
import { DenavandSettings } from './DenavandSettings';
import { DenavandSyncManager } from './DenavandSyncManager';

interface DenavandViewProps {
  connectionState: DenavandConnectionState;
  settings: IntegrationSettings;
  devices: DeviceInfo[];
  categories: SyncCategory[];
  history: SyncHistoryItem[];
  errors: SyncError[];
  isBusy: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onTestConnection: () => void;
  onSyncNow: () => void;
  onSyncCategory: (categoryId: SyncCategoryId) => void;
  onToggleCategoryAuto: (categoryId: SyncCategoryId) => void;
  onPauseSync: () => void;
  onResumeSync: () => void;
  onSaveSettings: (next: Partial<IntegrationSettings>) => void;
  onSubmitPairingCode: (payload: {
    websiteUrl: string;
    pairingCode: string;
    deviceName: string;
  }) => void;
  onRetryError: (errorId: string) => void;
  onRetryAllErrors: () => void;
  onRenameDevice: (deviceId: string, name: string) => void;
  onDisconnectDevice: (deviceId: string) => void;
  onRevokeDevice: (deviceId: string) => void;
}

const SUB_NAV_ITEMS: {
  id: DenavandSubSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'داشبورد اتصال', icon: LayoutDashboard },
  { id: 'sync', label: 'مدیریت همگام‌سازی', icon: RefreshCw },
  { id: 'history', label: 'تاریخچه', icon: History },
  { id: 'errors', label: 'خطاها و تلاش مجدد', icon: AlertCircle },
  { id: 'devices', label: 'دستگاه‌ها', icon: Monitor },
  { id: 'settings', label: 'تنظیمات اتصال', icon: Settings },
  { id: 'info', label: 'اطلاعات فنی', icon: Info },
];

export function DenavandView({
  connectionState,
  settings,
  devices,
  categories,
  history,
  errors,
  isBusy,
  onConnect,
  onDisconnect,
  onTestConnection,
  onSyncNow,
  onSyncCategory,
  onToggleCategoryAuto,
  onPauseSync,
  onResumeSync,
  onSaveSettings,
  onSubmitPairingCode,
  onRetryError,
  onRetryAllErrors,
  onRenameDevice,
  onDisconnectDevice,
  onRevokeDevice,
}: DenavandViewProps) {
  const [subSection, setSubSection] = useState<DenavandSubSection>('dashboard');
  const currentDevice = devices.find((d) => d.isCurrentDevice) ?? devices[0];
  const unresolvedErrorsCount = errors.filter((e) => !e.resolved).length;

  return (
    <div className="space-y-5">
      {/* Honest Backend-Status Notice */}
      {!connectionState.backendAvailable && (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-500/30 bg-amber-500/8 text-slate-800 dark:text-[#e2e7f0]">
          <CloudOff className="w-4.5 h-4.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm leading-6">
            <strong className="font-semibold text-amber-700 dark:text-amber-400">
              حالت پیش‌نمایش رابط کاربری:
            </strong>{' '}
            سرویس پشتیبان و ارتباط شبکه‌ای سایت <span dir="ltr">DENAVAND</span> هنوز به این نسخه متصل نشده است. هیچ اتصال واقعی یا داده ساختگی وب‌سایت نمایش داده نمی‌شود و تمامی عملیات‌ها وضعیت واقعی عدم اتصال را گزارش می‌کنند.
          </div>
        </div>
      )}

      {/* Standalone Module Internal Navigation */}
      <nav
        aria-label="بخش‌های اتصال به DENAVAND"
        className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#11151c] border border-slate-200 dark:border-[#222834] overflow-x-auto"
      >
        {SUB_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = subSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubSection(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-[#1e2633] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-[#909cb2] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
              {item.id === 'errors' && unresolvedErrorsCount > 0 && (
                <span className="text-[11px] font-semibold tabular-nums text-rose-600 dark:text-rose-400 ms-0.5">
                  ({toPersianDigits(unresolvedErrorsCount)})
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Sub-Page */}
      {subSection === 'dashboard' && (
        <DenavandDashboard
          connectionState={connectionState}
          settings={settings}
          currentDevice={currentDevice}
          categories={categories}
          errors={errors}
          isBusy={isBusy}
          onConnect={onConnect}
          onDisconnect={onDisconnect}
          onTestConnection={onTestConnection}
          onSyncNow={onSyncNow}
          onOpenSettings={() => setSubSection('settings')}
          onOpenErrors={() => setSubSection('errors')}
          onOpenSync={() => setSubSection('sync')}
        />
      )}

      {subSection === 'sync' && (
        <DenavandSyncManager
          categories={categories}
          isSyncPaused={connectionState.isSyncPaused}
          isBusy={isBusy}
          onSyncAll={onSyncNow}
          onSyncCategory={onSyncCategory}
          onToggleCategoryAuto={onToggleCategoryAuto}
          onPauseSync={onPauseSync}
          onResumeSync={onResumeSync}
        />
      )}

      {subSection === 'history' && <DenavandHistory items={history} />}

      {subSection === 'errors' && (
        <DenavandErrors
          errors={errors}
          isBusy={isBusy}
          onRetryError={onRetryError}
          onRetryAll={onRetryAllErrors}
        />
      )}

      {subSection === 'devices' && (
        <DenavandDevices
          devices={devices}
          onRenameDevice={onRenameDevice}
          onDisconnectDevice={onDisconnectDevice}
          onRevokeDevice={onRevokeDevice}
        />
      )}

      {subSection === 'settings' && (
        <DenavandSettings
          settings={settings}
          connectionState={connectionState}
          onSaveSettings={onSaveSettings}
          onSubmitPairingCode={onSubmitPairingCode}
          onDisconnect={onDisconnect}
          onRevokeAccess={() => {
            if (currentDevice) onRevokeDevice(currentDevice.id);
          }}
        />
      )}

      {subSection === 'info' && (
        <DenavandInfo
          settings={settings}
          connectionState={connectionState}
          currentDevice={currentDevice}
        />
      )}
    </div>
  );
}
