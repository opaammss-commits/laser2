import { useId, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { MONTHLY_REPORT_DATA, YEARLY_REPORT_DATA } from '../../data/mockData';
import type {
  Customer,
  ExpenseCategory,
  Order,
  PaymentMethodType,
  Transaction,
} from '../../types/lasercalc';
import {
  EXPENSE_CATEGORY_LABELS,
  PAYMENT_TYPE_LABELS,
  formatPersianDate,
  formatShortToman,
  formatToman,
  getOrderRemaining,
  getTodayIso,
} from '../../utils/formatters';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';

interface FinanceViewProps {
  transactions: Transaction[];
  orders: Order[];
  customers: Customer[];
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onDeleteTransaction: (txId: string) => void;
}

type FinanceTab = 'overview' | 'transactions' | 'profitability';

export function FinanceView({
  transactions,
  orders,
  customers,
  onAddTransaction,
  onDeleteTransaction,
}: FinanceViewProps) {
  const fieldId = useId();
  const [activeTab, setActiveTab] = useState<FinanceTab>('overview');
  const [reportPeriod, setReportPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  const [txFilterType, setTxFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [txCategoryFilter, setTxCategoryFilter] = useState<string>('all');
  const [txSearch, setTxSearch] = useState('');

  const [modalType, setModalType] = useState<'income' | 'expense' | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);

  // Transaction form state
  const [amount, setAmount] = useState<number>(0);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayIso());
  const [description, setDescription] = useState('');
  const [expenseCategory, setExpenseCategory] = useState<ExpenseCategory>('materials');
  const [paymentType, setPaymentType] = useState<PaymentMethodType>('deposit');
  const [customerId, setCustomerId] = useState<string>('');
  const [orderId, setOrderId] = useState<string>('');

  const totalRevenue = useMemo(
    () => transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    [transactions],
  );

  const totalExpenses = useMemo(
    () => transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [transactions],
  );

  const netProfit = totalRevenue - totalExpenses;

  const customerReceivables = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((s, o) => s + getOrderRemaining(o.totalAmount, o.paidAmount), 0),
    [orders],
  );

  const expenseBreakdown = useMemo(() => {
    const categories = Object.keys(EXPENSE_CATEGORY_LABELS) as ExpenseCategory[];
    return categories
      .map((cat) => ({
        category: cat,
        label: EXPENSE_CATEGORY_LABELS[cat],
        total: transactions
          .filter((t) => t.type === 'expense' && t.expenseCategory === cat)
          .reduce((s, t) => s + t.amount, 0),
      }))
      .sort((a, b) => b.total - a.total);
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return [...transactions]
      .filter((t) => {
        if (txFilterType !== 'all' && t.type !== txFilterType) return false;
        if (
          txFilterType === 'expense' &&
          txCategoryFilter !== 'all' &&
          t.expenseCategory !== txCategoryFilter
        ) {
          return false;
        }
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          (t.description ?? '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, txFilterType, txCategoryFilter, txSearch]);

  const chartData =
    reportPeriod === 'monthly' ? MONTHLY_REPORT_DATA : YEARLY_REPORT_DATA;
  const maxChartVal = Math.max(
    1,
    ...chartData.flatMap((d) => [d.revenue, d.expenses]),
  );

  const getCustomerName = (id?: string) =>
    id ? customers.find((c) => c.id === id)?.name ?? '—' : '—';

  const openModal = (type: 'income' | 'expense') => {
    setModalType(type);
    setAmount(0);
    setTitle('');
    setDate(getTodayIso());
    setDescription('');
    setExpenseCategory('materials');
    setPaymentType('deposit');
    setCustomerId(customers[0]?.id ?? '');
    setOrderId('');
  };

  const handleSubmitTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalType || !title.trim() || amount <= 0) return;

    onAddTransaction({
      type: modalType,
      amount: Math.round(amount),
      title: title.trim(),
      date,
      description: description.trim() || undefined,
      expenseCategory: modalType === 'expense' ? expenseCategory : undefined,
      paymentType: modalType === 'income' ? paymentType : undefined,
      customerId: modalType === 'income' && customerId ? customerId : undefined,
      orderId: modalType === 'income' && orderId ? orderId : undefined,
    });
    setModalType(null);
  };

  const profitabilityRows = useMemo(() => {
    return orders
      .filter((o) => o.status !== 'cancelled')
      .map((order) => {
        const profit =
          order.totalAmount -
          order.materialCost -
          order.laserServiceCost -
          order.otherCost;
        const marginPct =
          order.totalAmount > 0 ? Math.round((profit / order.totalAmount) * 100) : 0;
        return {
          order,
          profit,
          marginPct,
        };
      });
  }, [orders]);

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#8b96aa]">
            <span>کل درآمد</span>
            <ArrowDownLeft className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2 max-w-full break-words text-xl font-bold tabular-nums text-slate-900 dark:text-[#edf0f5]">
            {formatToman(totalRevenue)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">مجموع دریافتی‌های ثبت‌شده</div>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#8b96aa]">
            <span>کل هزینه‌ها</span>
            <ArrowUpRight className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2 max-w-full break-words text-xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
            {formatToman(totalExpenses)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">مواد، برق، نگهداری و کارگاه</div>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
          <div className="text-xs text-slate-500 dark:text-[#8b96aa]">سود خالص</div>
          <div
            className={`mt-2 max-w-full break-words text-xl font-bold tabular-nums ${
              netProfit >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatToman(netProfit)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">تفاوت درآمد و هزینه واقعی</div>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
          <div className="text-xs text-slate-500 dark:text-[#8b96aa]">مطالبات مشتریان</div>
          <div className="mt-2 max-w-full break-words text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {formatToman(customerReceivables)}
          </div>
          <div className="mt-1 text-xs text-slate-400 dark:text-[#6e7a90]">مانده تسویه‌نشده سفارش‌ها</div>
        </div>
      </div>

      {/* Sub-navigation & Quick Entry Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div role="group" aria-label="بخش‌های امور مالی" className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#11151c] border border-slate-200 dark:border-[#222834] overflow-x-auto">
          {[
            { id: 'overview' as FinanceTab, label: 'گزارش‌های ماهانه و سالانه' },
            { id: 'transactions' as FinanceTab, label: 'تراکنش‌های درآمد و هزینه' },
            { id: 'profitability' as FinanceTab, label: 'سودآوری سفارش‌ها' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={activeTab === tab.id}
              className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-[#1e2633] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-[#909cb2] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openModal('income')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت درآمد / پرداخت</span>
          </button>
          <button
            type="button"
            onClick={() => openModal('expense')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-300 dark:border-[#323c4e] bg-white dark:bg-[#141820] text-slate-800 dark:text-[#e2e7f0] hover:bg-slate-50 dark:hover:bg-[#1c2330] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت هزینه</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Overview & Charts */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <section className="xl:col-span-8 p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
                  مقایسه درآمد و هزینه کارگاه
                </h3>
                <div className="mt-1 flex items-center gap-4 text-xs text-slate-500 dark:text-[#8b96aa]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" />
                    درآمد
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/80" />
                    هزینه
                  </span>
                </div>
              </div>

              <div role="group" aria-label="بازه گزارش مالی" className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0f131a] border border-slate-200 dark:border-[#222834]">
                <button
                  type="button"
                  onClick={() => setReportPeriod('monthly')}
                  aria-pressed={reportPeriod === 'monthly'}
                  className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    reportPeriod === 'monthly'
                      ? 'bg-white dark:bg-[#1e2633] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-[#8b96aa]'
                  }`}
                >
                  ماهانه
                </button>
                <button
                  type="button"
                  onClick={() => setReportPeriod('yearly')}
                  aria-pressed={reportPeriod === 'yearly'}
                  className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    reportPeriod === 'yearly'
                      ? 'bg-white dark:bg-[#1e2633] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-[#8b96aa]'
                  }`}
                >
                  سالانه
                </button>
              </div>
            </div>

            {/* Clean Custom SVG Bar Chart */}
            <div className="w-full overflow-x-auto">
              <div className="min-w-[420px]">
                <div className="h-60 flex items-end justify-around gap-4 px-2 pb-2 border-b border-slate-200 dark:border-[#252c38]">
                  {chartData.map((point, idx) => {
                    const revHeight = Math.round((point.revenue / maxChartVal) * 100);
                    const expHeight = Math.round((point.expenses / maxChartVal) * 100);
                    const isHovered = hoveredBarIndex === idx;
                    return (
                      <div
                        key={point.label}
                        className="relative flex-1 flex flex-col items-center justify-end h-full group"
                        role="group"
                        tabIndex={0}
                        aria-label={`${point.label}: درآمد ${formatToman(point.revenue)}، هزینه ${formatToman(point.expenses)}، سود ${formatToman(point.revenue - point.expenses)}`}
                        onFocus={() => setHoveredBarIndex(idx)}
                        onBlur={() => setHoveredBarIndex(null)}
                        onMouseEnter={() => setHoveredBarIndex(idx)}
                        onMouseLeave={() => setHoveredBarIndex(null)}
                      >
                        {isHovered && (
                          <div className="absolute -top-2 z-20 px-3 py-2 rounded-lg border border-slate-200 dark:border-[#30394a] bg-slate-900 dark:bg-[#0d1014] text-slate-100 text-[11px] shadow-lg whitespace-nowrap pointer-events-none">
                            <div className="font-semibold mb-0.5">{point.label}</div>
                            <div className="text-sky-300 tabular-nums">
                              درآمد: {formatToman(point.revenue)}
                            </div>
                            <div className="text-amber-300 tabular-nums">
                              هزینه: {formatToman(point.expenses)}
                            </div>
                            <div className="text-emerald-300 tabular-nums mt-0.5 pt-0.5 border-t border-slate-700">
                              سود: {formatToman(point.revenue - point.expenses)}
                            </div>
                          </div>
                        )}
                        <div className="w-full max-w-[68px] flex items-end justify-center gap-1.5 h-full pt-8">
                          <div
                            className="w-1/2 rounded-t-md bg-sky-500/85 hover:bg-sky-500 transition-colors"
                            style={{ height: `${Math.max(4, revHeight)}%` }}
                          />
                          <div
                            className="w-1/2 rounded-t-md bg-amber-500/75 hover:bg-amber-500 transition-colors"
                            style={{ height: `${Math.max(4, expHeight)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-around gap-4 px-2 pt-2.5 text-xs text-slate-500 dark:text-[#8b96aa]">
                  {chartData.map((point) => (
                    <div key={point.label} className="flex-1 text-center">
                      <div>{point.label}</div>
                      <div className="text-[10px] tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {formatShortToman(point.revenue - point.expenses)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Expense Breakdown */}
          <section className="xl:col-span-4 p-5 rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5] mb-4">
              تفکیک دسته‌های هزینه
            </h3>
            <div className="space-y-4">
              {expenseBreakdown.map((item) => {
                const share =
                  totalExpenses > 0 ? Math.round((item.total / totalExpenses) * 100) : 0;
                return (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 dark:text-[#cbd3e1]">{item.label}</span>
                      <span className="tabular-nums font-medium text-slate-900 dark:text-[#edf0f5]">
                        {formatToman(item.total)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-[#202736] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-500/85"
                        style={{ width: `${share}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: Transactions Ledger */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div role="group" aria-label="فیلتر نوع تراکنش" className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#11151c] border border-slate-200 dark:border-[#222834]">
                {[
                  { id: 'all' as const, label: 'همه' },
                  { id: 'income' as const, label: 'درآمدها' },
                  { id: 'expense' as const, label: 'هزینه‌ها' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTxFilterType(opt.id)}
                    aria-pressed={txFilterType === opt.id}
                    className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                      txFilterType === opt.id
                        ? 'bg-white dark:bg-[#1e2633] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-[#909cb2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {txFilterType === 'expense' && (
                <select
                  aria-label="فیلتر دسته‌بندی هزینه"
                  value={txCategoryFilter}
                  onChange={(e) => setTxCategoryFilter(e.target.value)}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-[#2a3240] bg-white dark:bg-[#141820] text-xs text-slate-700 dark:text-[#cbd3e1]"
                >
                  <option value="all">همه دسته‌ها</option>
                  {(Object.keys(EXPENSE_CATEGORY_LABELS) as ExpenseCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {EXPENSE_CATEGORY_LABELS[k]}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="relative sm:w-64">
              <Search className="w-4 h-4 text-slate-400 dark:text-[#768298] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="جستجو در عنوان و توضیحات تراکنش‌ها"
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                placeholder="جستجو در تراکنش‌ها..."
                className="w-full h-9 ps-9 pe-3 rounded-lg border border-slate-200 dark:border-[#2a3240] bg-white dark:bg-[#141820] text-sm text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
            {filteredTransactions.length === 0 ? (
              <EmptyState
                icon={<ArrowDownLeft className="w-5 h-5" />}
                title={transactions.length === 0 ? "هنوز تراکنشی ثبت نشده است" : "تراکنشی با این فیلتر پیدا نشد"}
                description={transactions.length === 0 ? "برای شروع، درآمد یا هزینه جدید ثبت کنید." : "عبارت جستجو یا فیلترهای انتخاب‌شده را تغییر دهید."}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-start border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#10141b] text-xs font-medium text-slate-500 dark:text-[#8b96aa]">
                      <th className="py-3 px-4 text-start">تاریخ</th>
                      <th className="py-3 px-4 text-start">شرح تراکنش</th>
                      <th className="py-3 px-4 text-start">دسته / نوع پرداخت</th>
                      <th className="py-3 px-4 text-start">مشتری</th>
                      <th className="py-3 px-4 text-start">مبلغ</th>
                      <th className="py-3 px-4 text-end">حذف</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#202632]">
                    {filteredTransactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-[#181e28] transition-colors"
                      >
                        <td className="py-3.5 px-4 text-xs tabular-nums text-slate-500 dark:text-[#8b96aa] whitespace-nowrap">
                          {formatPersianDate(tx.date)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-900 dark:text-[#edf0f5]">
                            {tx.title}
                          </div>
                          {tx.description && (
                            <div className="text-xs text-slate-400 dark:text-[#768298]">
                              {tx.description}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-[#a5b0c2] whitespace-nowrap">
                          {tx.type === 'expense'
                            ? EXPENSE_CATEGORY_LABELS[tx.expenseCategory ?? 'other']
                            : PAYMENT_TYPE_LABELS[tx.paymentType ?? 'other_income']}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-[#a5b0c2] whitespace-nowrap">
                          {getCustomerName(tx.customerId)}
                        </td>
                        <td
                          className={`py-3.5 px-4 tabular-nums font-semibold whitespace-nowrap ${
                            tx.type === 'income'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {tx.type === 'income' ? '+' : '−'} {formatToman(tx.amount)}
                        </td>
                        <td className="py-3.5 px-4 text-end whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(tx)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 dark:hover:text-rose-400 cursor-pointer"
                            aria-label={`حذف تراکنش ${tx.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Order Profitability */}
      {activeTab === 'profitability' && (
        <div className="rounded-xl border border-slate-200 dark:border-[#252c38] bg-white dark:bg-[#141820] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-[#252c38]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#edf0f5]">
              محاسبه سود واقعی هر سفارش
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#8b96aa]">
              درآمد سفارش − هزینه مواد − هزینه خدمات لیزر − سایر هزینه‌های سفارش = سود واقعی سفارش
            </p>
          </div>
          {profitabilityRows.length === 0 ? (
            <EmptyState icon={<ArrowDownLeft className="w-5 h-5" />} title="سفارشی برای نمایش سودآوری وجود ندارد" description="پس از ثبت سفارش، گزارش سودآوری آن در این بخش نمایش داده می‌شود." />
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start border-collapse min-w-[860px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#252c38] bg-slate-50 dark:bg-[#10141b] text-xs font-medium text-slate-500 dark:text-[#8b96aa]">
                  <th className="py-3 px-4 text-start">سفارش</th>
                  <th className="py-3 px-4 text-start">درآمد</th>
                  <th className="py-3 px-4 text-start">هزینه مواد</th>
                  <th className="py-3 px-4 text-start">خدمات لیزر</th>
                  <th className="py-3 px-4 text-start">سایر هزینه‌ها</th>
                  <th className="py-3 px-4 text-start">سود واقعی سفارش</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#202632]">
                {profitabilityRows.map(({ order, profit, marginPct }) => (
                  <tr
                    key={order.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-[#181e28] transition-colors"
                  >
                    <td className="py-3.5 px-4 max-w-[260px]">
                      <div className="font-medium text-slate-900 dark:text-[#edf0f5] truncate">
                        {order.description}
                      </div>
                      <div className="text-xs text-slate-400 dark:text-[#768298]">
                        {getCustomerName(order.customerId)} ·{' '}
                        <span className="font-mono" dir="ltr">
                          {order.orderNumber}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 tabular-nums font-medium text-slate-900 dark:text-[#edf0f5] whitespace-nowrap">
                      {formatToman(order.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-rose-600/85 dark:text-rose-400/85 whitespace-nowrap">
                      − {formatToman(order.materialCost)}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-rose-600/85 dark:text-rose-400/85 whitespace-nowrap">
                      − {formatToman(order.laserServiceCost)}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-rose-600/85 dark:text-rose-400/85 whitespace-nowrap">
                      − {formatToman(order.otherCost)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div
                        className={`font-bold tabular-nums ${
                          profit >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {formatToman(profit)}
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-[#768298] tabular-nums">
                        حاشیه سود: {marginPct}٪
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      )}

      {/* Manual Income / Expense Modal */}
      <Modal
        open={Boolean(modalType)}
        onClose={() => setModalType(null)}
        title={modalType === 'income' ? 'ثبت درآمد یا پرداخت مشتری' : 'ثبت هزینه جدید'}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmitTransaction} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${fieldId}-amount`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">مبلغ (تومان)</label>
              <input
                id={`${fieldId}-amount`}
                type="number"
                required
                min={1000}
                step={10000}
                value={amount || ''}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                dir="ltr"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm font-mono tabular-nums text-slate-900 dark:text-[#edf0f5]"
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-date`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">تاریخ</label>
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
            <label htmlFor={`${fieldId}-title`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">عنوان تراکنش</label>
            <input
              id={`${fieldId}-title`}
              type="text"
              maxLength={120}
              required
              pattern=".*\\S.*"
              title="عنوان تراکنش نمی‌تواند فقط شامل فاصله باشد."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                modalType === 'income'
                  ? 'مثلاً: بیعانه سفارش استند رومیزی'
                  : 'مثلاً: قبض برق یا خرید ورق MDF'
              }
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            />
          </div>

          {modalType === 'expense' ? (
            <div>
              <label htmlFor={`${fieldId}-expense-category`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">دسته‌بندی هزینه</label>
              <select
                id={`${fieldId}-expense-category`}
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value as ExpenseCategory)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
              >
                {(Object.keys(EXPENSE_CATEGORY_LABELS) as ExpenseCategory[]).map((k) => (
                  <option key={k} value={k}>
                    {EXPENSE_CATEGORY_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor={`${fieldId}-payment-type`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">نوع دریافتی</label>
                <select
                  id={`${fieldId}-payment-type`}
                  value={paymentType}
                  onChange={(e) => setPaymentType(e.target.value as PaymentMethodType)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
                >
                  {(Object.keys(PAYMENT_TYPE_LABELS) as PaymentMethodType[]).map((k) => (
                    <option key={k} value={k}>
                      {PAYMENT_TYPE_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${fieldId}-customer`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">مشتری (اختیاری)</label>
                <select
                  id={`${fieldId}-customer`}
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
                >
                  <option value="">بدون انتخاب مشتری</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor={`${fieldId}-order`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">ارتباط با سفارش (اختیاری)</label>
                <select
                  id={`${fieldId}-order`}
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
                >
                  <option value="">بدون اتصال به سفارش</option>
                  {orders
                    .filter((o) => o.status !== 'cancelled')
                    .map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.orderNumber} — {o.description}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <label htmlFor={`${fieldId}-description`} className="block text-xs font-medium text-slate-700 dark:text-[#c5cede] mb-1.5">توضیحات (اختیاری)</label>
            <input
              id={`${fieldId}-description`}
              type="text"
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2b3342] bg-slate-50 dark:bg-[#0f131a] text-sm text-slate-900 dark:text-[#edf0f5]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-[#252c38]">
            <button
              type="button"
              onClick={() => setModalType(null)}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-[#2d3646] text-slate-700 dark:text-[#cbd3e1] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className={`px-5 py-2 rounded-lg text-sm font-medium text-white cursor-pointer ${
                modalType === 'income'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              ثبت تراکنش
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteTransaction(deleteTarget.id);
        }}
        title="حذف تراکنش"
        message={
          deleteTarget
            ? `آیا از حذف تراکنش «${deleteTarget.title}» اطمینان دارید؟`
            : ''
        }
      />
    </div>
  );
}
