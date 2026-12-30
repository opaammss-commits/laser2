import type {
  ConnectionHealth,
  ConnectionStatus,
  CredentialStatus,
  DenavandConnectionState,
  DeviceAccessStatus,
  DeviceInfo,
  IntegrationSettings,
  SyncCategory,
  SyncCategoryId,
  SyncDirection,
  SyncError,
  SyncHistoryItem,
  SyncHistoryResult,
  SyncOperationType,
  SyncStatus,
} from '../types/denavand';

/**
 * Development placeholder defaults.
 * These explicitly represent an unconfigured integration with NO active backend.
 * Never treat or display these values as a real DENAVAND website connection.
 */
export const INITIAL_INTEGRATION_SETTINGS: IntegrationSettings = {
  websiteUrl: '',
  deviceName: 'ایستگاه کار اصلی کارگاه',
  connectionTimeoutSec: 15,
  autoSyncEnabled: false,
  syncIntervalMinutes: 30,
  maxRetryAttempts: 3,
  retryDelaySec: 10,
  credentialStatus: 'not_paired',
  apiEndpointPlaceholder: '/api/v1/lasercalc (پیکربندی‌نشده)',
  apiVersionPlaceholder: 'v1 — منتظر اتصال سرویس پشتیبان',
};

export const INITIAL_CONNECTION_STATE: DenavandConnectionState = {
  status: 'not_configured',
  health: 'unavailable',
  backendAvailable: false,
  lastSuccessfulSyncAt: null,
  nextScheduledSyncAt: null,
  isSyncPaused: false,
  statusMessage:
    'سرویس پشتیبان اتصال به DENAVAND هنوز در این نسخه پیاده‌سازی یا پیکربندی نشده است.',
};

export const INITIAL_DEVICES: DeviceInfo[] = [
  {
    id: 'dev-local-1',
    name: 'ایستگاه کار اصلی کارگاه',
    identifier: 'LC-DESK-LOCAL-01',
    connectionStatus: 'not_configured',
    registeredAt: null,
    lastActivityAt: null,
    accessStatus: 'unregistered',
    isCurrentDevice: true,
  },
];

export const INITIAL_SYNC_CATEGORIES: SyncCategory[] = [
  {
    id: 'orders',
    label: 'سفارش‌ها',
    description: 'دریافت سفارش‌های جدید ثبت‌شده در سایت DENAVAND و بررسی صف تولید.',
    direction: 'pull',
    status: 'unavailable',
    lastSyncAt: null,
    pendingCount: 0,
    successCount: 0,
    failedCount: 0,
    autoSyncEnabled: true,
  },
  {
    id: 'products',
    label: 'محصولات',
    description:
      'هماهنگی فهرست محصولات و ارسال بهای تمام‌شده تولید و قیمت پیشنهادی برای بازبینی مدیر سایت.',
    direction: 'bidirectional',
    status: 'unavailable',
    lastSyncAt: null,
    pendingCount: 0,
    successCount: 0,
    failedCount: 0,
    autoSyncEnabled: false,
    pricingSafetyNote:
      'قیمت فروش سایت هرگز به‌صورت خودکار تغییر یا منتشر نمی‌شود؛ تنها بهای تولید و قیمت پیشنهادی برای بررسی مدیر ارسال می‌گردد.',
  },
  {
    id: 'customers',
    label: 'مشتریان',
    description: 'همگام‌سازی اطلاعات پایه مشتریان و شماره تماس برای تطبیق سفارش‌ها.',
    direction: 'pull',
    status: 'unavailable',
    lastSyncAt: null,
    pendingCount: 0,
    successCount: 0,
    failedCount: 0,
    autoSyncEnabled: true,
  },
  {
    id: 'inventory',
    label: 'موجودی مواد و انبار',
    description: 'انتقال وضعیت موجودی متریال و محصولات ساخته‌شده بین کارگاه و سایت.',
    direction: 'bidirectional',
    status: 'unavailable',
    lastSyncAt: null,
    pendingCount: 0,
    successCount: 0,
    failedCount: 0,
    autoSyncEnabled: false,
  },
  {
    id: 'production_status',
    label: 'وضعیت تولید',
    description: 'اطلاع‌رسانی مراحل تولید سفارش‌ها (در حال برش، تکمیل‌شده، آماده تحویل) به سایت.',
    direction: 'push',
    status: 'unavailable',
    lastSyncAt: null,
    pendingCount: 0,
    successCount: 0,
    failedCount: 0,
    autoSyncEnabled: true,
  },
  {
    id: 'financial_reports',
    label: 'گزارش‌های مالی',
    description: 'تبادل خلاصه گزارش‌های مالی، بهای تمام‌شده و تسویه سفارش‌ها.',
    direction: 'push',
    status: 'unavailable',
    lastSyncAt: null,
    pendingCount: 0,
    successCount: 0,
    failedCount: 0,
    autoSyncEnabled: false,
  },
  {
    id: 'related_files',
    label: 'فایل‌های مرتبط',
    description: 'دریافت و آرشیو فایل‌های طراحی پیوست‌شده به سفارش‌ها (مانند DXF و مستندات).',
    direction: 'pull',
    status: 'unavailable',
    lastSyncAt: null,
    pendingCount: 0,
    successCount: 0,
    failedCount: 0,
    autoSyncEnabled: false,
  },
];

