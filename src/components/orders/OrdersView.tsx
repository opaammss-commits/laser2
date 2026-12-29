import { useId, useMemo, useState } from 'react';
import {
  ArrowDownUp,
  ClipboardList,
  Globe,
  Pencil,
  Plus,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import type { Customer, Order, OrderStatus } from '../../types/lasercalc';
import {
  ORDER_STATUS_META,
  formatPersianDate,
  formatToman,
  getOrderRemaining,
  getTodayIso,
  toPersianDigits,
} from '../../utils/formatters';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';

interface OrdersViewProps {
  orders: Order[];
  customers: Customer[];
  onSaveOrder: (order: Omit<Order, 'id' | 'orderNumber'> & { id?: string }) => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onRecordPayment: (orderId: string, amount: number, note: string) => void;
  onDeleteOrder: (orderId: string) => void;
  prefillOrder?: {
    description: string;
    totalAmount: number;
    laserServiceCost: number;
  } | null;
  onClearPrefill?: () => void;
}

const STATUS_FILTER_OPTIONS: { value: OrderStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'همه' },
  { value: 'new', label: 'جدید' },
  { value: 'in_progress', label: 'در حال انجام' },
  { value: 'completed', label: 'تکمیل شده' },
  { value: 'delivered', label: 'تحویل شده' },
  { value: 'cancelled', label: 'لغو شده' },
];

