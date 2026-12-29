import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-[#1b212c] text-slate-500 dark:text-[#8b96aa] mb-4">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
        {title}
      </h3>
      <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-[#8b96aa] max-w-sm">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-4 py-2 text-xs font-medium rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
