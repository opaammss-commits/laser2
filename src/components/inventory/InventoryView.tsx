import { useId, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  Layers,
  Pencil,
  Plus,
  Scissors,
  Search,
  Trash2,
} from 'lucide-react';
import type { ConsumptionLog, MaterialItem } from '../../types/lasercalc';
import {
  formatNumber,
  formatPersianDate,
  formatToman,
  toPersianDigits,
} from '../../utils/formatters';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Drawer } from '../ui/Drawer';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';

interface InventoryViewProps {
  materials: MaterialItem[];
  consumptionLogs: ConsumptionLog[];
  onSaveMaterial: (
    item: Omit<MaterialItem, 'id' | 'remnants' | 'wasteAreaSqCm'> & { id?: string },
  ) => void;
  onAddStock: (materialId: string, count: number, note: string) => void;
  onRecordConsumption: (payload: {
    materialId: string;
    widthCm: number;
    heightCm: number;
    wastePercent: number;
    note: string;
  }) => void;
  onDeleteMaterial: (materialId: string) => void;
}

type StockFilter = 'all' | 'low' | 'ok';

export function InventoryView({
  materials,
  consumptionLogs,
  onSaveMaterial,
  onAddStock,
  onRecordConsumption,
  onDeleteMaterial,
}: InventoryViewProps) {
  const fieldId = useId();
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [editing, setEditing] = useState<MaterialItem | null>(null);
  const [stockTarget, setStockTarget] = useState<MaterialItem | null>(null);
  const [consumeTarget, setConsumeTarget] = useState<MaterialItem | null>(null);
  const [detailTarget, setDetailTarget] = useState<MaterialItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MaterialItem | null>(null);

  // Material form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<MaterialItem['category']>('چوب و MDF');
  const [thicknessMm, setThicknessMm] = useState(3);
  const [sheetWidthCm, setSheetWidthCm] = useState(60);
  const [sheetHeightCm, setSheetHeightCm] = useState(90);
  const [fullSheets, setFullSheets] = useState(6);
  const [purchasePricePerSheet, setPurchasePricePerSheet] = useState(145000);
  const [lowStockThreshold, setLowStockThreshold] = useState(3);
  const [notes, setNotes] = useState('');

  // Add stock state
  const [incomingCount, setIncomingCount] = useState(5);
  const [incomingNote, setIncomingNote] = useState('');

  // Consume section state (defaults match user's MDF 30x20cm workflow example!)
  const [consumeWidthCm, setConsumeWidthCm] = useState(30);
  const [consumeHeightCm, setConsumeHeightCm] = useState(20);
  const [consumeWastePct, setConsumeWastePct] = useState(5);
  const [consumeNote, setConsumeNote] = useState('');

  const openNewMaterial = () => {
    setEditing(null);
    setName('');
    setCategory('چوب و MDF');
    setThicknessMm(3);
    setSheetWidthCm(60);
    setSheetHeightCm(90);
    setFullSheets(6);
    setPurchasePricePerSheet(145000);
    setLowStockThreshold(3);
    setNotes('');
    setMaterialModalOpen(true);
  };

  const openEditMaterial = (item: MaterialItem) => {
    setEditing(item);
    setName(item.name);
    setCategory(item.category);
    setThicknessMm(item.thicknessMm);
    setSheetWidthCm(item.sheetWidthCm);
    setSheetHeightCm(item.sheetHeightCm);
    setFullSheets(item.fullSheets);
    setPurchasePricePerSheet(item.purchasePricePerSheet);
    setLowStockThreshold(item.lowStockThreshold);
    setNotes(item.notes ?? '');
    setMaterialModalOpen(true);
  };

  const handleSaveMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSaveMaterial({
      id: editing?.id,
      name: name.trim(),
      category,
      thicknessMm: Math.max(0.5, thicknessMm),
      sheetWidthCm: Math.max(10, sheetWidthCm),
      sheetHeightCm: Math.max(10, sheetHeightCm),
      fullSheets: Math.max(0, fullSheets),
      purchasePricePerSheet: Math.max(0, purchasePricePerSheet),
      lowStockThreshold: Math.max(0, lowStockThreshold),
      notes: notes.trim() || undefined,
    });
    setMaterialModalOpen(false);
  };

  const handleOpenConsume = (item: MaterialItem) => {
    setConsumeTarget(item);
    setConsumeWidthCm(Math.min(30, item.sheetWidthCm));
    setConsumeHeightCm(Math.min(20, item.sheetHeightCm));
    setConsumeWastePct(5);
    setConsumeNote('');
  };

  const handleConfirmConsume = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consumeTarget || consumeWidthCm <= 0 || consumeHeightCm <= 0) return;
    onRecordConsumption({
      materialId: consumeTarget.id,
      widthCm: consumeWidthCm,
      heightCm: consumeHeightCm,
      wastePercent: consumeWastePct,
      note: consumeNote.trim() || 'برش از ورق انبار',
    });
    setConsumeTarget(null);
  };

  const handleConfirmStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockTarget || incomingCount <= 0) return;
    onAddStock(stockTarget.id, incomingCount, incomingNote.trim() || 'ورود موجودی جدید');
    setStockTarget(null);
    setIncomingNote('');
  };

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return materials.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      const isLow = item.fullSheets <= item.lowStockThreshold;
      if (stockFilter === 'low' && !isLow) return false;
      if (stockFilter === 'ok' && isLow) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [materials, searchQuery, stockFilter, categoryFilter]);

  const totalInventoryValue = useMemo(
    () =>
      materials.reduce(
        (sum, item) => sum + item.fullSheets * item.purchasePricePerSheet,
        0,
      ),
    [materials],
  );

  const totalRemnantsCount = useMemo(
    () =>
      materials.reduce(
        (sum, item) => sum + item.remnants.reduce((s, r) => s + r.count, 0),
        0,
      ),
    [materials],
  );

  const detailLogs = useMemo(() => {
    if (!detailTarget) return [];
    return consumptionLogs.filter((l) => l.materialId === detailTarget.id);
  }, [detailTarget, consumptionLogs]);

  // Live visual ratio for the sheet consumption modal
  const cutWidthRatio = consumeTarget
    ? Math.min(100, (consumeWidthCm / Math.max(1, consumeTarget.sheetWidthCm)) * 100)
    : 0;
  const cutHeightRatio = consumeTarget
    ? Math.min(100, (consumeHeightCm / Math.max(1, consumeTarget.sheetHeightCm)) * 100)
    : 0;

  return (
    <div className="space-y-5">
      {/* Compact Inventory Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
          <div className="text-xs text-slate-500 dark:text-[#8b96aa]">ارزش ورق‌های کامل موجود</div>
          <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-[#edf0f5]">
            {formatToman(totalInventoryValue)}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
          <div className="text-xs text-slate-500 dark:text-[#8b96aa]">تکه‌های باقی‌مانده قابل استفاده</div>
          <div className="mt-1.5 text-lg font-bold tabular-nums text-sky-600 dark:text-sky-400">
            {toPersianDigits(totalRemnantsCount)} قطعه
          </div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
          <div className="text-xs text-slate-500 dark:text-[#8b96aa]">مواد نیازمند شارژ</div>
          <div className="mt-1.5 text-lg font-bold tabular-nums text-rose-600 dark:text-rose-400">
            {toPersianDigits(materials.filter((m) => m.fullSheets <= m.lowStockThreshold).length)} مورد
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openNewMaterial}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن متریال جدید</span>
          </button>

          <div role="group" aria-label="فیلتر وضعیت موجودی" className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#11151c] border border-slate-200 dark:border-[#222834]">
            {[
              { id: 'all' as StockFilter, label: 'همه' },
              { id: 'low' as StockFilter, label: 'کم‌موجودی' },
              { id: 'ok' as StockFilter, label: 'موجود' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={stockFilter === opt.id}
                onClick={() => setStockFilter(opt.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  stockFilter === opt.id
                    ? 'bg-white dark:bg-[#1e2633] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-[#909cb2]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="فیلتر دسته‌بندی متریال"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2a3240] bg-white dark:bg-[#141820] text-xs font-medium text-slate-700 dark:text-[#cbd3e1]"
          >
            <option value="all">همه دسته‌ها</option>
            <option value="چوب و MDF">چوب و MDF</option>
            <option value="پلکسی‌گلاس">پلکسی‌گلاس</option>
            <option value="تخته سه‌لایی">تخته سه‌لایی</option>
            <option value="چرم و پارچه">چرم و پارچه</option>
            <option value="سایر">سایر</option>
          </select>

          <div className="relative flex-1 sm:flex-initial sm:w-64">
            <Search className="w-4 h-4 text-slate-400 dark:text-[#768298] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="جستجوی متریال بر اساس نام یا دسته‌بندی"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی متریال..."
              className="w-full h-9 ps-9 pe-3 rounded-lg border border-slate-200 dark:border-[#2a3240] bg-white dark:bg-[#141820] text-sm text-slate-900 dark:text-[#edf0f5] placeholder:text-slate-400 dark:placeholder:text-[#6e7a90]"
            />
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
        {filteredMaterials.length === 0 ? (
          <EmptyState
            icon={<Layers className="w-5 h-5" />}
            title={materials.length === 0 ? 'هنوز متریالی در انبار ثبت نشده است' : 'متریالی مطابق فیلتر پیدا نشد'}
            description={materials.length === 0 ? 'برای شروع، اولین متریال و مشخصات ورق آن را ثبت کنید.' : 'فیلترها یا عبارت جستجو را تغییر دهید.'}
            actionLabel="افزودن متریال"
            onAction={openNewMaterial}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start border-collapse min-w-[920px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#10141b] text-xs font-medium text-slate-500 dark:text-[#8b96aa]">
                  <th className="py-3 px-4 text-start">نام متریال</th>
                  <th className="py-3 px-4 text-start">ضخامت و ابعاد ورق</th>
                  <th className="py-3 px-4 text-start">قیمت خرید هر ورق</th>
                  <th className="py-3 px-4 text-start">موجودی ورق کامل</th>
                  <th className="py-3 px-4 text-start">تکه‌های باقی‌مانده</th>
                  <th className="py-3 px-4 text-start">پرتی کل</th>
                  <th className="py-3 px-4 text-end">عملیات سریع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#202632]">
                {filteredMaterials.map((item) => {
                  const isLow = item.fullSheets <= item.lowStockThreshold;
                  const remnantPieces = item.remnants.reduce((s, r) => s + r.count, 0);
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-[#181e28] transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <button type="button" onClick={() => setDetailTarget(item)} className="font-medium text-start text-slate-900 dark:text-[#edf0f5] hover:text-amber-700 dark:hover:text-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500 rounded-sm">
                          {item.name}
                        </button>
                        <div className="text-xs text-slate-400 dark:text-[#768298]">
                          {item.category}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-xs text-slate-700 dark:text-[#cbd3e1] whitespace-nowrap">
                        <div>{formatNumber(item.thicknessMm, item.thicknessMm % 1 === 0 ? 0 : 1)} میلی‌متر</div>
                        <div className="text-slate-400 dark:text-[#768298]">
                          {toPersianDigits(item.sheetWidthCm)}×{toPersianDigits(item.sheetHeightCm)} سانتی‌متر
                        </div>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-slate-700 dark:text-[#cbd3e1] whitespace-nowrap">
                        {formatToman(item.purchasePricePerSheet)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`font-semibold tabular-nums ${
                            isLow
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {toPersianDigits(item.fullSheets)} ورق
                        </span>
                        {isLow && (
                          <div className="text-[11px] text-rose-500 dark:text-rose-400">
                            موجودی کم
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-xs text-slate-600 dark:text-[#a5b0c2] whitespace-nowrap">
                        {remnantPieces > 0 ? `${toPersianDigits(remnantPieces)} تکه` : 'ندارد'}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-xs text-slate-500 dark:text-[#8b96aa] whitespace-nowrap">
                        {formatNumber(item.wasteAreaSqCm)} cm²
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenConsume(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-amber-600/12 text-amber-700 dark:text-amber-400 hover:bg-amber-600/20 transition-colors cursor-pointer"
                            aria-label={`ثبت مصرف از متریال ${item.name}`}
                          >
                            <Scissors className="w-3.5 h-3.5" />
                            <span>ثبت مصرف</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setStockTarget(item);
                              setIncomingCount(5);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-200 dark:border-[#2c3545] text-slate-700 dark:text-[#cbd3e1] hover:bg-slate-100 dark:hover:bg-[#1e2633] transition-colors cursor-pointer"
                            aria-label={`ثبت ورود موجودی برای ${item.name}`}
                          >
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                            <span>ورود</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditMaterial(item)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-[#8b96aa] dark:hover:text-white dark:hover:bg-[#232b38] cursor-pointer"
                            title="ویرایش"
                            aria-label={`ویرایش متریال ${item.name}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-500/10 dark:text-[#8b96aa] dark:hover:text-rose-400 cursor-pointer"
                            title="حذف"
                            aria-label={`حذف متریال ${item.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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

      {/* Add / Edit Material Modal */}
      <Modal
        open={materialModalOpen}
        onClose={() => setMaterialModalOpen(false)}
        title={editing ? 'ویرایش متریال' : 'افزودن متریال جدید'}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSaveMaterial} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor={`${fieldId}-name`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                نام متریال
              </label>
              <input
                id={`${fieldId}-name`}
                type="text"
                required
                pattern=".*\\S.*"
                title="نام متریال نمی‌تواند فقط شامل فاصله باشد."
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً: MDF خام ۳ میل"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-category`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                دسته‌بندی
              </label>
              <select
                id={`${fieldId}-category`}
                value={category}
                onChange={(e) => setCategory(e.target.value as MaterialItem['category'])}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
              >
                <option value="چوب و MDF">چوب و MDF</option>
                <option value="پلکسی‌گلاس">پلکسی‌گلاس</option>
                <option value="تخته سه‌لایی">تخته سه‌لایی</option>
                <option value="چرم و پارچه">چرم و پارچه</option>
                <option value="سایر">سایر</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor={`${fieldId}-thickness`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                ضخامت (mm)
              </label>
              <input
                id={`${fieldId}-thickness`}
                type="number"
                min={0.5}
                step={0.5}
                required
                value={thicknessMm}
                onChange={(e) => setThicknessMm(Number(e.target.value) || 1)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-sheet-width`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                عرض ورق (cm)
              </label>
              <input
                id={`${fieldId}-sheet-width`}
                type="number"
                min={10}
                required
                value={sheetWidthCm}
                onChange={(e) => setSheetWidthCm(Number(e.target.value) || 10)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-sheet-height`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                طول ورق (cm)
              </label>
              <input
                id={`${fieldId}-sheet-height`}
                type="number"
                min={10}
                required
                value={sheetHeightCm}
                onChange={(e) => setSheetHeightCm(Number(e.target.value) || 10)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor={`${fieldId}-full-sheets`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                تعداد ورق کامل
              </label>
              <input
                id={`${fieldId}-full-sheets`}
                type="number"
                min={0}
                required
                value={fullSheets}
                onChange={(e) => setFullSheets(Number(e.target.value) || 0)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-purchase-price`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                قیمت هر ورق (تومان)
              </label>
              <input
                id={`${fieldId}-purchase-price`}
                type="number"
                min={0}
                step={5000}
                required
                value={purchasePricePerSheet}
                onChange={(e) => setPurchasePricePerSheet(Number(e.target.value) || 0)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-low-stock`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                حد هشدار کمبود
              </label>
              <input
                id={`${fieldId}-low-stock`}
                type="number"
                min={0}
                required
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(Number(e.target.value) || 0)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-[#252c38]">
            <button
              type="button"
              onClick={() => setMaterialModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-[#2d3646] text-slate-700 dark:text-[#cbd3e1] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
            >
              ذخیره متریال
            </button>
          </div>
        </form>
      </Modal>

      {/* Register Incoming Stock Modal */}
      <Modal
        open={Boolean(stockTarget)}
        onClose={() => setStockTarget(null)}
        title="ثبت ورود موجودی جدید"
        description={
          stockTarget
            ? `${stockTarget.name} — موجودی فعلی: ${toPersianDigits(stockTarget.fullSheets)} ورق کامل`
            : undefined
        }
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleConfirmStock} className="space-y-4">
          <div>
            <label htmlFor={`${fieldId}-incoming-count`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              تعداد ورق واردشده
            </label>
            <input
              id={`${fieldId}-incoming-count`}
              type="number"
              min={1}
              required
              value={incomingCount}
              onChange={(e) => setIncomingCount(Number(e.target.value) || 1)}
              dir="ltr"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
            />
          </div>
          <div>
            <label htmlFor={`${fieldId}-incoming-note`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              توضیح (اختیاری)
            </label>
            <input
              id={`${fieldId}-incoming-note`}
              type="text"
              maxLength={300}
              value={incomingNote}
              onChange={(e) => setIncomingNote(e.target.value)}
              placeholder="مثلاً: خرید جدید از بازار چوب"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            />
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-[#252c38]">
            <button
              type="button"
              onClick={() => setStockTarget(null)}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-[#2d3646] text-slate-700 dark:text-[#cbd3e1] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
            >
              افزودن به انبار
            </button>
          </div>
        </form>
      </Modal>

      {/* Intuitive Record Consumed Section Modal (with visual sheet preview) */}
      <Modal
        open={Boolean(consumeTarget)}
        onClose={() => setConsumeTarget(null)}
        title="ثبت مصرف بخشی از ورق"
        description={
          consumeTarget
            ? `${consumeTarget.name} · اندازه استاندارد ورق: ${toPersianDigits(consumeTarget.sheetWidthCm)}×${toPersianDigits(consumeTarget.sheetHeightCm)} سانتی‌متر`
            : undefined
        }
        maxWidthClass="max-w-lg"
      >
        {consumeTarget && (
          <form onSubmit={handleConfirmConsume} className="space-y-4">
            {/* Visual Proportional Sheet Preview */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#0f131a]">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-[#8b96aa] mb-2">
                <span>نمایش تقریبی برش روی ورق کامل</span>
                <span className="tabular-nums">
                  {toPersianDigits(consumeWidthCm)}×{toPersianDigits(consumeHeightCm)} از {toPersianDigits(consumeTarget.sheetWidthCm)}×{toPersianDigits(consumeTarget.sheetHeightCm)} سانتی‌متر
                </span>
              </div>
              <div className="relative mx-auto w-full max-w-[280px] aspect-[3/2] rounded-md border border-slate-300 dark:border-[#374151] bg-slate-200/60 dark:bg-[#1a2230] overflow-hidden">
                <div
                  className="absolute top-0 start-0 bg-amber-500/35 border-b border-e border-amber-500 flex items-center justify-center text-[11px] font-medium text-amber-900 dark:text-amber-200 tabular-nums transition-all"
                  style={{
                    width: `${Math.max(12, cutWidthRatio)}%`,
                    height: `${Math.max(12, cutHeightRatio)}%`,
                  }}
                >
                  مصرفی
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor={`${fieldId}-consume-width`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                  عرض مصرفی (cm)
                </label>
                <input
                  id={`${fieldId}-consume-width`}
                  type="number"
                  min={1}
                  max={consumeTarget.sheetWidthCm}
                  required
                  value={consumeWidthCm}
                  onChange={(e) => setConsumeWidthCm(Number(e.target.value) || 1)}
                  dir="ltr"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
                />
              </div>
              <div>
                <label htmlFor={`${fieldId}-consume-height`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                  طول مصرفی (cm)
                </label>
                <input
                  id={`${fieldId}-consume-height`}
                  type="number"
                  min={1}
                  max={consumeTarget.sheetHeightCm}
                  required
                  value={consumeHeightCm}
                  onChange={(e) => setConsumeHeightCm(Number(e.target.value) || 1)}
                  dir="ltr"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
                />
              </div>
              <div>
                <label htmlFor={`${fieldId}-consume-waste`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                  پرتی تقریبی (٪)
                </label>
                <input
                  id={`${fieldId}-consume-waste`}
                  type="number"
                  min={0}
                  max={60}
                  required
                  value={consumeWastePct}
                  onChange={(e) => setConsumeWastePct(Number(e.target.value) || 0)}
                  dir="ltr"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
                />
              </div>
            </div>

            <div>
              <label htmlFor={`${fieldId}-consume-note`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                شرح مصرف (اختیاری)
              </label>
              <input
                id={`${fieldId}-consume-note`}
                type="text"
                maxLength={300}
                value={consumeNote}
                onChange={(e) => setConsumeNote(e.target.value)}
                placeholder="مثلاً: برش برای سفارش جعبه هدیه"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-[#252c38]">
              <button
                type="button"
                onClick={() => setConsumeTarget(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-[#2d3646] text-slate-700 dark:text-[#cbd3e1] cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
              >
                ثبت برش و ذخیره تکه باقی‌مانده
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Material Remnants & Logs Drawer */}
      <Drawer
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={detailTarget?.name ?? ''}
        subtitle={
          detailTarget
            ? `${detailTarget.category} · ضخامت ${toPersianDigits(detailTarget.thicknessMm)} میل · ورق ${toPersianDigits(detailTarget.sheetWidthCm)}×${toPersianDigits(detailTarget.sheetHeightCm)} سانتی‌متر`
            : undefined
        }
      >
        {detailTarget && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#0f131a]">
                <div className="text-[11px] text-slate-500 dark:text-[#8b96aa]">ورق کامل</div>
                <div className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-[#edf0f5]">
                  {toPersianDigits(detailTarget.fullSheets)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#0f131a]">
                <div className="text-[11px] text-slate-500 dark:text-[#8b96aa]">تکه باقی‌مانده</div>
                <div className="mt-1 text-base font-bold tabular-nums text-sky-600 dark:text-sky-400">
                  {toPersianDigits(detailTarget.remnants.reduce((s, r) => s + r.count, 0))}
                </div>
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#0f131a]">
                <div className="text-[11px] text-slate-500 dark:text-[#8b96aa]">پرتی</div>
                <div className="mt-1 text-base font-bold tabular-nums text-amber-600 dark:text-amber-400">
                  {formatNumber(detailTarget.wasteAreaSqCm)} cm²
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5] mb-3">
                تکه‌های باقی‌مانده قابل استفاده
              </h3>
              {detailTarget.remnants.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-[#8b96aa] p-4 rounded-xl border border-dashed border-slate-200 dark:border-[#2a3240]">
                  هنوز تکه باقی‌مانده‌ای برای این متریال ثبت نشده است.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-[#202632] rounded-xl border border-slate-200 dark:border-[#252c38]">
                  {detailTarget.remnants.map((rem) => (
                    <div key={rem.id} className="p-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium tabular-nums text-slate-900 dark:text-[#edf0f5]">
                          {toPersianDigits(rem.widthCm)} × {toPersianDigits(rem.heightCm)} سانتی‌متر
                        </div>
                        {rem.note && (
                          <div className="text-xs text-slate-500 dark:text-[#8b96aa] mt-0.5">
                            {rem.note}
                          </div>
                        )}
                      </div>
                      <div className="text-xs font-semibold tabular-nums text-sky-600 dark:text-sky-400">
                        {toPersianDigits(rem.count)} عدد
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5] mb-3">
                سابقه مصرف‌های ثبت‌شده
              </h3>
              {detailLogs.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-[#8b96aa]">
                  سابقه‌ای ثبت نشده است.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-[#202632] rounded-xl border border-slate-200 dark:border-[#252c38]">
                  {detailLogs.map((log) => (
                    <div key={log.id} className="p-3.5 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium tabular-nums text-slate-900 dark:text-[#edf0f5]">
                          برش {toPersianDigits(log.widthCm)}×{toPersianDigits(log.heightCm)} سانتی‌متر
                        </span>
                        <span className="text-slate-400 dark:text-[#768298] tabular-nums">
                          {formatPersianDate(log.date)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-[#8b96aa]">
                        {log.sourceLabel} · پرتی {toPersianDigits(log.wastePercent)}٪
                        {log.note ? ` · ${log.note}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteMaterial(deleteTarget.id);
        }}
        title="حذف متریال"
        message={
          deleteTarget
            ? `آیا از حذف «${deleteTarget.name}» از انبار اطمینان دارید؟`
            : ''
        }
      />
    </div>
  );
}
