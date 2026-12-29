import type { ExpenseCategory, OrderStatus, PaymentMethodType } from '../types/lasercalc';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function formatNumber(value: number, fractionDigits = 0): string {
  if (!Number.isFinite(value)) return '۰';
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
  return toPersianDigits(formatted);
}

export function formatToman(value: number): string {
  return `${formatNumber(Math.round(value))} تومان`;
}

export function formatShortToman(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  if (abs >= 1_000_000) {
    return `${sign}${formatNumber(abs / 1_000_000, abs % 1_000_000 === 0 ? 0 : 1)} م.ت`;
  }
  if (abs >= 1_000) {
    return `${sign}${formatNumber(Math.round(abs / 1_000))} ه.ت`;
  }
  return `${sign}${formatNumber(Math.round(abs))} ت`;
}

export function formatDurationFromSeconds(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '۰ ثانیه';
  const rounded = Math.round(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;

  if (hours > 0) {
    return minutes > 0
      ? `${toPersianDigits(hours)} ساعت و ${toPersianDigits(minutes)} دقیقه`
      : `${toPersianDigits(hours)} ساعت`;
  }
  if (minutes > 0) {
    return seconds > 0
      ? `${toPersianDigits(minutes)} دقیقه و ${toPersianDigits(seconds)} ثانیه`
      : `${toPersianDigits(minutes)} دقیقه`;
  }
  return `${toPersianDigits(seconds)} ثانیه`;
}

export function formatPersianDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return toPersianDigits(isoDate);
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return toPersianDigits(isoDate);
  }
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getOrderRemaining(totalAmount: number, paidAmount: number): number {
  return Math.max(0, totalAmount - paidAmount);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string; dotColor: string }
> = {
  new: {
    label: 'جدید',
    colorClass: 'text-sky-700 dark:text-sky-300',
    dotColor: 'bg-sky-500',
  },
  in_progress: {
    label: 'در حال انجام',
    colorClass: 'text-amber-700 dark:text-amber-300',
    dotColor: 'bg-amber-500',
  },
  completed: {
    label: 'تکمیل شده',
    colorClass: 'text-emerald-700 dark:text-emerald-300',
    dotColor: 'bg-emerald-500',
  },
  delivered: {
    label: 'تحویل شده',
    colorClass: 'text-slate-600 dark:text-slate-300',
    dotColor: 'bg-slate-400',
  },
  cancelled: {
    label: 'لغو شده',
    colorClass: 'text-rose-700 dark:text-rose-300',
    dotColor: 'bg-rose-500',
  },
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  materials: 'مواد اولیه',
  maintenance: 'تعمیر و نگهداری دستگاه',
  electricity: 'برق',
  workshop: 'هزینه‌های کارگاه',
  tools: 'ابزار و لوازم مصرفی',
  other: 'سایر هزینه‌ها',
};

export const PAYMENT_TYPE_LABELS: Record<PaymentMethodType, string> = {
  deposit: 'بیعانه مشتری',
  partial: 'پرداخت مرحله‌ای',
  settlement: 'تسویه نهایی',
  other_income: 'درآمد متفرقه',
};

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}
