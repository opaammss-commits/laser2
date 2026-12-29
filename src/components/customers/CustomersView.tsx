import { useId, useMemo, useState } from 'react';
import { History, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import type { Customer, Order } from '../../types/lasercalc';
import {
  ORDER_STATUS_META,
  formatPersianDate,
  formatToman,
  getOrderRemaining,
  toPersianDigits,
} from '../../utils/formatters';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Drawer } from '../ui/Drawer';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';

interface CustomersViewProps {
  customers: Customer[];
  orders: Order[];
  onSaveCustomer: (customer: Omit<Customer, 'id' | 'createdAt'> & { id?: string }) => void;
  onDeleteCustomer: (customerId: string) => void;
}

export function CustomersView({
  customers,
  orders,
  onSaveCustomer,
  onDeleteCustomer,
}: CustomersViewProps) {
  const fieldId = useId();
  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const openNew = () => {
    setEditing(null);
    setName('');
    setPhone('');
    setNotes('');
    setFormOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setName(customer.name);
    setPhone(customer.phone);
    setNotes(customer.notes ?? '');
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onSaveCustomer({
      id: editing?.id,
      name: name.trim(),
      phone: phone.trim(),
      notes: notes.trim() || undefined,
    });
    setFormOpen(false);
  };

  const customerSummaries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers
      .filter((c) => {
        if (!q) return true;
        return c.name.toLowerCase().includes(q) || c.phone.includes(q);
      })
      .map((customer) => {
        const customerOrders = orders.filter(
          (o) => o.customerId === customer.id && o.status !== 'cancelled',
        );
        const totalPurchases = customerOrders.reduce((sum, o) => sum + o.totalAmount, 0);
        const outstandingBalance = customerOrders.reduce(
          (sum, o) => sum + getOrderRemaining(o.totalAmount, o.paidAmount),
          0,
        );
        return {
          customer,
          ordersCount: customerOrders.length,
          totalPurchases,
          outstandingBalance,
        };
      });
  }, [customers, orders, searchQuery]);

  const drawerOrders = useMemo(() => {
    if (!selectedCustomer) return [];
    return orders
      .filter((o) => o.customerId === selectedCustomer.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [selectedCustomer, orders]);

  const drawerTotals = useMemo(() => {
    const valid = drawerOrders.filter((o) => o.status !== 'cancelled');
    return {
      total: valid.reduce((sum, o) => sum + o.totalAmount, 0),
      balance: valid.reduce((sum, o) => sum + getOrderRemaining(o.totalAmount, o.paidAmount), 0),
    };
  }, [drawerOrders]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن مشتری</span>
        </button>

        <div className="relative sm:w-72">
          <Search className="w-4 h-4 text-slate-400 dark:text-[#768298] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            aria-label="جستجو در مشتریان بر اساس نام یا شماره تماس"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو بر اساس نام یا شماره تماس..."
            className="w-full h-9 ps-9 pe-3 rounded-lg border border-slate-200 dark:border-[#2a3240] bg-white dark:bg-[#141820] text-sm text-slate-900 dark:text-[#edf0f5] placeholder:text-slate-400 dark:placeholder:text-[#6e7a90] focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
        {customerSummaries.length === 0 ? (
          <EmptyState
            icon={<Users className="w-5 h-5" />}
            title={customers.length === 0 ? 'هنوز مشتری‌ای ثبت نشده است' : 'مشتری پیدا نشد'}
            description={customers.length === 0 ? 'برای شروع، اولین مشتری را به فهرست اضافه کنید.' : 'عبارت جستجو را تغییر دهید یا مشتری جدیدی به فهرست اضافه کنید.'}
            actionLabel="افزودن مشتری"
            onAction={openNew}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#10141b] text-xs font-medium text-slate-500 dark:text-[#8b96aa]">
                  <th className="py-3 px-4 text-start">نام مشتری</th>
                  <th className="py-3 px-4 text-start">شماره تماس</th>
                  <th className="py-3 px-4 text-start">تعداد سفارش</th>
                  <th className="py-3 px-4 text-start">مجموع خرید</th>
                  <th className="py-3 px-4 text-start">مانده بدهی</th>
                  <th className="py-3 px-4 text-end">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#202632]">
                {customerSummaries.map(
                  ({ customer, ordersCount, totalPurchases, outstandingBalance }) => (
                    <tr
                      key={customer.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-[#181e28] transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(customer)}
                          className="inline-block max-w-[220px] whitespace-normal break-words text-start font-medium text-slate-900 dark:text-[#edf0f5] hover:text-amber-700 dark:hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
                        >
                          {customer.name}
                        </button>
                        {customer.notes && (
                          <div className="text-xs text-slate-400 dark:text-[#768298] truncate max-w-[260px]">
                            {customer.notes}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-700 dark:text-[#cbd3e1] whitespace-nowrap" dir="ltr">
                        {customer.phone}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-slate-700 dark:text-[#cbd3e1]">
                        {toPersianDigits(ordersCount)}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums font-medium text-slate-900 dark:text-[#edf0f5] whitespace-nowrap">
                        {formatToman(totalPurchases)}
                      </td>
                      <td
                        className={`py-3.5 px-4 tabular-nums font-medium whitespace-nowrap ${
                          outstandingBalance > 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {outstandingBalance > 0 ? formatToman(outstandingBalance) : 'تسویه'}
                      </td>
                      <td
                        className="py-3.5 px-4 whitespace-nowrap"
                      >
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedCustomer(customer)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-sky-600 hover:bg-sky-500/10 dark:text-[#8b96aa] dark:hover:text-sky-400 cursor-pointer"
                            title="مشاهده تاریخچه سفارش‌ها"
                            aria-label={`مشاهده تاریخچه سفارش‌های ${customer.name}`}
                          >
                            <History className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(customer)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-[#8b96aa] dark:hover:text-white dark:hover:bg-[#232b38] cursor-pointer"
                            title="ویرایش مشتری"
                            aria-label={`ویرایش مشتری ${customer.name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(customer)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-500/10 dark:text-[#8b96aa] dark:hover:text-rose-400 cursor-pointer"
                            title="حذف مشتری"
                            aria-label={`حذف مشتری ${customer.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Customer Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'ویرایش اطلاعات مشتری' : 'افزودن مشتری جدید'}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor={`${fieldId}-name`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              نام و نام خانوادگی / مجموعه
            </label>
            <input
              id={`${fieldId}-name`}
              type="text"
              autoComplete="name"
              required
              pattern=".*\\S.*"
              title="نام مشتری نمی‌تواند فقط شامل فاصله باشد."
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثلاً: مهدی رضایی"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            />
          </div>
          <div>
            <label htmlFor={`${fieldId}-phone`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              شماره تماس
            </label>
            <input
              id={`${fieldId}-phone`}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              pattern=".*\\S.*"
              title="شماره تماس نمی‌تواند فقط شامل فاصله باشد."
              maxLength={20}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09120000000"
              dir="ltr"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono text-slate-900 dark:text-[#edf0f5]"
            />
          </div>
          <div>
            <label htmlFor={`${fieldId}-notes`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">
              یادداشت (اختیاری)
            </label>
            <textarea
              id={`${fieldId}-notes`}
              rows={2}
              maxLength={1000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثلاً: سفارش تیراژ ماهانه"
              className="w-full p-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            />
          </div>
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
              ذخیره
            </button>
          </div>
        </form>
      </Modal>

      {/* Customer Order History Drawer */}
      <Drawer
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.name ?? ''}
        subtitle={selectedCustomer ? `شماره تماس: ${selectedCustomer.phone}` : undefined}
      >
        {selectedCustomer && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#0f131a]">
                <div className="text-xs text-slate-500 dark:text-[#8b96aa]">مجموع خریدها</div>
                <div className="mt-1.5 text-base font-bold tabular-nums text-slate-900 dark:text-[#edf0f5]">
                  {formatToman(drawerTotals.total)}
                </div>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#0f131a]">
                <div className="text-xs text-slate-500 dark:text-[#8b96aa]">مانده حساب</div>
                <div
                  className={`mt-1.5 text-base font-bold tabular-nums ${
                    drawerTotals.balance > 0
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {drawerTotals.balance > 0 ? formatToman(drawerTotals.balance) : 'تسویه شده'}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5] mb-3">
                تاریخچه سفارش‌ها ({toPersianDigits(drawerOrders.length)})
              </h3>
              {drawerOrders.length === 0 ? (
                <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-[#2a3240] text-xs text-slate-500 dark:text-[#8b96aa]">
                  هنوز سفارشی برای این مشتری ثبت نشده است.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-[#202632] rounded-xl border border-slate-200 dark:border-[#252c38]">
                  {drawerOrders.map((order) => {
                    const rem = getOrderRemaining(order.totalAmount, order.paidAmount);
                    const meta = ORDER_STATUS_META[order.status];
                    return (
                      <div key={order.id} className="p-4 space-y-1.5">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-sm font-medium text-slate-900 dark:text-[#edf0f5]">
                            {order.description}
                          </span>
                          <span className="text-xs font-semibold tabular-nums text-slate-900 dark:text-[#edf0f5] shrink-0">
                            {formatToman(order.totalAmount)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#8b96aa]">
                          <div className="flex items-center gap-2">
                            <span className="font-mono" dir="ltr">
                              {order.orderNumber}
                            </span>
                            <span>·</span>
                            <span className="tabular-nums">{formatPersianDate(order.date)}</span>
                            <span>·</span>
                            <span className={meta.colorClass}>{meta.label}</span>
                          </div>
                          {rem > 0 && (
                            <span className="tabular-nums text-amber-600 dark:text-amber-400">
                              مانده: {formatToman(rem)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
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
          if (deleteTarget) onDeleteCustomer(deleteTarget.id);
        }}
        title="حذف مشتری"
        message={
          deleteTarget
            ? `آیا از حذف «${deleteTarget.name}» از فهرست مشتریان اطمینان دارید؟`
            : ''
        }
      />
    </div>
  );
}
