import { useMemo, useRef, useState } from 'react';
import {
  Clock,
  ClipboardPlus,
  FileUp,
  Layers,
  Ruler,
  Upload,
} from 'lucide-react';
import { DXF_SAMPLE_FILES } from '../../data/mockData';
import type {
  DxfLayerType,
  DxfSampleFile,
  Machine,
  MaterialItem,
} from '../../types/lasercalc';
import {
  formatDurationFromSeconds,
  formatNumber,
  formatToman,
} from '../../utils/formatters';
import { Modal } from '../ui/Modal';
import { Tooltip } from '../ui/Tooltip';
import { DxfCanvas } from './DxfCanvas';

interface DxfCalculatorViewProps {
  machines: Machine[];
  materials: MaterialItem[];
  onRecordConsumption: (payload: {
    materialId: string;
    widthCm: number;
    heightCm: number;
    wastePercent: number;
    note: string;
  }) => void;
  onCreateOrderFromCalc: (payload: {
    description: string;
    totalAmount: number;
    laserServiceCost: number;
  }) => void;
  onNotify: (message: string, tone?: 'success' | 'info') => void;
}

export function DxfCalculatorView({
  machines,
  materials,
  onRecordConsumption,
  onCreateOrderFromCalc,
  onNotify,
}: DxfCalculatorViewProps) {
  const defaultMachine = machines.find((m) => m.isDefault) ?? machines[0];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<DxfSampleFile>(DXF_SAMPLE_FILES[0]);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileImportError, setFileImportError] = useState<string | null>(null);

  const [visibleLayers, setVisibleLayers] = useState<Record<DxfLayerType, boolean>>({
    cut: true,
    engrave: true,
    score: true,
  });

  const [selectedMachineId, setSelectedMachineId] = useState<string>(defaultMachine?.id ?? '');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(
    DXF_SAMPLE_FILES[0].suggestedMaterialId ?? materials[0]?.id ?? '',
  );
  const [cutSpeedMmPerSec, setCutSpeedMmPerSec] = useState<number>(
    defaultMachine?.cutSpeedMmPerSec ?? 18,
  );
  const [pricePerMeter, setPricePerMeter] = useState<number>(18000);

  // Quick material consumption modal
  const [consumeOpen, setConsumeOpen] = useState(false);
  const [consumeWidthCm, setConsumeWidthCm] = useState<number>(30);
  const [consumeHeightCm, setConsumeHeightCm] = useState<number>(20);
  const [consumeWastePct, setConsumeWastePct] = useState<number>(5);
  const [consumeNote, setConsumeNote] = useState<string>('');

  const selectedMachine = useMemo(
    () => machines.find((m) => m.id === selectedMachineId) ?? defaultMachine,
    [machines, selectedMachineId, defaultMachine],
  );

  const selectedMaterial = useMemo(
    () => materials.find((m) => m.id === selectedMaterialId) ?? materials[0],
    [materials, selectedMaterialId],
  );

  const activePathMeters = useMemo(() => {
    const cut = visibleLayers.cut ? selectedFile.cutLengthMm : 0;
    const engrave = visibleLayers.engrave ? selectedFile.engraveLengthMm : 0;
    const score = visibleLayers.score ? selectedFile.scoreLengthMm : 0;
    return (cut + engrave + score) / 1000;
  }, [selectedFile, visibleLayers]);

  const totalPathMeters = useMemo(
    () =>
      (selectedFile.cutLengthMm + selectedFile.engraveLengthMm + selectedFile.scoreLengthMm) /
      1000,
    [selectedFile],
  );

  // Formula strictly matching prompt specification:
  // Total laser price = calculated path length in meters × user-entered price per meter
  const totalLaserPrice = useMemo(
    () => Math.round(totalPathMeters * Math.max(0, pricePerMeter)),
    [totalPathMeters, pricePerMeter],
  );

  // Simple operation time estimate
  const estimatedSeconds = useMemo(() => {
    const safeCutSpeed = Math.max(1, cutSpeedMmPerSec);
    const safeEngraveSpeed = Math.max(10, selectedMachine?.engraveSpeedMmPerSec ?? 250);
    const cutTime = (selectedFile.cutLengthMm + selectedFile.scoreLengthMm) / safeCutSpeed;
    const engraveTime = selectedFile.engraveLengthMm / safeEngraveSpeed;
    // Add modest travel overhead factor
    return (cutTime + engraveTime) * 1.15;
  }, [selectedFile, cutSpeedMmPerSec, selectedMachine]);

  const handleSelectSample = (sample: DxfSampleFile) => {
    setSelectedFile(sample);
    setUploadedFileName(null);
    if (sample.suggestedMaterialId) {
      setSelectedMaterialId(sample.suggestedMaterialId);
    }
    setConsumeWidthCm(Math.ceil(sample.widthMm / 10));
    setConsumeHeightCm(Math.ceil(sample.heightMm / 10));
  };

  const handleMachineChange = (machineId: string) => {
    setSelectedMachineId(machineId);
    const machine = machines.find((m) => m.id === machineId);
    if (machine) {
      setCutSpeedMmPerSec(machine.cutSpeedMmPerSec);
    }
  };

  const handleFileImport = (file: File | undefined) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.dxf')) {
      const message = 'فرمت فایل پشتیبانی نمی‌شود؛ لطفاً یک فایل با پسوند DXF انتخاب کنید.';
      setFileImportError(message);
      onNotify(message, 'info');
      return;
    }
    setFileImportError(null);
    setUploadedFileName(file.name);
    // Keep preview usable without implementing a new DXF engine
    const fallbackSample = DXF_SAMPLE_FILES[0];
    setSelectedFile({
      ...fallbackSample,
      id: `uploaded-${Date.now()}`,
      fileName: file.name,
      title: `فایل واردشده: ${file.name}`,
    });
    onNotify(
      'فایل DXF بارگذاری شد. برای محاسبه دقیق در نسخه نهایی، موتور پردازش DXF دسکتاپ متصل می‌شود.',
      'info',
    );
  };

  const handleToggleLayer = (layer: DxfLayerType) => {
    setVisibleLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  const handleOpenConsumeModal = () => {
    setConsumeWidthCm(Math.max(1, Math.ceil(selectedFile.widthMm / 10)));
    setConsumeHeightCm(Math.max(1, Math.ceil(selectedFile.heightMm / 10)));
    setConsumeWastePct(5);
    setConsumeNote(`محاسبه فایل ${selectedFile.fileName}`);
    setConsumeOpen(true);
  };

  const handleConfirmConsumption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterial) return;
    if (consumeWidthCm <= 0 || consumeHeightCm <= 0) return;

    onRecordConsumption({
      materialId: selectedMaterial.id,
      widthCm: consumeWidthCm,
      heightCm: consumeHeightCm,
      wastePercent: consumeWastePct,
      note: consumeNote || `برش فایل ${selectedFile.fileName}`,
    });
    setConsumeOpen(false);
  };

  const fitsOnMachine = selectedMachine
    ? selectedFile.widthMm <= selectedMachine.workWidthCm * 10 &&
      selectedFile.heightMm <= selectedMachine.workHeightCm * 10
    : true;

  return (
    <div className="space-y-5">
      {/* Top Import Strip */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            handleFileImport(e.dataTransfer.files[0]);
          }}
          className={`flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-lg border border-dashed transition-colors ${
            isDragOver
              ? 'border-amber-500 bg-amber-500/10'
              : 'border-slate-300 dark:border-[#323b4b] bg-slate-50 dark:bg-[#0f131a]'
          }`}
        >
          <FileUp className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <div className="text-xs text-slate-600 dark:text-[#a5b0c2]">
            {uploadedFileName ? (
              <span>
                فایل انتخاب‌شده:{' '}
                <strong className="font-mono text-slate-900 dark:text-white" dir="ltr">
                  {uploadedFileName}
                </strong>
              </span>
            ) : (
              <span>فایل DXF را اینجا بکشید یا از سیستم انتخاب کنید</span>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".dxf"
            className="hidden"
            onChange={(e) => {
              handleFileImport(e.target.files?.[0]);
              // Allow selecting the same file again after a previous attempt.
              e.currentTarget.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-900 dark:bg-[#232b38] hover:bg-slate-800 dark:hover:bg-[#2d3748] text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>انتخاب فایل DXF</span>
          </button>
        </div>

        {uploadedFileName && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs leading-5 text-amber-800 dark:text-amber-200"
          >
            <span className="mt-0.5 shrink-0" aria-hidden="true">ⓘ</span>
            <p>
              فایل انتخاب شده است، اما پیش‌نمایش و اعداد فعلی از داده نمونه هستند و محتوای واقعی DXF هنوز پردازش نشده است.
              پس از اتصال موتور DXF، هندسه و محاسبات واقعی جایگزین این داده‌ها می‌شوند.
            </p>
          </div>
        )}

        {/* Quick Sample Switcher */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-500 dark:text-[#7a869c] whitespace-nowrap">
            نمونه‌های آماده:
          </span>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0f131a] border border-slate-200 dark:border-[#222834] flex-wrap">
            {DXF_SAMPLE_FILES.map((sample) => {
              const isSelected = !uploadedFileName && selectedFile.id === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleSelectSample(sample)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-white dark:bg-[#1e2633] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-[#909cb2] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {sample.title.split(' ').slice(0, 2).join(' ')}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Canvas + Calculation Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Large Central Read-Only Viewer */}
        <div className="xl:col-span-8 min-w-0">
          <DxfCanvas
            file={selectedFile}
            visibleLayers={visibleLayers}
            onToggleLayer={handleToggleLayer}
          />
          {!fitsOnMachine && selectedMachine && (
            <p className="mt-2.5 text-xs text-amber-700 dark:text-amber-400">
              توجه: ابعاد این فایل ({selectedFile.widthMm}×{selectedFile.heightMm} میلی‌متر) از میز کار دستگاه انتخاب‌شده ({selectedMachine.workWidthCm}×{selectedMachine.workHeightCm} سانتی‌متر) بزرگ‌تر است.
            </p>
          )}
        </div>

        {/* Simple Calculation Panel */}
        <div className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] p-5 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
              محاسبه قیمت خدمات لیزر
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#8b96aa]">
              تنظیمات ساده برای برآورد سریع زمان و هزینه برش
            </p>
          </div>

          <div className="space-y-4">
            {/* Machine */}
            <div>
              <label
                htmlFor="dxf-machine"
                className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5"
              >
                دستگاه لیزر
              </label>
              {machines.length === 0 && (
                <p className="mb-2 text-xs text-amber-700 dark:text-amber-300" role="status">
                  هنوز دستگاهی تعریف نشده است؛ می‌توانید پیش‌نمایش را ببینید، اما انتخاب دستگاه در دسترس نیست.
                </p>
              )}
              <select
                id="dxf-machine"
                disabled={machines.length === 0}
                value={selectedMachineId}
                onChange={(e) => handleMachineChange(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5] focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              >
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.powerWatts}W)
                  </option>
                ))}
              </select>
            </div>

            {/* Material */}
            <div>
              <label
                htmlFor="dxf-material"
                className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5"
              >
                نوع متریال
              </label>
              {materials.length === 0 && (
                <p className="mb-2 text-xs text-amber-700 dark:text-amber-300" role="status">
                  متریالی در انبار ثبت نشده است؛ ابتدا از بخش انبار یک متریال اضافه کنید.
                </p>
              )}
              <select
                id="dxf-material"
                disabled={materials.length === 0}
                value={selectedMaterialId}
                onChange={(e) => setSelectedMaterialId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5] focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              >
                {materials.map((mat) => (
                  <option key={mat.id} value={mat.id}>
                    {mat.name} — موجودی: {mat.fullSheets} ورق
                  </option>
                ))}
              </select>
            </div>

            {/* Cutting Speed & Price per Meter */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <label
                    htmlFor="dxf-speed"
                    className="text-xs font-medium text-slate-700 dark:text-[#c5cede]"
                  >
                    سرعت برش (mm/s)
                  </label>
                  <Tooltip text="سرعت حرکت هد لیزر بر حسب میلی‌متر بر ثانیه. مقدار بیشتر باعث کاهش زمان تخمینی کار می‌شود." />
                </div>
                <input
                  id="dxf-speed"
                  type="number"
                  min={1}
                  max={500}
                  value={cutSpeedMmPerSec}
                  onChange={(e) => setCutSpeedMmPerSec(Math.min(500, Math.max(1, Number(e.target.value) || 1)))}
                  dir="ltr"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5] focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
              </div>

              <div>
                <label
                  htmlFor="dxf-price"
                  className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5"
                >
                  قیمت هر متر (تومان)
                </label>
                <input
                  id="dxf-price"
                  type="number"
                  min={0}
                  step={500}
                  value={pricePerMeter}
                  onChange={(e) => setPricePerMeter(Number(e.target.value) || 0)}
                  dir="ltr"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5] focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
              </div>
            </div>
          </div>

          <div className="h-px bg-slate-200 dark:bg-[#252c38]" />

          {/* Clean Calculation Output */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-500 dark:text-[#8b96aa]">
                <Ruler className="w-3.5 h-3.5" />
                <span>طول تقریبی مسیر کل</span>
              </span>
              <span className="font-semibold tabular-nums text-slate-900 dark:text-[#edf0f5]">
                {formatNumber(totalPathMeters, 2)} متر
              </span>
            </div>

            {activePathMeters !== totalPathMeters && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-[#8b96aa]">
                  مسیر لایه‌های نمایش‌داده‌شده
                </span>
                <span className="tabular-nums text-slate-700 dark:text-[#cbd3e1]">
                  {formatNumber(activePathMeters, 2)} متر
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-500 dark:text-[#8b96aa]">
                <Clock className="w-3.5 h-3.5" />
                <span>زمان تخمینی عملیات</span>
              </span>
              <span className="font-semibold tabular-nums text-slate-900 dark:text-[#edf0f5]">
                {formatDurationFromSeconds(estimatedSeconds)}
              </span>
            </div>

            <div className="pt-3 mt-1 border-t border-slate-200 dark:border-[#252c38]">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-[#a5b0c2]">
                  مبلغ کل خدمات لیزر
                </span>
                <span className="text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                  {formatToman(totalLaserPrice)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-[#768298] tabular-nums">
                {formatNumber(totalPathMeters, 2)} متر × {formatNumber(pricePerMeter)} تومان
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() =>
                onCreateOrderFromCalc({
                  description: `${selectedFile.title} (${selectedMaterial?.name ?? 'متریال انتخابی'})`,
                  totalAmount: totalLaserPrice,
                  laserServiceCost: Math.round(totalLaserPrice * 0.45),
                })
              }
              className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer"
            >
              <ClipboardPlus className="w-4 h-4" />
              <span>ایجاد سفارش از این محاسبه</span>
            </button>

            <button
              type="button"
              onClick={handleOpenConsumeModal}
              disabled={materials.length === 0}
              title={materials.length === 0 ? 'برای ثبت مصرف، ابتدا یک متریال در انبار ثبت کنید.' : undefined}
              className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-[#2d3646] text-slate-800 dark:text-[#dce2ec] hover:bg-slate-50 dark:hover:bg-[#1c2330] transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>ثبت مصرف مواد در انبار</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Material Consumption Modal */}
      <Modal
        open={consumeOpen}
        onClose={() => setConsumeOpen(false)}
        title="ثبت مصرف مواد در انبار"
        description={
          selectedMaterial
            ? `کسر قطعه مصرفی از موجودی ${selectedMaterial.name} (ابعاد ورق: ${selectedMaterial.sheetWidthCm}×${selectedMaterial.sheetHeightCm} سانتی‌متر)`
            : undefined
        }
      >
        <form onSubmit={handleConfirmConsumption} className="space-y-4">
          <div>
            <label htmlFor="dxf-consume-material" className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              متریال
            </label>
            <select
              id="dxf-consume-material"
              value={selectedMaterialId}
              onChange={(e) => setSelectedMaterialId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            >
              {materials.map((mat) => (
                <option key={mat.id} value={mat.id}>
                  {mat.name} ({mat.fullSheets} ورق کامل)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="dxf-consume-width" className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                عرض قطعه مصرفی (cm)
              </label>
              <input
                id="dxf-consume-width"
                type="number"
                min={1}
                required
                value={consumeWidthCm}
                onChange={(e) => setConsumeWidthCm(Number(e.target.value) || 0)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <label htmlFor="dxf-consume-height" className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                طول قطعه مصرفی (cm)
              </label>
              <input
                id="dxf-consume-height"
                type="number"
                min={1}
                required
                value={consumeHeightCm}
                onChange={(e) => setConsumeHeightCm(Number(e.target.value) || 0)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="dxf-consume-waste" className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              درصد تقریبی پرتی برش
            </label>
            <input
              id="dxf-consume-waste"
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

          <div>
            <label htmlFor="dxf-consume-note" className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              توضیح (اختیاری)
            </label>
            <input
              id="dxf-consume-note"
              type="text"
              maxLength={300}
              value={consumeNote}
              onChange={(e) => setConsumeNote(e.target.value)}
              placeholder="مثلاً: سفارش جعبه هدیه"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-[#252c38]">
            <button
              type="button"
              onClick={() => setConsumeOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-[#2d3646] text-slate-700 dark:text-[#cbd3e1] hover:bg-slate-100 dark:hover:bg-[#1e2532] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
            >
              ثبت در انبار
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
