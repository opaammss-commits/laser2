export type NavSection =
  | 'dashboard'
  | 'dxf'
  | 'orders'
  | 'machines'
  | 'customers'
  | 'inventory'
  | 'finance'
  | 'denavand';

export type OrderStatus =
  | 'new'
  | 'in_progress'
  | 'completed'
  | 'delivered'
  | 'cancelled';

export type ExpenseCategory =
  | 'materials'
  | 'maintenance'
  | 'electricity'
  | 'workshop'
  | 'tools'
  | 'other';

export type PaymentMethodType =
  | 'deposit'
  | 'partial'
  | 'settlement'
  | 'other_income';

export type DxfLayerType = 'cut' | 'engrave' | 'score';

export interface Machine {
  id: string;
  name: string;
  workWidthCm: number;
  workHeightCm: number;
  powerWatts: number;
  cutSpeedMmPerSec: number;
  engraveSpeedMmPerSec: number;
  isDefault: boolean;
  notes?: string;
}

export interface SheetRemnant {
  id: string;
  widthCm: number;
  heightCm: number;
  count: number;
  createdAt: string;
  note?: string;
}

export interface ConsumptionLog {
  id: string;
  materialId: string;
  date: string;
  widthCm: number;
  heightCm: number;
  wastePercent: number;
  sourceLabel: string;
  note?: string;
}

export interface MaterialItem {
  id: string;
  name: string;
  category: 'چوب و MDF' | 'پلکسی‌گلاس' | 'تخته سه‌لایی' | 'چرم و پارچه' | 'سایر';
  thicknessMm: number;
  sheetWidthCm: number;
  sheetHeightCm: number;
  fullSheets: number;
  purchasePricePerSheet: number;
  lowStockThreshold: number;
  wasteAreaSqCm: number;
  remnants: SheetRemnant[];
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  notes?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  description: string;
  date: string; // ISO YYYY-MM-DD for accurate oldest-first sorting
  totalAmount: number;
  depositAmount: number;
  paidAmount: number;
  materialCost: number;
  laserServiceCost: number;
  otherCost: number;
  status: OrderStatus;
  source?: 'manual' | 'denavand';
}

export interface Transaction {
  id: string;
  date: string; // ISO YYYY-MM-DD
  type: 'income' | 'expense';
  amount: number;
  title: string;
  description?: string;
  expenseCategory?: ExpenseCategory;
  paymentType?: PaymentMethodType;
  customerId?: string;
  orderId?: string;
}

export interface DxfPathItem {
  id: string;
  layer: DxfLayerType;
  d: string;
  lengthMm: number;
}

export interface DxfSampleFile {
  id: string;
  fileName: string;
  title: string;
  widthMm: number;
  heightMm: number;
  suggestedMaterialId?: string;
  cutLengthMm: number;
  engraveLengthMm: number;
  scoreLengthMm: number;
  entityCount: number;
  paths: DxfPathItem[];
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  section: NavSection;
}

export interface MonthlyReportPoint {
  label: string;
  revenue: number;
  expenses: number;
}
