import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CustomersView } from './components/customers/CustomersView';
import { DashboardView } from './components/dashboard/DashboardView';
import { DenavandView } from './components/denavand/DenavandView';
import { DxfCalculatorView } from './components/dxf/DxfCalculatorView';
import { FinanceView } from './components/finance/FinanceView';
import { InventoryView } from './components/inventory/InventoryView';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MachinesView } from './components/machines/MachinesView';
import { OrdersView } from './components/orders/OrdersView';
import { Toast, type ToastMessage } from './components/ui/Toast';
import { useDenavandModule } from './hooks/useDenavandModule';
import {
  INITIAL_ACTIVITIES,
  INITIAL_CONSUMPTION_LOGS,
  INITIAL_CUSTOMERS,
  INITIAL_MACHINES,
  INITIAL_MATERIALS,
  INITIAL_ORDERS,
  INITIAL_TRANSACTIONS,
} from './data/mockData';
import type {
  ActivityItem,
  ConsumptionLog,
  Customer,
  Machine,
  MaterialItem,
  NavSection,
  Order,
  OrderStatus,
  Transaction,
} from './types/lasercalc';
import { createId, getTodayIso, toPersianDigits } from './utils/formatters';

const THEME_STORAGE_KEY = 'lasercalc_theme';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  });

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Separated mock domain state (ready to connect to Tauri backend commands later)
  const [machines, setMachines] = useState<Machine[]>(INITIAL_MACHINES);
  const [materials, setMaterials] = useState<MaterialItem[]>(INITIAL_MATERIALS);
  const [consumptionLogs, setConsumptionLogs] = useState<ConsumptionLog[]>(
    INITIAL_CONSUMPTION_LOGS,
  );
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);

  const [orderPrefill, setOrderPrefill] = useState<{
    description: string;
    totalAmount: number;
    laserServiceCost: number;
  } | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const notify = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  const pushActivity = useCallback((title: string, detail: string, section: NavSection) => {
    setActivities((prev) => [
      { id: createId('act'), title, detail, timeLabel: 'همین الان', section },
      ...prev.slice(0, 11),
    ]);
  }, []);

  const denavand = useDenavandModule({ onNotify: notify });
  const denavandErrorCount = useMemo(
    () => denavand.errors.filter((e) => !e.resolved).length,
    [denavand.errors],
  );

  // Derived summaries
  const openOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'new' || o.status === 'in_progress').length,
    [orders],
  );

  const lowStockCount = useMemo(
    () => materials.filter((m) => m.fullSheets <= m.lowStockThreshold).length,
    [materials],
  );

  const monthlyRevenue = useMemo(
    () => transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    [transactions],
  );

  const monthlyExpenses = useMemo(
    () => transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [transactions],
  );

  // Handlers: Machines
  const handleSaveMachine = (payload: Omit<Machine, 'id'> & { id?: string }) => {
    setMachines((prev) => {
      let next: Machine[];
      if (payload.id) {
        next = prev.map((m) =>
          m.id === payload.id ? { ...payload, id: payload.id } : m,
        );
      } else {
        next = [...prev, { ...payload, id: createId('m') }];
      }
      if (payload.isDefault) {
        const targetId = payload.id ?? next[next.length - 1].id;
        next = next.map((m) => ({ ...m, isDefault: m.id === targetId }));
      }
      return next;
    });
    notify(payload.id ? 'پروفایل دستگاه به‌روزرسانی شد.' : 'دستگاه جدید با موفقیت ثبت شد.');
  };

  const handleSetDefaultMachine = (machineId: string) => {
    setMachines((prev) => prev.map((m) => ({ ...m, isDefault: m.id === machineId })));
    notify('دستگاه پیش‌فرض برای محاسبات DXF تغییر کرد.');
  };

  const handleDeleteMachine = (machineId: string) => {
    setMachines((prev) => {
      const remaining = prev.filter((m) => m.id !== machineId);
      if (remaining.length > 0 && !remaining.some((m) => m.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return remaining;
    });
    notify('دستگاه از فهرست حذف شد.', 'info');
  };

  // Handlers: Materials & Inventory
  const handleSaveMaterial = (
    payload: Omit<MaterialItem, 'id' | 'remnants' | 'wasteAreaSqCm'> & { id?: string },
  ) => {
    if (payload.id) {
      setMaterials((prev) =>
        prev.map((m) => (m.id === payload.id ? { ...m, ...payload } : m)),
      );
      notify('اطلاعات متریال به‌روزرسانی شد.');
    } else {
      setMaterials((prev) => [
        {
          ...payload,
          id: createId('mat'),
          remnants: [],
          wasteAreaSqCm: 0,
        },
        ...prev,
      ]);
      notify('متریال جدید به انبار اضافه شد.');
      pushActivity('افزودن متریال جدید', payload.name, 'inventory');
    }
  };

  const handleAddStock = (materialId: string, count: number, note: string) => {
    const target = materials.find((m) => m.id === materialId);
    setMaterials((prev) =>
      prev.map((m) =>
        m.id === materialId ? { ...m, fullSheets: m.fullSheets + count } : m,
      ),
    );
    if (target) {
      notify(`${toPersianDigits(count)} ورق به موجودی «${target.name}» اضافه شد.`);
      pushActivity(
        `ورود موجودی ${target.name}`,
        `${toPersianDigits(count)} ورق · ${note}`,
        'inventory',
      );
    }
  };

  const handleRecordConsumption = ({
    materialId,
    widthCm,
    heightCm,
    wastePercent,
    note,
  }: {
    materialId: string;
    widthCm: number;
    heightCm: number;
    wastePercent: number;
    note: string;
  }) => {
    const target = materials.find((m) => m.id === materialId);
    if (!target) return;

    const cutArea = widthCm * heightCm;
    const wasteArea = Math.round(cutArea * (Math.max(0, wastePercent) / 100));
    const remWidth = Math.max(0, target.sheetWidthCm - widthCm);
    const remHeight = Math.max(0, target.sheetHeightCm - heightCm);

    // Simple practical remnant tracking: save largest usable remaining strip if > 8cm
    const newRemnant =
      target.fullSheets > 0 && (remWidth >= 8 || remHeight >= 8)
        ? {
            id: createId('rem'),
            widthCm: remWidth >= remHeight ? remWidth : target.sheetWidthCm,
            heightCm: remWidth >= remHeight ? target.sheetHeightCm : remHeight,
            count: 1,
            createdAt: getTodayIso(),
            note: note || `باقیمانده برش ${widthCm}×${heightCm}`,
          }
        : null;

    setMaterials((prev) =>
      prev.map((m) => {
        if (m.id !== materialId) return m;
        return {
          ...m,
          fullSheets: m.fullSheets > 0 ? m.fullSheets - 1 : 0,
          wasteAreaSqCm: m.wasteAreaSqCm + wasteArea,
          remnants: newRemnant ? [newRemnant, ...m.remnants] : m.remnants,
        };
      }),
    );

    setConsumptionLogs((prev) => [
      {
        id: createId('log'),
        materialId,
        date: getTodayIso(),
        widthCm,
        heightCm,
        wastePercent,
        sourceLabel: target.fullSheets > 0 ? 'ورق کامل' : 'موجودی باقی‌مانده',
        note,
      },
      ...prev,
    ]);

    notify(
      `مصرف ${toPersianDigits(widthCm)}×${toPersianDigits(heightCm)} سانتی‌متر از «${target.name}» ثبت شد.`,
    );
    pushActivity(
      `ثبت مصرف ${target.name}`,
      `قطعه ${toPersianDigits(widthCm)}×${toPersianDigits(heightCm)} سانتی‌متر`,
      'inventory',
    );
  };

  const handleDeleteMaterial = (materialId: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== materialId));
    notify('متریال از انبار حذف شد.', 'info');
  };

  // Handlers: Customers
  const handleSaveCustomer = (
    payload: Omit<Customer, 'id' | 'createdAt'> & { id?: string },
  ) => {
    if (payload.id) {
      setCustomers((prev) =>
        prev.map((c) => (c.id === payload.id ? { ...c, ...payload } : c)),
      );
      notify('اطلاعات مشتری ذخیره شد.');
    } else {
      setCustomers((prev) => [
        { ...payload, id: createId('c'), createdAt: getTodayIso() },
        ...prev,
      ]);
      notify('مشتری جدید با موفقیت ثبت شد.');
    }
  };

  const handleDeleteCustomer = (customerId: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
    notify('مشتری حذف شد.', 'info');
  };

  // Handlers: Orders
  const handleSaveOrder = (
    payload: Omit<Order, 'id' | 'orderNumber'> & { id?: string },
  ) => {
    if (payload.id) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === payload.id ? { ...o, ...payload, id: o.id, orderNumber: o.orderNumber } : o,
        ),
      );
      notify('تغییرات سفارش ذخیره شد.');
    } else {
      const nextNum = 101 + orders.length;
      const newOrder: Order = {
        ...payload,
        id: createId('ord'),
        orderNumber: `LC-1405-${nextNum}`,
      };
      setOrders((prev) => [...prev, newOrder]);

      if (payload.depositAmount > 0) {
        setTransactions((prev) => [
          {
            id: createId('tr'),
            date: payload.date,
            type: 'income',
            amount: payload.depositAmount,
            title: `بیعانه سفارش ${newOrder.orderNumber}`,
            paymentType: 'deposit',
            customerId: payload.customerId,
            orderId: newOrder.id,
          },
          ...prev,
        ]);
      }

      notify(`سفارش ${newOrder.orderNumber} ثبت شد.`);
      pushActivity('ثبت سفارش جدید', newOrder.description, 'orders');
    }
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
    );
    notify('وضعیت سفارش به‌روزرسانی شد.');
  };

  const handleRecordOrderPayment = (orderId: string, amount: number, note: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;

    const newPaid = Math.min(target.totalAmount, target.paidAmount + amount);
    const isFinal = newPaid >= target.totalAmount;

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, paidAmount: newPaid } : o)),
    );
    setTransactions((prev) => [
      {
        id: createId('tr'),
        date: getTodayIso(),
        type: 'income',
        amount,
        title: `${isFinal ? 'تسویه نهایی' : 'پرداخت مرحله‌ای'} ${target.orderNumber}`,
        description: note,
        paymentType: isFinal ? 'settlement' : 'partial',
        customerId: target.customerId,
        orderId: target.id,
      },
      ...prev,
    ]);

    notify('پرداخت سفارش با موفقیت ثبت شد.');
    pushActivity(`دریافت پرداخت ${target.orderNumber}`, note, 'finance');
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    notify('سفارش حذف شد.', 'info');
  };

  // Handlers: Finance
  const handleAddTransaction = (tx: Omit<Transaction, 'id'>) => {
    setTransactions((prev) => [{ ...tx, id: createId('tr') }, ...prev]);

    if (tx.type === 'income' && tx.orderId) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === tx.orderId
            ? { ...o, paidAmount: Math.min(o.totalAmount, o.paidAmount + tx.amount) }
            : o,
        ),
      );
    }

    notify(tx.type === 'income' ? 'درآمد جدید ثبت شد.' : 'هزینه جدید ثبت شد.');
    pushActivity(
      tx.type === 'income' ? 'ثبت درآمد جدید' : 'ثبت هزینه جدید',
      tx.title,
      'finance',
    );
  };

  const handleDeleteTransaction = (txId: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== txId));
    notify('تراکنش حذف شد.', 'info');
  };

  const handleCreateOrderFromDxf = (payload: {
    description: string;
    totalAmount: number;
    laserServiceCost: number;
  }) => {
    setOrderPrefill(payload);
    setActiveSection('orders');
  };

  return (
    <div className="min-h-screen flex bg-[#f4f5f7] dark:bg-[#0d1014] text-slate-900 dark:text-[#edf0f5]">
      <Sidebar
        activeSection={activeSection}
        onSelect={(section) => {
          setActiveSection(section);
          if (section !== 'orders') setOrderPrefill(null);
        }}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        openOrdersCount={openOrdersCount}
        lowStockCount={lowStockCount}
        denavandErrorCount={denavandErrorCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onQuickDxf={() => setActiveSection('dxf')}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeSection === 'dashboard' && (
            <DashboardView
              orders={orders}
              customers={customers}
              materials={materials}
              monthlyRevenue={monthlyRevenue}
              monthlyProfit={monthlyRevenue - monthlyExpenses}
              activities={activities}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'dxf' && (
            <DxfCalculatorView
              machines={machines}
              materials={materials}
              onRecordConsumption={handleRecordConsumption}
              onCreateOrderFromCalc={handleCreateOrderFromDxf}
              onNotify={notify}
            />
          )}

          {activeSection === 'orders' && (
            <OrdersView
              key={orderPrefill ? orderPrefill.description : 'orders-default'}
              orders={orders}
              customers={customers}
              onSaveOrder={handleSaveOrder}
              onUpdateStatus={handleUpdateOrderStatus}
              onRecordPayment={handleRecordOrderPayment}
              onDeleteOrder={handleDeleteOrder}
              prefillOrder={orderPrefill}
              onClearPrefill={() => setOrderPrefill(null)}
              onOpenDenavand={() => setActiveSection('denavand')}
            />
          )}

          {activeSection === 'machines' && (
            <MachinesView
              machines={machines}
              onSaveMachine={handleSaveMachine}
              onSetDefault={handleSetDefaultMachine}
              onDeleteMachine={handleDeleteMachine}
            />
          )}

          {activeSection === 'customers' && (
            <CustomersView
              customers={customers}
              orders={orders}
              onSaveCustomer={handleSaveCustomer}
              onDeleteCustomer={handleDeleteCustomer}
            />
          )}

          {activeSection === 'inventory' && (
            <InventoryView
              materials={materials}
              consumptionLogs={consumptionLogs}
              onSaveMaterial={handleSaveMaterial}
              onAddStock={handleAddStock}
              onRecordConsumption={handleRecordConsumption}
              onDeleteMaterial={handleDeleteMaterial}
            />
          )}

          {activeSection === 'finance' && (
            <FinanceView
              transactions={transactions}
              orders={orders}
              customers={customers}
              onAddTransaction={handleAddTransaction}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {activeSection === 'denavand' && (
            <DenavandView
              connectionState={denavand.connectionState}
              settings={denavand.settings}
              devices={denavand.devices}
              categories={denavand.categories}
              history={denavand.history}
              errors={denavand.errors}
              isBusy={denavand.isBusy}
              onConnect={denavand.handleConnect}
              onDisconnect={denavand.handleDisconnect}
              onTestConnection={denavand.handleTestConnection}
              onSyncNow={denavand.handleSyncNow}
              onSyncCategory={denavand.handleSyncCategory}
              onToggleCategoryAuto={denavand.handleToggleCategoryAuto}
              onPauseSync={denavand.handlePauseSync}
              onResumeSync={denavand.handleResumeSync}
              onSaveSettings={denavand.handleSaveSettings}
              onSubmitPairingCode={denavand.handleSubmitPairingCode}
              onRetryError={denavand.handleRetryError}
              onRetryAllErrors={denavand.handleRetryAllErrors}
              onRenameDevice={denavand.handleRenameDevice}
              onDisconnectDevice={denavand.handleDisconnectDevice}
              onRevokeDevice={denavand.handleRevokeDevice}
            />
          )}
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
