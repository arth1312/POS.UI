import { request } from "@/lib/api-client";

// ── Types ──────────────────────────────────────────────────────────────────

export interface DashboardKpi {
  TotalOrders: number;
  TotalRevenue: number;
  TotalDiscount: number;
  TotalTax: number;
  Profit: number;
}

export interface DashboardTopItem {
  ItemName: string;
  TotalQty: number;
  TotalSales: number;
}

export interface DashboardDailySales {
  SalesDate: string;
  TotalOrders: number;
  TotalSales: number;
}

export interface DashboardOrderStatus {
  Status: string;
  TotalCount: number;
}

export interface DashboardPaymentStatus {
  PaymentStatus: string;
  TotalCount: number;
}

export interface DashboardReport {
  KpiCards: DashboardKpi;
  TopSellingItems: DashboardTopItem[];
  DailySalesChart: DashboardDailySales[];
  OrderStatusSummary: DashboardOrderStatus[];
  PaymentStatusSummary: DashboardPaymentStatus[];
}

export interface SalesDailySales {
  SalesDate: string;
  TotalOrders: number;
  TotalSales: number;
}

export interface SalesMonthlySales {
  YearNo: number;
  MonthNo: number;
  MonthName: string;
  MonthlySales: number;
}

export interface SalesYearlySales {
  YearNo: number;
  YearlySales: number;
}

export interface SalesTaxDiscount {
  TotalTax: number;
  TotalDiscount: number;
}

export interface SalesPaymentMethod {
  PaymentMethodName: string;
  TotalTransactions: number;
  TotalAmount: number;
}

export interface SalesCancelledOrders {
  CancelledOrders: number;
  CancelledAmount: number;
}

export interface SalesProfitMargin {
  Revenue: number;
  Tax: number;
  DiscountAmount: number;
  Profit: number;
  ProfitMarginPercentage: number;
}

export interface SalesReport {
  DailySales: SalesDailySales[];
  MonthlySales: SalesMonthlySales[];
  YearlySales: SalesYearlySales[];
  TaxDiscountSummary: SalesTaxDiscount;
  PaymentMethodSummary: SalesPaymentMethod[];
  CancelledOrders: SalesCancelledOrders;
  ProfitMargin: SalesProfitMargin;
}

export interface InventoryCurrentStock {
  ProductID: number;
  ProductName: string;
  CategoryName: string;
  UnitName: string;
  Quantity: number;
  StockStatus: string;
  Price: number;
  StockValue: number;
}

export interface InventoryLowStock {
  ProductID: number;
  ProductName: string;
  Quantity: number;
}

export interface InventoryStockIn {
  TotalProducts: number;
  TotalStockIn: number;
}

export interface InventoryStockOut {
  OutOfStockProducts: number;
}

export interface InventoryWastage {
  ProductID: number;
  ProductName: string;
  Quantity: number;
  ProductStatus: string;
}

export interface InventoryValuation {
  TotalInventoryValue: number;
}

export interface InventoryReport {
  CurrentStock: InventoryCurrentStock[];
  LowStock: InventoryLowStock[];
  StockIn: InventoryStockIn;
  StockOut: InventoryStockOut;
  WastageItems: InventoryWastage[];
  InventoryValuation: InventoryValuation;
}

export interface StaffCashierPerformance {
  CashierName: string;
  TotalOrders: number;
  TotalCollection: number;
}

export interface StaffWaiterPerformance {
  WaiterName: string;
  ServedOrders: number;
  SalesAmount: number;
}

export interface StaffSales {
  FullName: string;
  OrdersHandled: number;
  TotalSales: number;
}

export interface StaffShiftSummary {
  ShiftStartTime: string;
  ShiftEndTime: string;
  TotalStaff: number;
}

export interface StaffAttendanceSummary {
  FullName: string;
  AttendanceStatus: string;
  TotalDays: number;
}

export interface StaffReport {
  CashierPerformance: StaffCashierPerformance[];
  WaiterPerformance: StaffWaiterPerformance[];
  StaffSales: StaffSales[];
  ShiftSummary: StaffShiftSummary[];
  AttendanceSummary: StaffAttendanceSummary[];
}

export interface ReservationListItem {
  ReservationId: number;
  CustomerName: string;
  TableNumber: string;
  ReservationDate: string;
  ReservationTime: string;
  PaxCount: number;
  DepositAmount: number;
  Status: string;
}

export interface ReservationTableUsage {
  TableNumber: string;
  TotalReservations: number;
}

export interface ReservationPeakHour {
  PeakHour: number;
  TotalReservations: number;
}

export interface ReservationCustomerVisit {
  CustomerName: string;
  TotalVisits: number;
}

export interface ReservationStatusSummary {
  Status: string;
  TotalReservations: number;
}

export interface ReservationReport {
  ReservationList: ReservationListItem[];
  TableUsage: ReservationTableUsage[];
  PeakHours: ReservationPeakHour[];
  CustomerVisits: ReservationCustomerVisit[];
  StatusSummary: ReservationStatusSummary[];
}

interface ApiWrapper<T> {
  Data: T;
  Success: boolean;
  Message?: string;
  TotalRecords?: number;
}

// ── Service ────────────────────────────────────────────────────────────────

const fmt = (d: Date) => d.toISOString().split("T")[0];

export const reportService = {
  getDashboardReport: async (fromDate?: Date, toDate?: Date): Promise<DashboardReport | null> => {
    const params = new URLSearchParams();
    if (fromDate) params.append("fromDate", fmt(fromDate));
    if (toDate) params.append("toDate", fmt(toDate));
    const res = await request<ApiWrapper<DashboardReport>>(
      `/DashboardReportApi/GetDashboardReport?${params}`
    );
    return res.Success ? res.Data : null;
  },

  getSalesReport: async (fromDate?: Date, toDate?: Date): Promise<SalesReport | null> => {
    const params = new URLSearchParams();
    if (fromDate) params.append("fromDate", fmt(fromDate));
    if (toDate) params.append("toDate", fmt(toDate));
    const res = await request<ApiWrapper<SalesReport>>(
      `/SalesReportApi/GetSalesReport?${params}`
    );
    return res.Success ? res.Data : null;
  },

  getInventoryReport: async (): Promise<InventoryReport | null> => {
    const res = await request<ApiWrapper<InventoryReport>>(
      `/InventoryReportApi/GetInventoryReport`
    );
    return res.Success ? res.Data : null;
  },

  getStaffReport: async (fromDate?: Date, toDate?: Date): Promise<StaffReport | null> => {
    const params = new URLSearchParams();
    if (fromDate) params.append("fromDate", fmt(fromDate));
    if (toDate) params.append("toDate", fmt(toDate));
    const res = await request<ApiWrapper<StaffReport>>(
      `/StaffReportApi/GetStaffReport?${params}`
    );
    return res.Success ? res.Data : null;
  },

  getReservationReport: async (fromDate?: Date, toDate?: Date, pageNumber: number = 1, pageSize: number = 10): Promise<{ data: ReservationReport | null, totalRecords: number }> => {
    const params = new URLSearchParams();
    if (fromDate) params.append("fromDate", fmt(fromDate));
    if (toDate) params.append("toDate", fmt(toDate));
    params.append("pageNumber", pageNumber.toString());
    params.append("pageSize", pageSize.toString());
    
    const res = await request<ApiWrapper<ReservationReport>>(
      `/ReservationReportApi/GetReservationReport?${params}`
    );
    return {
      data: res.Success ? res.Data : null,
      totalRecords: res.TotalRecords || 0
    };
  },
};
