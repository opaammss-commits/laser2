import { useCallback, useEffect, useRef, useState } from 'react';
import {
  INITIAL_CONNECTION_STATE,
  INITIAL_DEVICES,
  INITIAL_INTEGRATION_SETTINGS,
  INITIAL_SYNC_CATEGORIES,
  INITIAL_SYNC_ERRORS,
  INITIAL_SYNC_HISTORY,
} from '../data/denavandPlaceholder';
import type {
  DenavandConnectionState,
  DeviceInfo,
  IntegrationSettings,
  SyncCategory,
  SyncCategoryId,
  SyncError,
  SyncHistoryItem,
  SyncOperationType,
} from '../types/denavand';
import { createId, getTodayIso } from '../utils/formatters';

interface UseDenavandModuleOptions {
  onNotify: (message: string, tone?: 'success' | 'info') => void;
}

const BACKEND_MISSING_MESSAGE =
  'سرویس پشتیبان اتصال به DENAVAND هنوز در این نسخه پیاده‌سازی نشده است. این عملیات تنها پس از اتصال بک‌اند واقعی انجام می‌شود.';

/**
 * Isolated state controller for the standalone DENAVAND Connection module.
 * Replace the placeholder action bodies below with calls to a real
 * DenavandApiAdapter once the backend workstream is complete.
 */
