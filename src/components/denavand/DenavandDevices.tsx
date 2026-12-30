import { useState } from 'react';
import { Monitor, Pencil, ShieldOff, Unplug } from 'lucide-react';
import {
  CONNECTION_STATUS_META,
  DEVICE_ACCESS_META,
  formatPersianDateTime,
} from '../../data/denavandPlaceholder';
import type { DeviceInfo } from '../../types/denavand';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';

interface DenavandDevicesProps {
  devices: DeviceInfo[];
  onRenameDevice: (deviceId: string, name: string) => void;
  onDisconnectDevice: (deviceId: string) => void;
  onRevokeDevice: (deviceId: string) => void;
}

export function DenavandDevices({
  devices,
  onRenameDevice,
  onDisconnectDevice,
  onRevokeDevice,
}: DenavandDevicesProps) {
  const [renameTarget, setRenameTarget] = useState<DeviceInfo | null>(null);
  const [newName, setNewName] = useState('');
  const [disconnectTarget, setDisconnectTarget] = useState<DeviceInfo | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<DeviceInfo | null>(null);

  const handleOpenRename = (device: DeviceInfo) => {
    setRenameTarget(device);
    setNewName(device.name);
  };

  const handleConfirmRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget || !newName.trim()) return;
    onRenameDevice(renameTarget.id, newName.trim());
    setRenameTarget(null);
  };

  return (
    <div className="space-y-4">
      <p className="text-xs sm:text-sm text-slate-500 dark:text-[#8b96aa]">
        مدیریت ایستگاه‌های کاری LaserCalc مجاز برای اتصال به وب‌سایت DENAVAND.
      </p>

      <div className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
        {devices.length === 0 ? (
          <EmptyState
            icon={<Monitor className="w-5 h-5" />}
            title="دستگاهی ثبت نشده است"
            description="پس از جفت‌سازی ایستگاه کاری با وب‌سایت DENAVAND، فهرست دستگاه‌های متصل در این بخش نمایش داده می‌شود."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start border-collapse min-w-[880px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#10141b] text-xs font-medium text-slate-500 dark:text-[#8b96aa]">
                  <th className="py-3 px-4 text-start">نام دستگاه</th>
                  <th className="py-3 px-4 text-start">شناسه دستگاه</th>
                  <th className="py-3 px-4 text-start">وضعیت اتصال</th>
                  <th className="py-3 px-4 text-start">تاریخ ثبت</th>
                  <th className="py-3 px-4 text-start">آخرین فعالیت</th>
                  <th className="py-3 px-4 text-start">وضعیت دسترسی</th>
                  <th className="py-3 px-4 text-end">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#202632]">
                {devices.map((device) => {
                  const connMeta = CONNECTION_STATUS_META[device.connectionStatus];
                  const accessMeta = DEVICE_ACCESS_META[device.accessStatus];
                  return (
                    <tr
                      key={device.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-[#181e28] transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900 dark:text-[#edf0f5]">
                          {device.name}
                        </div>
                        {device.isCurrentDevice && (
                          <div className="text-[11px] text-amber-600 dark:text-amber-400">
                            این سیستم
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-[#a5b0c2] whitespace-nowrap" dir="ltr">
                        {device.identifier}
                      </td>
                      <td className={`py-3.5 px-4 text-xs font-medium whitespace-nowrap ${connMeta.colorClass}`}>
                        {connMeta.label}
                      </td>
                      <td className="py-3.5 px-4 text-xs tabular-nums text-slate-500 dark:text-[#8b96aa] whitespace-nowrap">
                        {formatPersianDateTime(device.registeredAt)}
                      </td>
                      <td className="py-3.5 px-4 text-xs tabular-nums text-slate-500 dark:text-[#8b96aa] whitespace-nowrap">
                        {formatPersianDateTime(device.lastActivityAt)}
                      </td>
                      <td className={`py-3.5 px-4 text-xs font-medium whitespace-nowrap ${accessMeta.colorClass}`}>
                        {accessMeta.label}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenRename(device)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-600 dark:text-[#cbd3e1] hover:bg-slate-100 dark:hover:bg-[#232b38] cursor-pointer"
                            title="تغییر نام دستگاه"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>تغییر نام</span>
                          </button>
                          <button
                            type="button"
                            disabled={
                              device.connectionStatus === 'not_configured' ||
                              device.connectionStatus === 'disconnected'
                            }
                            onClick={() => setDisconnectTarget(device)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-amber-600 hover:bg-amber-500/10 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                            title="قطع اتصال دستگاه"
                            aria-label="قطع اتصال دستگاه"
                          >
                            <Unplug className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={device.accessStatus === 'revoked'}
                            onClick={() => setRevokeTarget(device)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-500/10 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                            title="لغو دسترسی دستگاه"
                            aria-label="لغو دسترسی دستگاه"
                          >
                            <ShieldOff className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Rename Device Modal */}
      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="تغییر نام دستگاه"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleConfirmRename} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              نام جدید دستگاه
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            />
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-[#252c38]">
            <button
              type="button"
              onClick={() => setRenameTarget(null)}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-[#2d3646] text-slate-700 dark:text-[#cbd3e1] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
            >
              ذخیره نام
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(disconnectTarget)}
        onClose={() => setDisconnectTarget(null)}
        onConfirm={() => {
          if (disconnectTarget) onDisconnectDevice(disconnectTarget.id);
        }}
        title="قطع اتصال دستگاه"
        message={
          disconnectTarget
            ? `آیا می‌خواهید اتصال «${disconnectTarget.name}» قطع شود؟`
            : ''
        }
        confirmLabel="قطع اتصال"
      />

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        onConfirm={() => {
          if (revokeTarget) onRevokeDevice(revokeTarget.id);
        }}
        title="لغو دسترسی دستگاه"
        message={
          revokeTarget
            ? `آیا از لغو دائمی دسترسی «${revokeTarget.name}» اطمینان دارید؟`
            : ''
        }
        confirmLabel="لغو دسترسی"
      />
    </div>
  );
}
