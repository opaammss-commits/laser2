import { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Move, ZoomIn, ZoomOut } from 'lucide-react';
import type { DxfLayerType, DxfSampleFile } from '../../types/lasercalc';
import { formatNumber } from '../../utils/formatters';

interface DxfCanvasProps {
  file: DxfSampleFile;
  visibleLayers: Record<DxfLayerType, boolean>;
  onToggleLayer: (layer: DxfLayerType) => void;
}

const LAYER_STYLES: Record<
  DxfLayerType,
  { label: string; stroke: string; dash?: string; strokeWidth: number }
> = {
  cut: {
    label: 'برش',
    stroke: '#f87171',
    strokeWidth: 1.65,
  },
  engrave: {
    label: 'حکاکی',
    stroke: '#38bdf8',
    strokeWidth: 1.25,
  },
  score: {
    label: 'خط‌اندازی',
    stroke: '#fbbf24',
    dash: '5 3',
    strokeWidth: 1.35,
  },
};

export function DxfCanvas({ file, visibleLayers, onToggleLayer }: DxfCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; originX: number; originY: number } | null>(
    null,
  );
  const activePointerIdRef = useRef<number | null>(null);

  const fitToScreen = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    fitToScreen();
  }, [file.id, fitToScreen]);

  const handleZoomIn = () => setZoom((z) => Math.min(6, Number((z * 1.25).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.35, Number((z / 1.25).toFixed(2))));

  const handleCanvasKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 60 : 24;
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        setPan((p) => ({ ...p, x: p.x - step }));
        break;
      case 'ArrowRight':
        e.preventDefault();
        setPan((p) => ({ ...p, x: p.x + step }));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setPan((p) => ({ ...p, y: p.y - step }));
        break;
      case 'ArrowDown':
        e.preventDefault();
        setPan((p) => ({ ...p, y: p.y + step }));
        break;
      case '+':
      case '=':
        e.preventDefault();
        handleZoomIn();
        break;
      case '-':
        e.preventDefault();
        handleZoomOut();
        break;
      case 'Home':
        e.preventDefault();
        fitToScreen();
        break;
      default:
        break;
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.deltaY === 0) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setZoom((z) => Math.min(6, Math.max(0.35, Number((z * factor).toFixed(2)))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !e.isPrimary || activePointerIdRef.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerIdRef.current = e.pointerId;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: dragStartRef.current.originX + dx,
      y: dragStartRef.current.originY + dy,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== null && activePointerIdRef.current !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    activePointerIdRef.current = null;
    setIsDragging(false);
    dragStartRef.current = null;
  };

  // Pointer capture can be lost when the window loses focus or the host
  // interrupts an interaction. Always leave the canvas in a usable state.
  const handleLostPointerCapture = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== null && activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const pad = 28;
  const viewBox = `${-pad} ${-pad} ${file.widthMm + pad * 2} ${file.heightMm + pad * 2}`;

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 dark:border-[#252c38] bg-[#0a0d12] overflow-hidden min-h-[460px] lg:min-h-[560px]">
      {/* Read-only Viewer Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-[#1f2633] bg-[#0f131a]">
        {/* Layer visibility toggles (view-only) */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['cut', 'engrave', 'score'] as DxfLayerType[]).map((layer) => {
            const style = LAYER_STYLES[layer];
            const active = visibleLayers[layer];
            return (
              <button
                key={layer}
                type="button"
                onClick={() => onToggleLayer(layer)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-[#1a212e] border-[#313b4e] text-slate-100'
                    : 'bg-transparent border-transparent text-slate-500 hover:text-slate-300'
                }`}
                title={`نمایش یا پنهان‌کردن لایه ${style.label}`}
              >
                <span
                  className="w-3 h-0.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: active ? style.stroke : '#475569',
                  }}
                />
                <span>{style.label}</span>
              </button>
            );
          })}
        </div>

        {/* Zoom / Pan / Fit Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 0.35}
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1e2633] hover:text-white transition-colors cursor-pointer"
            aria-label="کوچک‌نمایی"
            title="کوچک‌نمایی"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span
            aria-live="polite"
            aria-label="درصد بزرگ‌نمایی"
            className="px-2 text-xs font-mono tabular-nums text-slate-300 min-w-[50px] text-center"
            dir="ltr"
          >
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= 6}
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1e2633] hover:text-white transition-colors cursor-pointer"
            aria-label="بزرگ‌نمایی"
            title="بزرگ‌نمایی"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-[#252c38] mx-1" />
          <button
            type="button"
            onClick={fitToScreen}
            aria-label="بازنشانی نما به حالت اولیه"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-300 hover:bg-[#1e2633] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="بازنشانی بزرگ‌نمایی و جابه‌جایی به حالت اولیه"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>بازنشانی نما</span>
          </button>
        </div>
      </div>

      {/* Central Read-Only CAD Canvas */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handleLostPointerCapture}
        onKeyDown={handleCanvasKeyDown}
        tabIndex={0}
        role="region"
        aria-label="پیش‌نمایش DXF؛ با کلیدهای جهت‌نما جابه‌جا کنید، با مثبت و منفی بزرگ‌نمایی کنید و با Home نما را بازنشانی کنید. با ماوس نیز می‌توانید بکشید و با چرخ ماوس بزرگ‌نمایی کنید."
        className={`relative flex-1 overflow-hidden select-none touch-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          backgroundColor: '#0a0d12',
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      >
        <div
          className="w-full h-full flex items-center justify-center p-6"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <svg
            viewBox={viewBox}
            className="w-full h-full max-h-[430px] overflow-visible"
            role="img"
            aria-label={`پیش‌نمایش فقط‌خواندنی فایل ${file.fileName}`}
          >
            {/* Bounding Box Guide */}
            <rect
              x={0}
              y={0}
              width={file.widthMm}
              height={file.heightMm}
              fill="rgba(15, 23, 42, 0.38)"
              stroke="#334155"
              strokeWidth={0.75}
              strokeDasharray="4 4"
            />

            {/* Width Dimension Line (Top) */}
            <g stroke="#64748b" strokeWidth={0.6}>
              <line x1={0} y1={-12} x2={file.widthMm} y2={-12} />
              <line x1={0} y1={-16} x2={0} y2={-8} />
              <line x1={file.widthMm} y1={-16} x2={file.widthMm} y2={-8} />
            </g>
            <text
              x={file.widthMm / 2}
              y={-16}
              fill="#94a3b8"
              fontSize={9}
              fontFamily="IBM Plex Mono, monospace"
              textAnchor="middle"
            >
              {file.widthMm} mm
            </text>

            {/* Height Dimension Line (Left) */}
            <g stroke="#64748b" strokeWidth={0.6}>
              <line x1={-12} y1={0} x2={-12} y2={file.heightMm} />
              <line x1={-16} y1={0} x2={-8} y2={0} />
              <line x1={-16} y1={file.heightMm} x2={-8} y2={file.heightMm} />
            </g>
            <text
              x={-16}
              y={file.heightMm / 2}
              fill="#94a3b8"
              fontSize={9}
              fontFamily="IBM Plex Mono, monospace"
              textAnchor="middle"
              transform={`rotate(-90 -16 ${file.heightMm / 2})`}
            >
              {file.heightMm} mm
            </text>

            {/* Origin Marker */}
            <circle cx={0} cy={0} r={2.2} fill="#d97706" />

            {/* Vector Paths */}
            {file.paths.map((item) => {
              if (!visibleLayers[item.layer]) return null;
              const style = LAYER_STYLES[item.layer];
              return (
                <path
                  key={item.id}
                  d={item.d}
                  fill="none"
                  stroke={style.stroke}
                  strokeWidth={style.strokeWidth}
                  strokeDasharray={style.dash}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>
        </div>

        {/* Subtle Read-Only Hint */}
        <div className="pointer-events-none absolute bottom-3 end-3 flex items-center gap-1.5 text-[11px] text-slate-400/80 bg-[#0d1118]/80 px-2.5 py-1 rounded-md border border-[#1f2633]">
          <Move className="w-3 h-3" />
          <span>حالت مشاهده فقط‌خواندنی · جابه‌جایی با کشیدن ماوس</span>
        </div>
      </div>

      {/* Dimension & Path Summary Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-2.5 border-t border-[#1f2633] bg-[#0f131a] text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            ابعاد کل:{' '}
            <strong className="font-mono tabular-nums text-slate-100" dir="ltr">
              {file.widthMm} × {file.heightMm} mm
            </strong>
          </span>
          <span className="text-slate-600">·</span>
          <span>
            فایل:{' '}
            <span className="font-mono text-slate-200" dir="ltr">
              {file.fileName}
            </span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
          <span className="text-rose-400">
            برش {formatNumber(file.cutLengthMm / 1000, 2)} م
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-sky-400">
            حکاکی {formatNumber(file.engraveLengthMm / 1000, 2)} م
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-amber-400">
            خط‌اندازی {formatNumber(file.scoreLengthMm / 1000, 2)} م
          </span>
        </div>
      </div>
    </div>
  );
}