export function useDenavandModule({ onNotify }: UseDenavandModuleOptions) {
  const [connectionState, setConnectionState] = useState<DenavandConnectionState>(
    INITIAL_CONNECTION_STATE,
  );
  const [settings, setSettings] = useState<IntegrationSettings>(
    INITIAL_INTEGRATION_SETTINGS,
  );
  const [devices, setDevices] = useState<DeviceInfo[]>(INITIAL_DEVICES);
  const [categories, setCategories] = useState<SyncCategory[]>(
    INITIAL_SYNC_CATEGORIES,
  );
  const [history, setHistory] = useState<SyncHistoryItem[]>(INITIAL_SYNC_HISTORY);
  const [errors, setErrors] = useState<SyncError[]>(INITIAL_SYNC_ERRORS);
  const [isBusy, setIsBusy] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const scheduleTimer = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((item) => item !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
  }, []);

  const appendDiagnosticFailure = useCallback(
    (
      categoryId: SyncCategoryId | 'system',
      operationType: SyncOperationType,
      summary: string,
      details: string,
      durationMs: number,
    ) => {
      const nowIso = new Date().toISOString();
      const todayIso = getTodayIso();

      setHistory((prev) => [
        {
          id: createId('dh'),
          timestamp: nowIso,
          date: todayIso,
          categoryId,
          operationType,
          result: 'failed',
          processedRecords: 0,
          durationMs,
          errorDetails: details,
          isLocalDiagnostic: true,
        },
        ...prev,
      ]);

      setErrors((prev) => [
        {
          id: createId('de'),
          categoryId,
          operationType,
          summary,
          details,
          affectedRecords: [],
          occurredAt: nowIso,
          retryAvailable: true,
          retryCount: 0,
          resolved: false,
        },
        ...prev,
      ]);

      if (categoryId !== 'system') {
        setCategories((prev) =>
          prev.map((cat) =>
            cat.id === categoryId
              ? { ...cat, status: 'error', failedCount: cat.failedCount + 1 }
              : cat,
          ),
        );
      }
    },
    [],
  );

  const runUnavailableAction = useCallback(
    (
      categoryId: SyncCategoryId | 'system',
      operationType: SyncOperationType,
      summary: string,
      details: string,
    ) => {
      setIsBusy(true);
      setConnectionState((prev) => ({
        ...prev,
        status: 'connecting',
        statusMessage: 'در حال بررسی در دسترس بودن سرویس پشتیبان DENAVAND...',
      }));

      scheduleTimer(() => {
        setConnectionState((prev) => ({
          ...prev,
          status: settings.websiteUrl.trim() ? 'error' : 'not_configured',
          health: 'unavailable',
          statusMessage: details,
        }));
        appendDiagnosticFailure(categoryId, operationType, summary, details, 180);
        setIsBusy(false);
        onNotify(summary, 'info');
      }, 420);
    },
    [appendDiagnosticFailure, onNotify, scheduleTimer, settings.websiteUrl],
  );

  const handleConnect = useCallback(() => {
    if (!settings.websiteUrl.trim()) {
      runUnavailableAction(
        'system',
        'connection_test',
        'نشانی وب‌سایت DENAVAND تنظیم نشده است',
        'لطفاً ابتدا در بخش تنظیمات اتصال، نشانی وب‌سایت را وارد کنید. همچنین سرویس پشتیبان هنوز به این نسخه متصل نشده است.',
      );
      return;
    }

    runUnavailableAction(
      'system',
      'connection_test',
      'امکان برقراری اتصال واقعی وجود ندارد',
      BACKEND_MISSING_MESSAGE,
    );
  }, [runUnavailableAction, settings.websiteUrl]);

  const handleDisconnect = useCallback(() => {
    setConnectionState((prev) => ({
      ...prev,
      status: 'disconnected',
      health: 'unavailable',
      statusMessage: 'اتصال این دستگاه قطع شد.',
    }));
    setDevices((prev) =>
      prev.map((d) =>
        d.isCurrentDevice ? { ...d, connectionStatus: 'disconnected' } : d,
      ),
    );
    onNotify('اتصال دستگاه قطع شد.', 'info');
  }, [onNotify]);

  const handleTestConnection = useCallback(() => {
    runUnavailableAction(
      'system',
      'connection_test',
      'آزمایش اتصال ناموفق بود (بک‌اند در دسترس نیست)',
      BACKEND_MISSING_MESSAGE,
    );
  }, [runUnavailableAction]);

  const handleSyncNow = useCallback(() => {
    if (connectionState.isSyncPaused) {
      onNotify('همگام‌سازی متوقف است. ابتدا آن را ادامه دهید.', 'info');
      return;
    }
    runUnavailableAction(
      'system',
      'manual_sync',
      'همگام‌سازی انجام نشد (بک‌اند متصل نیست)',
      BACKEND_MISSING_MESSAGE,
    );
  }, [connectionState.isSyncPaused, onNotify, runUnavailableAction]);

  const handleSyncCategory = useCallback(
    (categoryId: SyncCategoryId) => {
      if (connectionState.isSyncPaused) {
        onNotify('همگام‌سازی متوقف است. ابتدا آن را ادامه دهید.', 'info');
        return;
      }
      runUnavailableAction(
        categoryId,
        'manual_sync',
        'همگام‌سازی دسته انجام نشد (بک‌اند متصل نیست)',
        BACKEND_MISSING_MESSAGE,
      );
    },
    [connectionState.isSyncPaused, onNotify, runUnavailableAction],
  );

  const handleToggleCategoryAuto = useCallback((categoryId: SyncCategoryId) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? { ...cat, autoSyncEnabled: !cat.autoSyncEnabled }
          : cat,
      ),
    );
  }, []);

  const handlePauseSync = useCallback(() => {
    setConnectionState((prev) => ({
      ...prev,
      isSyncPaused: true,
      statusMessage: 'همگام‌سازی موقتاً متوقف شده است.',
    }));
    onNotify('همگام‌سازی موقتاً متوقف شد.', 'info');
  }, [onNotify]);

  const handleResumeSync = useCallback(() => {
    setConnectionState((prev) => ({
      ...prev,
      isSyncPaused: false,
      statusMessage: prev.backendAvailable
        ? 'همگام‌سازی دوباره فعال شد.'
        : BACKEND_MISSING_MESSAGE,
    }));
    onNotify('صف همگام‌سازی آماده ادامه است.');
  }, [onNotify]);

  const handleSaveSettings = useCallback(
    (next: Partial<IntegrationSettings>) => {
      setSettings((prev) => ({ ...prev, ...next }));
      if (next.deviceName) {
        setDevices((prev) =>
          prev.map((d) =>
            d.isCurrentDevice ? { ...d, name: next.deviceName ?? d.name } : d,
          ),
        );
      }
      if (next.websiteUrl !== undefined) {
        setConnectionState((prev) => ({
          ...prev,
          status: next.websiteUrl?.trim() ? 'disconnected' : 'not_configured',
          statusMessage: next.websiteUrl?.trim()
            ? 'نشانی وب‌سایت ذخیره شد. سرویس پشتیبان DENAVAND هنوز متصل نشده است.'
            : INITIAL_CONNECTION_STATE.statusMessage,
        }));
      }
      onNotify('تنظیمات اتصال ذخیره شد.');
    },
    [onNotify],
  );

  const handleSubmitPairingCode = useCallback(
    ({ websiteUrl, deviceName }: { websiteUrl: string; pairingCode: string; deviceName: string }) => {
      // Transient pairingCode is intentionally NOT stored in state or localStorage
      setSettings((prev) => ({ ...prev, websiteUrl, deviceName }));
      setDevices((prev) =>
        prev.map((d) => (d.isCurrentDevice ? { ...d, name: deviceName } : d)),
      );
      runUnavailableAction(
        'system',
        'device_pairing',
        'جفت‌سازی انجام نشد (سرویس احراز هویت متصل نیست)',
        'کد جفت‌سازی از حافظه موقت فرم پاک شد. برای جفت‌سازی واقعی و ذخیره امن اعتبارنامه، پیاده‌سازی سرویس پشتیبان Tauri/DENAVAND مورد نیاز است.',
      );
    },
    [runUnavailableAction],
  );

  const handleRetryError = useCallback(
    (errorId: string) => {
      if (isBusy) return;
      const target = errors.find((e) => e.id === errorId);
      if (!target) return;
      setIsBusy(true);
      scheduleTimer(() => {
        const nowIso = new Date().toISOString();
        setErrors((prev) =>
          prev.map((err) =>
            err.id === errorId
              ? { ...err, retryCount: err.retryCount + 1, occurredAt: nowIso }
              : err,
          ),
        );
        setHistory((prev) => [
          {
            id: createId('dh'),
            timestamp: nowIso,
            date: getTodayIso(),
            categoryId: target.categoryId,
            operationType: 'retry',
            result: 'failed',
            processedRecords: 0,
            durationMs: 140,
            errorDetails: BACKEND_MISSING_MESSAGE,
            isLocalDiagnostic: true,
          },
          ...prev,
        ]);
        setIsBusy(false);
        onNotify('تلاش مجدد انجام نشد؛ سرویس پشتیبان متصل نیست.', 'info');
      }, 360);
    },
    [errors, isBusy, onNotify, scheduleTimer],
  );

  const handleRetryAllErrors = useCallback(() => {
    if (isBusy) return;
    const active = errors.filter((e) => !e.resolved && e.retryAvailable);
    if (active.length === 0) return;
    setIsBusy(true);
    scheduleTimer(() => {
      const nowIso = new Date().toISOString();
      setErrors((prev) =>
        prev.map((err) =>
          !err.resolved && err.retryAvailable
            ? { ...err, retryCount: err.retryCount + 1, occurredAt: nowIso }
            : err,
        ),
      );
      setHistory((prev) => [
        {
          id: createId('dh'),
          timestamp: nowIso,
          date: getTodayIso(),
          categoryId: 'system',
          operationType: 'retry',
          result: 'failed',
          processedRecords: 0,
          durationMs: 220,
          errorDetails: BACKEND_MISSING_MESSAGE,
          isLocalDiagnostic: true,
        },
        ...prev,
      ]);
      setIsBusy(false);
      onNotify('تلاش مجدد دسته‌ای انجام نشد؛ سرویس پشتیبان متصل نیست.', 'info');
    }, 450);
  }, [errors, isBusy, onNotify, scheduleTimer]);

  const handleRenameDevice = useCallback(
    (deviceId: string, name: string) => {
      setDevices((prev) =>
        prev.map((d) => (d.id === deviceId ? { ...d, name } : d)),
      );
      const target = devices.find((d) => d.id === deviceId);
      if (target?.isCurrentDevice) {
        setSettings((prev) => ({ ...prev, deviceName: name }));
      }
      onNotify('نام دستگاه به‌روزرسانی شد.');
    },
    [devices, onNotify],
  );

  const handleDisconnectDevice = useCallback(
    (deviceId: string) => {
      setDevices((prev) =>
        prev.map((d) =>
          d.id === deviceId ? { ...d, connectionStatus: 'disconnected' } : d,
        ),
      );
      const target = devices.find((d) => d.id === deviceId);
      if (target?.isCurrentDevice) {
        setConnectionState((prev) => ({
          ...prev,
          status: 'disconnected',
          health: 'unavailable',
          statusMessage: 'اتصال این دستگاه قطع شد.',
        }));
      }
      onNotify('اتصال دستگاه قطع شد.', 'info');
    },
    [devices, onNotify],
  );

  const handleRevokeDevice = useCallback(
    (deviceId: string) => {
      setDevices((prev) =>
        prev.map((d) =>
          d.id === deviceId
            ? {
                ...d,
                connectionStatus: 'disconnected',
                accessStatus: 'revoked',
              }
            : d,
        ),
      );
      const target = devices.find((d) => d.id === deviceId);
      if (target?.isCurrentDevice) {
        setSettings((prev) => ({ ...prev, credentialStatus: 'revoked' }));
        setConnectionState((prev) => ({
          ...prev,
          status: 'disconnected',
          health: 'unavailable',
          statusMessage: 'دسترسی این دستگاه لغو شده است.',
        }));
      }
      onNotify('دسترسی دستگاه لغو شد.', 'info');
    },
    [devices, onNotify],
  );

  return {
    connectionState,
    settings,
    devices,
    categories,
    history,
    errors,
    isBusy,
    handleConnect,
    handleDisconnect,
    handleTestConnection,
    handleSyncNow,
    handleSyncCategory,
    handleToggleCategoryAuto,
    handlePauseSync,
    handleResumeSync,
    handleSaveSettings,
    handleSubmitPairingCode,
    handleRetryError,
    handleRetryAllErrors,
    handleRenameDevice,
    handleDisconnectDevice,
    handleRevokeDevice,
  };
}
