import { useId, useState, type ReactNode } from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipProps {
  text: string;
  children?: ReactNode;
}

export function Tooltip({ text, children }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      <button
        type="button"
        className="inline-flex items-center text-slate-400 hover:text-amber-600 dark:text-[#768298] dark:hover:text-amber-400 transition-colors cursor-help focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
        aria-label={text}
        aria-describedby={visible ? tooltipId : undefined}
        onClick={() => setVisible((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setVisible(false);
        }}
      >
        {children ?? <HelpCircle className="w-3.5 h-3.5" />}
      </button>
      {visible && (
        <span
          id={tooltipId}
          role="tooltip"
          className="absolute z-40 bottom-full mb-2 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 w-56 max-w-[calc(100vw-2rem)] break-words px-3 py-2 text-xs leading-5 rounded-lg border border-slate-200 dark:border-[#2e3748] bg-slate-900 dark:bg-[#0d1014] text-slate-100 shadow-lg pointer-events-none"
        >
          {text}
        </span>
      )}
    </span>
  );
}
