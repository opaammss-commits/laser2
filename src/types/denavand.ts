export type DenavandSubSection =
  | 'dashboard'
  | 'settings'
  | 'sync'
  | 'history'
  | 'errors'
  | 'devices'
  | 'info';

export type ConnectionStatus =
  | 'connected'
  | 'disconnected'
  | 'connecting'
  | 'error'
  | 'not_configured';

export type ConnectionHealth = 'healthy' | 'degraded' | 'unavailable';

export type CredentialStatus =
  | 'not_paired'
  | 'paired_secure_store'
  | 'expired'
  | 'revoked';

export type SyncCategoryId =
  | 'orders'
  | 'products'
  | 'customers'
  | 'inventory'
  | 'production_status'
  | 'financial_reports'
  | 'related_files';

export type SyncStatus =
  | 'idle'
  | 'syncing'
  | 'paused'
  | 'success'
  | 'warning'
  | 'error'
  | 'unavailable';

export type SyncDirection = 'pull' | 'push' | 'bidirectional';

export type SyncOperationType =
  | 'connection_test'
  | 'manual_sync'
  | 'scheduled_sync'
  | 'retry'
  | 'device_pairing';

export type SyncHistoryResult = 'success' | 'partial' | 'failed' | 'skipped';

export interface SyncCategory {
  id: SyncCategoryId;
  label: string;
  description: string;
  direction: SyncDirection;
  status: SyncStatus;
  lastSyncAt: string | null;
  pendingCount: number;
  successCount: number;
  failedCount: number;
  autoSyncEnabled: boolean;
  pricingSafetyNote?: string;
}

export interface SyncHistoryItem {
  id: string;
  timestamp: string; // ISO datetime
  date: string; // ISO YYYY-MM-DD for filtering
  categoryId: SyncCategoryId | 'system';
  operationType: SyncOperationType;
  result: SyncHistoryResult;
  processedRecords: number;
  durationMs: number;
  errorDetails?: string;
  note?: string;
  isLocalDiagnostic: boolean;
}

export interface SyncError {
  id: string;
  categoryId: SyncCategoryId | 'system';
  operationType: SyncOperationType;
  summary: string;
  details: string;
  affectedRecords: string[];
  occurredAt: string; // ISO datetime
  retryAvailable: boolean;
  retryCount: number;
  resolved: boolean;
}

export type DeviceAccessStatus = 'unregistered' | 'active' | 'restricted' | 'revoked';

export interface DeviceInfo {
  id: string;
  name: string;
  identifier: string;
  connectionStatus: ConnectionStatus;
  registeredAt: string | null;
  lastActivityAt: string | null;
  accessStatus: DeviceAccessStatus;
  isCurrentDevice: boolean;
}

export interface IntegrationSettings {
  websiteUrl: string;
  deviceName: string;
  connectionTimeoutSec: number;
  autoSyncEnabled: boolean;
  syncIntervalMinutes: number;
  maxRetryAttempts: number;
  retryDelaySec: number;
  credentialStatus: CredentialStatus;
  apiEndpointPlaceholder: string;
  apiVersionPlaceholder: string;
}

export interface DenavandConnectionState {
  status: ConnectionStatus;
  health: ConnectionHealth;
  backendAvailable: boolean;
  lastSuccessfulSyncAt: string | null;
  nextScheduledSyncAt: string | null;
  isSyncPaused: boolean;
  statusMessage: string;
}

/**
 * Future backend / Tauri command integration contract.
 * A separate backend workstream will implement this interface without
 * modifying any DENAVAND UI components.
 */
export interface DenavandApiAdapter {
  getConnectionState: () => Promise<DenavandConnectionState>;
  pairDevice: (params: {
    websiteUrl: string;
    pairingCode: string;
    deviceName: string;
  }) => Promise<{ ok: boolean; device?: DeviceInfo; error?: string }>;
  connect: () => Promise<{ ok: boolean; error?: string }>;
  disconnect: () => Promise<void>;
  testConnection: () => Promise<{ ok: boolean; latencyMs?: number; error?: string }>;
  syncCategory: (categoryId: SyncCategoryId) => Promise<{ ok: boolean; error?: string }>;
  syncAll: () => Promise<{ ok: boolean; error?: string }>;
  pauseSync: () => Promise<void>;
  resumeSync: () => Promise<void>;
  retryError: (errorId: string) => Promise<{ ok: boolean; error?: string }>;
  renameDevice: (deviceId: string, name: string) => Promise<void>;
  revokeDeviceAccess: (deviceId: string) => Promise<void>;
}
