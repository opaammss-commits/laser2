import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const isInfo = toast.tone === 'info';

  return (
    <div className="fixed bottom-5 start-5 z-[60] max-w-sm" role="status" aria-live="polite" aria-atomic="true">
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-[#2e3748] bg-white dark:bg-[#181d27] text-slate-900 dark:text-[#edf0f5] shadow-xl shadow-black/25">
        {isInfo ? (
          <Info className="w-4 h-4 text-sky-500 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
        )}
        <span className="text-xs leading-5 font-medium">{toast.text}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer shrink-0"
          aria-label="بستن پیام"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
