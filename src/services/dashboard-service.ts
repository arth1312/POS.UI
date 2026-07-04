import { request } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";

// ========================================================
// Types
// ========================================================

export interface DashboardSummaryResponse {
  DailySales: number;
  MonthlyRevenue: number;
  TableOccupancy: number;
  TotalTables: number;
  ReservedTables: number;
  TotalOrders: number;
  TotalCustomers: number;
  TotalMenuItems: number;
  TotalStaff: number;
}

export interface DashboardPopularDishResponse {
  ItemId: number;
  ItemName: string;
  ProductImage?: string;
  Price: number;
  Stock: number;
  StockStatus: string;
  TotalQuantitySold: number;
  RevenuePerItem: number;
}

export interface DashboardOverviewChartResponse {
  ChartDate?: string;
  WeekNo?: number;
  MonthName?: string;
  MonthNo?: number;
  TotalOrders: number;
  Revenue: number;
}

export interface DashboardTableDetailResponse {
  TableId: number;
  TableNumber: string;
  FloorName: string;
  Capacity: number;
  Status: string;
}

export interface DashboardTableStatusResponse {
  OccupiedTables: number;
  AvailableTables: number;
  ReservedTables: number;
  TableDetails: DashboardTableDetailResponse[];
}

export interface DashboardInventoryItemResponse {
  ProductID: number;
  ProductName: string;
  Quantity: number;
  Price: number;
  StockStatus: string;
}

export interface DashboardInventorySummaryResponse {
  OutOfStockItems: number;
  LowStockItems: number;
  TotalInventoryItems: number;
}

export interface DashboardInventoryAlertResponse {
  OutOfStockItems: DashboardInventoryItemResponse[];
  LowStockItems: DashboardInventoryItemResponse[];
  AlertSummary: DashboardInventorySummaryResponse;
}

// ========================================================
// Service
// ========================================================

export const dashboardService = {
  getSummary: async (from?: Date, to?: Date) => {
    let url = "/DashboardApi/GetDashboardSummary";
    const params = new URLSearchParams();
    if (from) params.append("FromDate", from.toISOString().split("T")[0]);
    if (to) params.append("ToDate", to.toISOString().split("T")[0]);
    if (params.toString()) url += `?${params.toString()}`;
    const res = await request<ApiResponse<DashboardSummaryResponse>>(url);
    return res.Data;
  },

  getPopularDishes: async (topCount = 10) => {
    const res = await request<ApiResponse<DashboardPopularDishResponse[]>>(
      `/DashboardApi/GetDashboardPopularDishes?TopCount=${topCount}`
    );
    return res.Data || [];
  },

  getOverviewChart: async (viewType: "Daily" | "Weekly" | "Monthly" = "Monthly") => {
    const res = await request<ApiResponse<DashboardOverviewChartResponse[]>>(
      `/DashboardApi/GetDashboardOverviewChart?ViewType=${viewType}`
    );
    return res.Data || [];
  },

  getTableStatus: async () => {
    const res = await request<ApiResponse<DashboardTableStatusResponse>>(
      "/DashboardApi/GetDashboardTableStatus"
    );
    return res.Data;
  },

  getInventoryAlerts: async (lowStockLimit = 10) => {
    const res = await request<ApiResponse<DashboardInventoryAlertResponse>>(
      `/DashboardApi/GetDashboardInventoryAlert?LowStockLimit=${lowStockLimit}`
    );
    return res.Data;
  },

  exportOverview: async (filterType: "Daily" | "Weekly" | "Monthly" = "Monthly") => {
    const res = await request<ApiResponse<any[]>>(
      `/DashboardApi/ExportOverview?filterType=${filterType}`
    );
    return res;
  },
};