export const INITIAL_SYNC_HISTORY: SyncHistoryItem[] = [];
export const INITIAL_SYNC_ERRORS: SyncError[] = [];

export const CONNECTION_STATUS_META: Record<
  ConnectionStatus,
  { label: string; colorClass: string }
> = {
  connected: {
    label: 'متصل',
    colorClass: 'text-emerald-700 dark:text-emerald-400',
  },
  disconnected: {
    label: 'قطع‌شده',
    colorClass: 'text-slate-600 dark:text-slate-300',
  },
  connecting: {
    label: 'در حال اتصال...',
    colorClass: 'text-sky-700 dark:text-sky-400',
  },
  error: {
    label: 'خطای اتصال',
    colorClass: 'text-rose-700 dark:text-rose-400',
  },
  not_configured: {
    label: 'پیکربندی‌نشده',
    colorClass: 'text-amber-700 dark:text-amber-400',
  },
};

export const CONNECTION_HEALTH_META: Record<
  ConnectionHealth,
  { label: string; colorClass: string }
> = {
  healthy: {
    label: 'سالم',
    colorClass: 'text-emerald-700 dark:text-emerald-400',
  },
  degraded: {
    label: 'نیازمند بررسی',
    colorClass: 'text-amber-700 dark:text-amber-400',
  },
  unavailable: {
    label: 'در دسترس نیست',
    colorClass: 'text-slate-500 dark:text-[#8b96aa]',
  },
};

export const CREDENTIAL_STATUS_META: Record<
  CredentialStatus,
  { label: string; description: string; colorClass: string }
> = {
  not_paired: {
    label: 'جفت‌سازی انجام نشده',
    description: 'کد جفت‌سازی و مجوز امن دستگاه هنوز ثبت نشده است.',
    colorClass: 'text-amber-700 dark:text-amber-400',
  },
  paired_secure_store: {
    label: 'ذخیره‌شده در مخزن امن سیستم',
    description: 'اعتبارنامه‌ها خارج از رابط کاربری و در مخزن امن نگهداری می‌شوند.',
    colorClass: 'text-emerald-700 dark:text-emerald-400',
  },
  expired: {
    label: 'نیازمند تمدید اعتبار',
    description: 'نشست دستگاه منقضی شده است و باید دوباره جفت‌سازی شود.',
    colorClass: 'text-amber-700 dark:text-amber-400',
  },
  revoked: {
    label: 'دسترسی لغو شده',
    description: 'دسترسی این دستگاه به سایت DENAVAND لغو شده است.',
    colorClass: 'text-rose-700 dark:text-rose-400',
  },
};

export const SYNC_STATUS_META: Record<
  SyncStatus,
  { label: string; colorClass: string }
