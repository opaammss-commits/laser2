import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const isInfo = toast.tone === 'info';
  const isError = toast.tone === 'error';

  return (
    <div className="fixed bottom-5 start-5 z-[60] max-w-sm" role={isError ? "alert" : "status"} aria-live={isError ? "assertive" : "polite"} aria-atomic="true">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border bg-white dark:bg-[#181d27] text-slate-900 dark:text-[#edf0f5] shadow-xl shadow-black/25 ${isError ? "border-rose-300 dark:border-rose-900/70" : "border-slate-200 dark:border-[#2e3748]"}`}>
        {isError ? (
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
        ) : isInfo ? (
          <Info className="w-4 h-4 text-sky-500 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
        )}
        <span className="min-w-0 break-words text-xs leading-5 font-medium">{toast.text}</span>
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
