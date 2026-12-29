import { useId, useState } from 'react';
import { Check, Cpu, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Machine } from '../../types/lasercalc';
import { toPersianDigits } from '../../utils/formatters';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';
import { Tooltip } from '../ui/Tooltip';

interface MachinesViewProps {
  machines: Machine[];
  onSaveMachine: (machine: Omit<Machine, 'id'> & { id?: string }) => void;
  onSetDefault: (machineId: string) => void;
  onDeleteMachine: (machineId: string) => void;
}

export function MachinesView({
  machines,
  onSaveMachine,
  onSetDefault,
  onDeleteMachine,
}: MachinesViewProps) {
  const fieldId = useId();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Machine | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Machine | null>(null);

  const [name, setName] = useState('');
  const [workWidthCm, setWorkWidthCm] = useState<number | ''>(130);
  const [workHeightCm, setWorkHeightCm] = useState<number | ''>(90);
  const [powerWatts, setPowerWatts] = useState<number | ''>(100);
  const [cutSpeedMmPerSec, setCutSpeedMmPerSec] = useState<number | ''>(18);
  const [engraveSpeedMmPerSec, setEngraveSpeedMmPerSec] = useState<number | ''>(280);
  const [isDefault, setIsDefault] = useState(false);
  const [notes, setNotes] = useState('');

  const openNew = () => {
    setEditing(null);
    setName('');
    setWorkWidthCm(130);
    setWorkHeightCm(90);
    setPowerWatts(100);
    setCutSpeedMmPerSec(18);
    setEngraveSpeedMmPerSec(280);
    setIsDefault(machines.length === 0);
    setNotes('');
    setFormOpen(true);
  };

  const openEdit = (machine: Machine) => {
    setEditing(machine);
    setName(machine.name);
    setWorkWidthCm(machine.workWidthCm);
    setWorkHeightCm(machine.workHeightCm);
    setPowerWatts(machine.powerWatts);
    setCutSpeedMmPerSec(machine.cutSpeedMmPerSec);
    setEngraveSpeedMmPerSec(machine.engraveSpeedMmPerSec);
    setIsDefault(machine.isDefault);
    setNotes(machine.notes ?? '');
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      const nameInput = e.currentTarget.elements.namedItem(`${fieldId}-name`) as HTMLInputElement | null;
      nameInput?.setCustomValidity('نام دستگاه را وارد کنید؛ فاصله خالی قابل قبول نیست.');
      nameInput?.reportValidity();
      return;
    }
    onSaveMachine({
      id: editing?.id,
      name: trimmedName,
      workWidthCm: Math.max(10, Number(workWidthCm)),
      workHeightCm: Math.max(10, Number(workHeightCm)),
      powerWatts: Math.max(10, Number(powerWatts)),
      cutSpeedMmPerSec: Math.max(1, Number(cutSpeedMmPerSec)),
      engraveSpeedMmPerSec: Math.max(10, Number(engraveSpeedMmPerSec)),
      isDefault,
      notes: notes.trim() || undefined,
    });
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-slate-500 dark:text-[#8b96aa]">
            مشخصات ساده دستگاه‌های لیزر کارگاه را برای محاسبه سریع زمان برش ذخیره کنید.
          </p>
          {machines.length > 0 && (
            <p className="mt-1 text-xs text-slate-500 dark:text-[#778398]">
              برای محاسبات DXF، دستگاهی که با نشان «پیش‌فرض» مشخص شده استفاده می‌شود.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن دستگاه</span>
        </button>
      </div>

      {machines.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
          <EmptyState
            icon={<Cpu className="w-5 h-5" />}
            title="هنوز دستگاهی ثبت نشده است"
            description="اولین دستگاه لیزر CO2 کارگاه خود را اضافه کنید تا در بخش محاسبه DXF نمایش داده شود."
            actionLabel="افزودن اولین دستگاه"
            onAction={openNew}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {machines.map((machine) => (
            <div
              key={machine.id}
              className={`rounded-xl border p-5 bg-white dark:bg-[#141820] flex flex-col justify-between transition-colors ${
                machine.isDefault
                  ? 'border-amber-500/50 dark:border-amber-500/40'
                  : 'border-slate-200 dark:border-[#252c38]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 title={machine.name} className="text-base font-semibold text-slate-900 dark:text-[#edf0f5] truncate">
                      {machine.name}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-[#8b96aa]">
                      <span className="tabular-nums">{toPersianDigits(machine.powerWatts)} وات</span>
                      <span>·</span>
                      <span className="tabular-nums">
                        میز کار {toPersianDigits(machine.workWidthCm)}×{toPersianDigits(machine.workHeightCm)} سانتی‌متر
                      </span>
                    </div>
                  </div>
                  {machine.isDefault && (
                    <span className="text-xs font-medium text-amber-600 dark:text-amber-400 shrink-0 whitespace-nowrap">
                      دستگاه پیش‌فرض
                    </span>
                  )}
                </div>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-[#202632]">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-[#8b96aa]">سرعت برش</div>
                    <div className="mt-1 text-sm font-semibold tabular-nums text-slate-900 dark:text-[#edf0f5]" dir="ltr">
                      {machine.cutSpeedMmPerSec} mm/s
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-[#8b96aa]">سرعت حکاکی</div>
                    <div className="mt-1 text-sm font-semibold tabular-nums text-slate-900 dark:text-[#edf0f5]" dir="ltr">
                      {machine.engraveSpeedMmPerSec} mm/s
                    </div>
                  </div>
                </div>

                {machine.notes && (
                  <p className="mt-4 text-xs leading-5 text-slate-500 dark:text-[#8b96aa]">
                    {machine.notes}
                  </p>
                )}
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-[#202632] flex items-center justify-between gap-2">
                {machine.isDefault ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="w-3.5 h-3.5" />
                    <span>انتخاب‌شده برای محاسبات</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSetDefault(machine.id)}
                    className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline cursor-pointer whitespace-nowrap"
                  >
                    تنظیم به‌عنوان پیش‌فرض
                  </button>
                )}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(machine)}
                    className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-[#8b96aa] dark:hover:text-white dark:hover:bg-[#232b38] cursor-pointer"
                    title="ویرایش دستگاه"
                    aria-label={`ویرایش دستگاه ${machine.name}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={machines.length <= 1}
                    onClick={() => setDeleteTarget(machine)}
                    className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-500/10 dark:text-[#8b96aa] dark:hover:text-rose-400 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                    title={machines.length <= 1 ? 'برای حفظ حداقل یک دستگاه، امکان حذف آخرین دستگاه وجود ندارد.' : 'حذف دستگاه'}
                    aria-label={machines.length <= 1 ? `حذف دستگاه ${machine.name}؛ حذف آخرین دستگاه مجاز نیست` : `حذف دستگاه ${machine.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {machines.length <= 1 && (
                <p className="mt-2 text-[11px] text-slate-500 dark:text-[#778398] text-left">
                  برای حفظ حداقل یک پروفایل، آخرین دستگاه قابل حذف نیست.
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Machine Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'ویرایش پروفایل دستگاه' : 'افزودن دستگاه جدید'}
        description="مقادیر را مطابق مشخصات دستگاه کارگاه وارد کنید. واحد سرعت mm/s است."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor={`${fieldId}-name`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">نام دستگاه</label>
            <input
              id={`${fieldId}-name`}
              type="text"
              maxLength={100}
              required
              value={name}
              onChange={(e) => {
                e.currentTarget.setCustomValidity('');
                setName(e.target.value);
              }}
              placeholder="مثلاً: لیزر CO2 مدل 1390"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor={`${fieldId}-width`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">عرض میز کار (cm)</label>
              <input
                id={`${fieldId}-width`}
                type="number"
                required
                min={10}
                step={1}
                value={workWidthCm}
                onChange={(e) => setWorkWidthCm(e.target.value === '' ? '' : Number(e.target.value))}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-height`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">طول میز کار (cm)</label>
              <input
                id={`${fieldId}-height`}
                type="number"
                required
                min={10}
                step={1}
                value={workHeightCm}
                onChange={(e) => setWorkHeightCm(e.target.value === '' ? '' : Number(e.target.value))}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <div className="flex items-center gap-1 mb-1.5">
                <label htmlFor={`${fieldId}-power`} className="text-xs font-medium text-slate-700 dark:text-[#c5cede]">توان لیزر (W)</label>
                <Tooltip text="توان نامی تیوب لیزر CO2 بر حسب وات." />
              </div>
              <input
                id={`${fieldId}-power`}
                type="number"
                required
                min={10}
                step={1}
                value={powerWatts}
                onChange={(e) => setPowerWatts(e.target.value === '' ? '' : Number(e.target.value))}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-1 mb-1.5">
                <label htmlFor={`${fieldId}-cut-speed`} className="text-xs font-medium text-slate-700 dark:text-[#c5cede]">سرعت برش (mm/s)</label>
                <Tooltip text="سرعت پیش‌فرض حرکت در خطوط برش برای تخمین زمان کار." />
              </div>
              <input
                id={`${fieldId}-cut-speed`}
                type="number"
                required
                min={1}
                step="any"
                value={cutSpeedMmPerSec}
                onChange={(e) => setCutSpeedMmPerSec(e.target.value === '' ? '' : Number(e.target.value))}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <div className="flex items-center gap-1 mb-1.5">
                <label htmlFor={`${fieldId}-engrave-speed`} className="text-xs font-medium text-slate-700 dark:text-[#c5cede]">سرعت حکاکی (mm/s)</label>
                <Tooltip text="سرعت پیش‌فرض در مسیرهای حکاکی سطحی یا خطی." />
              </div>
              <input
                id={`${fieldId}-engrave-speed`}
                type="number"
                required
                min={10}
                step="any"
                value={engraveSpeedMmPerSec}
                onChange={(e) => setEngraveSpeedMmPerSec(e.target.value === '' ? '' : Number(e.target.value))}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
          </div>

          <div>
            <label htmlFor={`${fieldId}-notes`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">یادداشت کوتاه (اختیاری)</label>
            <input
              id={`${fieldId}-notes`}
              type="text"
              maxLength={300}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثلاً: مناسب برش MDF تا ۶ میل"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            />
          </div>

          <label className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-[#cbd3e1] cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 rounded accent-amber-600"
            />
            <span>این دستگاه به‌عنوان پیش‌فرض در محاسبه DXF انتخاب شود</span>
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-[#252c38]">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-[#2d3646] text-slate-700 dark:text-[#cbd3e1] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
            >
              ذخیره پروفایل
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteMachine(deleteTarget.id);
        }}
        title="حذف دستگاه"
        message={
          deleteTarget
            ? `آیا از حذف پروفایل «${deleteTarget.name}» اطمینان دارید؟`
            : ''
        }
      />
    </div>
  );
}