> = {
  idle: { label: 'آماده', colorClass: 'text-slate-600 dark:text-[#a5b0c2]' },
  syncing: { label: 'در حال همگام‌سازی', colorClass: 'text-sky-700 dark:text-sky-400' },
  paused: { label: 'متوقف‌شده', colorClass: 'text-amber-700 dark:text-amber-400' },
  success: { label: 'موفق', colorClass: 'text-emerald-700 dark:text-emerald-400' },
  warning: { label: 'هشدار', colorClass: 'text-amber-700 dark:text-amber-400' },
  error: { label: 'خطا', colorClass: 'text-rose-700 dark:text-rose-400' },
  unavailable: { label: 'در دسترس نیست', colorClass: 'text-slate-500 dark:text-[#8b96aa]' },
};

export const SYNC_DIRECTION_LABELS: Record<SyncDirection, string> = {
  pull: 'دریافت از سایت',
  push: 'ارسال به سایت',
  bidirectional: 'دوطرفه',
};

export const SYNC_CATEGORY_LABELS: Record<SyncCategoryId | 'system', string> = {
  system: 'سیستم اتصال',
  orders: 'سفارش‌ها',
  products: 'محصولات',
  customers: 'مشتریان',
  inventory: 'موجودی مواد و انبار',
  production_status: 'وضعیت تولید',
  financial_reports: 'گزارش‌های مالی',
  related_files: 'فایل‌های مرتبط',
};

export const SYNC_OPERATION_LABELS: Record<SyncOperationType, string> = {
  connection_test: 'آزمایش اتصال',
  manual_sync: 'همگام‌سازی دستی',
  scheduled_sync: 'همگام‌سازی زمان‌بندی‌شده',
  retry: 'تلاش مجدد',
  device_pairing: 'جفت‌سازی دستگاه',
};

export const SYNC_RESULT_META: Record<
  SyncHistoryResult,
  { label: string; colorClass: string }
> = {
  success: { label: 'موفق', colorClass: 'text-emerald-700 dark:text-emerald-400' },
  partial: { label: 'ناقص', colorClass: 'text-amber-700 dark:text-amber-400' },
  failed: { label: 'ناموفق', colorClass: 'text-rose-700 dark:text-rose-400' },
  skipped: { label: 'انجام نشد', colorClass: 'text-slate-500 dark:text-[#8b96aa]' },
};

export const DEVICE_ACCESS_META: Record<
  DeviceAccessStatus,
  { label: string; colorClass: string }
> = {
  unregistered: {
    label: 'ثبت‌نشده',
    colorClass: 'text-amber-700 dark:text-amber-400',
  },
  active: {
    label: 'مجاز',
    colorClass: 'text-emerald-700 dark:text-emerald-400',
  },
  restricted: {
    label: 'محدودشده',
    colorClass: 'text-amber-700 dark:text-amber-400',
  },
  revoked: {
    label: 'لغو‌شده',
    colorClass: 'text-rose-700 dark:text-rose-400',
  },
};

export const SUPPORTED_CAPABILITIES: {
  title: string;
  description: string;
  status: 'planned' | 'protected';
}[] = [
  {
    title: 'دریافت سفارش‌های وب‌سایت',
    description: 'ورود خودکار یا دستی سفارش‌های ثبت‌شده در DENAVAND به فهرست سفارش‌های کارگاه.',
    status: 'planned',
  },
  {
    title: 'ارسال وضعیت تولید',
    description: 'به‌روزرسانی وضعیت ساخت سفارش‌ها (در حال انجام، تکمیل‌شده، تحویل‌شده) روی سایت.',
    status: 'planned',
  },
  {
    title: 'محاسبه و پیشنهاد قیمت (فقط جهت بازبینی)',
    description:
      'بهای تمام‌شده تولید و قیمت پیشنهادی جداگانه ارسال می‌شوند و قیمت فروش سایت هرگز خودکار بازنویسی نمی‌شود.',
    status: 'protected',
  },
  {
    title: 'همگام‌سازی مشتریان و انبار',
    description: 'تطبیق اطلاعات مشتریان و وضعیت موجودی مواد اولیه بین کارگاه و فروشگاه.',
    status: 'planned',
  },
  {
    title: 'تبادل فایل‌های طراحی و گزارش مالی',
    description: 'انتقال امن فایل‌های DXF سفارش‌ها و گزارش‌های خلاصه سودآوری.',
    status: 'planned',
  },
];

export function formatPersianDateTime(isoDateTime: string | null): string {
  if (!isoDateTime) return 'ثبت نشده';
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoDateTime;
  }
}