export function OrdersView({
  orders,
  customers,
  onSaveOrder,
  onUpdateStatus,
  onRecordPayment,
  onDeleteOrder,
  prefillOrder,
  onClearPrefill,
}: OrdersViewProps) {
  const fieldId = useId();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  // Oldest-first by default as explicitly required
  const [sortOrder, setSortOrder] = useState<'oldest' | 'newest'>('oldest');

  const [formOpen, setFormOpen] = useState(Boolean(prefillOrder));
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [denavandModalOpen, setDenavandModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [paymentTarget, setPaymentTarget] = useState<Order | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentNote, setPaymentNote] = useState<string>('');

  // Order form fields
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '');
  const [description, setDescription] = useState(prefillOrder?.description ?? '');
  const [date, setDate] = useState(getTodayIso());
  const [totalAmount, setTotalAmount] = useState<number>(prefillOrder?.totalAmount ?? 0);
  const [depositAmount, setDepositAmount] = useState<number>(0);
  const [materialCost, setMaterialCost] = useState<number>(0);
  const [laserServiceCost, setLaserServiceCost] = useState<number>(
    prefillOrder?.laserServiceCost ?? 0,
  );
  const [otherCost, setOtherCost] = useState<number>(0);
  const [status, setStatus] = useState<OrderStatus>('new');

  const getCustomerName = (id: string) =>
    customers.find((c) => c.id === id)?.name ?? 'مشتری نامشخص';

  const openNewForm = () => {
    setEditingOrder(null);
    setCustomerId(customers[0]?.id ?? '');
    setDescription('');
    setDate(getTodayIso());
    setTotalAmount(0);
    setDepositAmount(0);
    setMaterialCost(0);
    setLaserServiceCost(0);
    setOtherCost(0);
    setStatus('new');
    setFormOpen(true);
  };

  const openEditForm = (order: Order) => {
    setEditingOrder(order);
    setCustomerId(order.customerId);
    setDescription(order.description);
    setDate(order.date);
    setTotalAmount(order.totalAmount);
    setDepositAmount(order.depositAmount);
    setMaterialCost(order.materialCost);
    setLaserServiceCost(order.laserServiceCost);
    setOtherCost(order.otherCost);
    setStatus(order.status);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingOrder(null);
    if (onClearPrefill) onClearPrefill();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!description.trim()) {
      const descriptionInput = e.currentTarget.elements.namedItem(`${fieldId}-description`) as HTMLTextAreaElement | null;
      descriptionInput?.setCustomValidity('شرح سفارش نمی‌تواند فقط شامل فاصله باشد.');
      descriptionInput?.reportValidity();
      return;
    }
    if (!customerId) return;

    const paidAmount = editingOrder
      ? Math.max(editingOrder.paidAmount, depositAmount)
      : depositAmount;

    onSaveOrder({
      id: editingOrder?.id,
      customerId,
      description: description.trim(),
      date,
      totalAmount: Math.max(0, totalAmount),
      depositAmount: Math.max(0, depositAmount),
      paidAmount: Math.min(Math.max(0, totalAmount), Math.max(0, paidAmount)),
      materialCost: Math.max(0, materialCost),
      laserServiceCost: Math.max(0, laserServiceCost),
      otherCost: Math.max(0, otherCost),
      status,
      source: editingOrder?.source ?? 'manual',
    });
    closeForm();
  };

  const handleOpenPayment = (order: Order) => {
    const remaining = getOrderRemaining(order.totalAmount, order.paidAmount);
    setPaymentTarget(order);
    setPaymentAmount(remaining);
    setPaymentNote(remaining === 0 ? '' : 'پرداخت سفارش');
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentTarget || paymentAmount <= 0) return;
    onRecordPayment(paymentTarget.id, paymentAmount, paymentNote || 'پرداخت مشتری');
    setPaymentTarget(null);
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders
      .filter((order) => {
        if (statusFilter !== 'all' && order.status !== statusFilter) return false;
        if (!q) return true;
        const customerName = getCustomerName(order.customerId).toLowerCase();
        return (
          order.description.toLowerCase().includes(q) ||
          order.orderNumber.toLowerCase().includes(q) ||
          customerName.includes(q)
        );
      })
      .sort((a, b) =>
        sortOrder === 'oldest' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date),
      );
  }, [orders, searchQuery, statusFilter, sortOrder, customers]);

  const remainingPreview = getOrderRemaining(totalAmount, editingOrder ? Math.max(editingOrder.paidAmount, depositAmount) : depositAmount);
  const paymentRemaining = paymentTarget
    ? getOrderRemaining(paymentTarget.totalAmount, paymentTarget.paidAmount)
    : 0;

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت سفارش جدید</span>
          </button>

          <button
            type="button"
            onClick={() => setDenavandModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-[#323c4e] bg-white dark:bg-[#141820] text-slate-800 dark:text-[#e2e7f0] hover:bg-slate-50 dark:hover:bg-[#1c2330] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Globe className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>دریافت سفارش‌های سایت DENAVAND</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial sm:w-64">
            <Search className="w-4 h-4 text-slate-400 dark:text-[#768298] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="جستجو در سفارش‌ها"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو در مشتری یا شرح سفارش..."
              className="w-full h-9 ps-9 pe-3 rounded-lg border border-slate-200 dark:border-[#2a3240] bg-white dark:bg-[#141820] text-xs sm:text-sm text-slate-900 dark:text-[#edf0f5] placeholder:text-slate-400 dark:placeholder:text-[#6e7a90] focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </div>

          <button
            type="button"
            onClick={() => setSortOrder((s) => (s === 'oldest' ? 'newest' : 'oldest'))}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2a3240] bg-white dark:bg-[#141820] text-xs font-medium text-slate-700 dark:text-[#c5cede] hover:bg-slate-50 dark:hover:bg-[#1c2330] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowDownUp className="w-3.5 h-3.5" />
            <span>{sortOrder === 'oldest' ? 'قدیمی‌ترین ابتدا' : 'جدیدترین ابتدا'}</span>
          </button>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div role="group" aria-label="فیلتر وضعیت سفارش‌ها" className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#11151c] border border-slate-200 dark:border-[#222834] overflow-x-auto">
        {STATUS_FILTER_OPTIONS.map((opt) => {
          const active = statusFilter === opt.value;
          const count =
            opt.value === 'all'
              ? orders.length
              : orders.filter((o) => o.status === opt.value).length;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusFilter(opt.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-[#1e2633] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-[#909cb2] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {opt.label} ({toPersianDigits(count)})
            </button>
          );
        })}
      </div>

      {/* Orders Table */}
      <div className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
        {filteredOrders.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="w-5 h-5" />}
            title={orders.length === 0 ? 'هنوز سفارشی ثبت نشده است' : 'سفارشی مطابق فیلتر پیدا نشد'}
            description={
              orders.length === 0
                ? 'برای شروع، اولین سفارش کارگاه را ثبت کنید.'
                : 'فیلتر وضعیت یا عبارت جستجو را تغییر دهید یا یک سفارش جدید ثبت کنید.'
            }
            actionLabel="ثبت سفارش جدید"
            onAction={openNewForm}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start border-collapse min-w-[920px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#10141b] text-xs font-medium text-slate-500 dark:text-[#8b96aa]">
                  <th className="py-3 px-4 text-start">کد و تاریخ</th>
                  <th className="py-3 px-4 text-start">مشتری</th>
                  <th className="py-3 px-4 text-start">شرح سفارش</th>
                  <th className="py-3 px-4 text-start">مبلغ کل</th>
                  <th className="py-3 px-4 text-start">بیعانه / پرداختی</th>
                  <th className="py-3 px-4 text-start">مانده حساب</th>
                  <th className="py-3 px-4 text-start">وضعیت</th>
                  <th className="py-3 px-4 text-end">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#202632]">
                {filteredOrders.map((order) => {
                  const remaining = getOrderRemaining(order.totalAmount, order.paidAmount);
                  const statusMeta = ORDER_STATUS_META[order.status];
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-[#181e28] transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-mono text-xs text-slate-700 dark:text-[#cbd3e1]" dir="ltr">
                          {order.orderNumber}
                        </div>
                        <div className="text-xs text-slate-400 dark:text-[#768298] tabular-nums mt-0.5">
                          {formatPersianDate(order.date)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-[#edf0f5] whitespace-nowrap">
                        {getCustomerName(order.customerId)}
                      </td>
                      <td className="py-3.5 px-4 max-w-[260px]">
                        <div className="text-slate-700 dark:text-[#cbd3e1] truncate" title={order.description}>
                          {order.description}
                        </div>
                        {order.source === 'denavand' && (
                          <div className="text-[11px] text-sky-600 dark:text-sky-400 mt-0.5">
                            منبع: سایت DENAVAND
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums font-medium text-slate-900 dark:text-[#edf0f5] whitespace-nowrap">
                        {formatToman(order.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-slate-600 dark:text-[#a5b0c2] whitespace-nowrap">
                        {formatToman(order.paidAmount)}
                      </td>
                      <td
                        className={`py-3.5 px-4 tabular-nums font-medium whitespace-nowrap ${
                          remaining > 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {remaining > 0 ? formatToman(remaining) : 'تسویه شده'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`تغییر وضعیت سفارش ${order.orderNumber}`}
                          value={order.status}
                          onChange={(e) => onUpdateStatus(order.id, e.target.value as OrderStatus)}
                          className={`h-8 px-2 rounded-md border border-slate-200 dark:border-[#2c3545] bg-transparent text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer ${statusMeta.colorClass}`}
                        >
                          <option value="new" className="text-slate-900 dark:text-slate-100 bg-white dark:bg-[#141820]">
                            جدید
                          </option>
                          <option value="in_progress" className="text-slate-900 dark:text-slate-100 bg-white dark:bg-[#141820]">
                            در حال انجام
                          </option>
                          <option value="completed" className="text-slate-900 dark:text-slate-100 bg-white dark:bg-[#141820]">
                            تکمیل شده
                          </option>
                          <option value="delivered" className="text-slate-900 dark:text-slate-100 bg-white dark:bg-[#141820]">
                            تحویل شده
                          </option>
                          <option value="cancelled" className="text-slate-900 dark:text-slate-100 bg-white dark:bg-[#141820]">
                            لغو شده
                          </option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          {remaining > 0 && order.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() => handleOpenPayment(order)}
                              className="p-1.5 rounded-md text-slate-500 hover:text-emerald-600 hover:bg-emerald-500/10 dark:text-[#8b96aa] dark:hover:text-emerald-400 transition-colors cursor-pointer"
                              title="ثبت پرداخت یا تسویه"
                              aria-label={`ثبت پرداخت یا تسویه سفارش ${order.orderNumber}`}
                            >
                              <Wallet className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditForm(order)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-[#8b96aa] dark:hover:text-white dark:hover:bg-[#232b38] transition-colors cursor-pointer"
                            title="ویرایش سفارش"
                            aria-label={`ویرایش سفارش ${order.orderNumber}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(order)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-500/10 dark:text-[#8b96aa] dark:hover:text-rose-400 transition-colors cursor-pointer"
                            title="حذف سفارش"
                            aria-label={`حذف سفارش ${order.orderNumber}`}
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* Add / Edit Order Modal */}
      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editingOrder ? `ویرایش سفارش ${editingOrder.orderNumber}` : 'ثبت سفارش جدید'}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor={`${fieldId}-customer`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                مشتری
              </label>
              {customers.length === 0 && (
                <p className="mb-2 text-xs text-amber-700 dark:text-amber-300" role="status">
                  هنوز مشتری‌ای ثبت نشده است؛ ابتدا از بخش مشتریان یک مشتری اضافه کنید.
                </p>
              )}
              <select
                id={`${fieldId}-customer`}
                required
                disabled={customers.length === 0}
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${fieldId}-date`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                تاریخ سفارش
              </label>
              <input
                id={`${fieldId}-date`}
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
          </div>

          <div>
            <label htmlFor={`${fieldId}-description`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              شرح سفارش
            </label>
            <textarea
              id={`${fieldId}-description`}
              required
              rows={2}
              value={description}
              onChange={(e) => {
                e.currentTarget.setCustomValidity('');
                setDescription(e.target.value);
              }}
              placeholder="مثلاً: برش ۱۰ عدد جعبه هدیه MDF ۳ میل"
              className="w-full p-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor={`${fieldId}-total`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                مبلغ کل (تومان)
              </label>
              <input
                id={`${fieldId}-total`}
                type="number"
                min={0}
                step={10000}
                required
                value={totalAmount}
                onChange={(e) => setTotalAmount(Number(e.target.value) || 0)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-deposit`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                بیعانه دریافتی (تومان)
              </label>
              <input
                id={`${fieldId}-deposit`}
                type="number"
                min={0}
                max={totalAmount}
                step={10000}
                value={depositAmount}
                onChange={(e) => setDepositAmount(Number(e.target.value) || 0)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-status`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
                وضعیت سفارش
              </label>
              <select
                id={`${fieldId}-status`}
                value={status}
                onChange={(e) => setStatus(e.target.value as OrderStatus)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
              >
                <option value="new">جدید</option>
                <option value="in_progress">در حال انجام</option>
                <option value="completed">تکمیل شده</option>
                <option value="delivered">تحویل شده</option>
                <option value="cancelled">لغو شده</option>
              </select>
            </div>
          </div>

          <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0f131a] border border-slate-200 dark:border-[#222834] flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-[#8b96aa]">مانده حساب مشتری:</span>
            <span className="font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {formatToman(remainingPreview)}
            </span>
          </div>

          {/* Optional direct costs for order profitability */}
          <div className="pt-2 border-t border-slate-200 dark:border-[#252c38]">
            <div className="text-xs font-medium text-slate-500 dark:text-[#8b96aa] mb-2.5">
              برآورد هزینه‌های سفارش (برای محاسبه سود واقعی در بخش مالی)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor={`${fieldId}-material`} className="block text-[11px] text-slate-500 dark:text-[#8b96aa] mb-1">
                  هزینه مواد (تومان)
                </label>
                <input
                  id={`${fieldId}-material`}
                  type="number"
                  min={0}
                  step={10000}
                  value={materialCost}
                  onChange={(e) => setMaterialCost(Number(e.target.value) || 0)}
                  dir="ltr"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-xs font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
                />
              </div>
              <div>
                <label htmlFor={`${fieldId}-laser`} className="block text-[11px] text-slate-500 dark:text-[#8b96aa] mb-1">
                  هزینه خدمات لیزر
                </label>
                <input
                  id={`${fieldId}-laser`}
                  type="number"
                  min={0}
                  step={10000}
                  value={laserServiceCost}
                  onChange={(e) => setLaserServiceCost(Number(e.target.value) || 0)}
                  dir="ltr"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-xs font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
                />
              </div>
              <div>
                <label htmlFor={`${fieldId}-other`} className="block text-[11px] text-slate-500 dark:text-[#8b96aa] mb-1">
                  سایر هزینه‌ها
                </label>
                <input
                  id={`${fieldId}-other`}
                  type="number"
                  min={0}
                  step={10000}
                  value={otherCost}
                  onChange={(e) => setOtherCost(Number(e.target.value) || 0)}
                  dir="ltr"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-xs font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-[#252c38]">
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-[#2d3646] text-slate-700 dark:text-[#cbd3e1] hover:bg-slate-100 dark:hover:bg-[#1e2532] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={customers.length === 0}
              className="px-5 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white cursor-pointer"
            >
              {editingOrder ? 'ذخیره تغییرات' : 'ثبت سفارش'}
            </button>
          </div>
        </form>
      </Modal>

      {/* DENAVAND Integration Placeholder Modal */}
      <Modal
        open={denavandModalOpen}
        onClose={() => setDenavandModalOpen(false)}
        title="دریافت سفارش‌های سایت DENAVAND"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <p className="text-sm leading-6 text-slate-600 dark:text-[#b4bece]">
              این دکمه برای اتصال مستقیم به فروشگاه اینترنتی <strong dir="ltr">DENAVAND</strong> در نسخه بعدی آماده شده است. در حال حاضر فقط پیش‌نمایش رابط کاربری فعال است و ارتباطی با سرور سایت برقرار نمی‌شود.
            </p>
          </div>
          <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-[#252c38]">
            <button
              type="button"
              onClick={() => setDenavandModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 dark:bg-[#242c3b] text-white hover:bg-slate-800 dark:hover:bg-[#2e384b] cursor-pointer"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      </Modal>

      {/* Record Payment Modal */}
      <Modal
        open={Boolean(paymentTarget)}
        onClose={() => setPaymentTarget(null)}
        title="ثبت پرداخت سفارش"
        description={
          paymentTarget
            ? `${paymentTarget.orderNumber} — مانده فعلی: ${formatToman(getOrderRemaining(paymentTarget.totalAmount, paymentTarget.paidAmount))}`
            : undefined
        }
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleConfirmPayment} className="space-y-4">
          <div>
            <label htmlFor={`${fieldId}-payment-amount`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              مبلغ دریافتی (تومان)
            </label>
            <input
              id={`${fieldId}-payment-amount`}
              type="number"
              min={1000}
              max={paymentRemaining}
              required
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(Number(e.target.value) || 0)}
              dir="ltr"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
            />
          </div>
          <div>
            <label htmlFor={`${fieldId}-payment-note`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              توضیح پرداخت
            </label>
            <input
              id={`${fieldId}-payment-note`}
              type="text"
              value={paymentNote}
              onChange={(e) => setPaymentNote(e.target.value)}
              placeholder="مثلاً: تسویه نهایی کارت‌به‌کارت"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            />
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-[#252c38]">
            <button
              type="button"
              onClick={() => setPaymentTarget(null)}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-[#2d3646] text-slate-700 dark:text-[#cbd3e1] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              ثبت پرداخت
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteOrder(deleteTarget.id);
        }}
        title="حذف سفارش"
        message={
          deleteTarget
            ? `آیا از حذف سفارش «${deleteTarget.description}» اطمینان دارید؟ این عملیات قابل بازگشت نیست.`
            : ''
        }
      />
    </div>
  );
}
