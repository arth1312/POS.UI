import { request } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";

export interface UpdateStockRequest {
  ProductID?: number;
  RawMaterialID?: number;
  Quantity: number;
  TransactionType: "IN" | "OUT";
}

export interface ProductionRequest {
  FinishProductId: number;
  Quantity: number;
  CreatedBy?: string;
}

export const stockService = {
  updateStock: async (data: UpdateStockRequest) => {
    const response = await request<ApiResponse<any>>("/StockApi/UpdateStock", {
      method: "POST",
      body: JSON.stringify(data),
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response;
  },

  runProduction: async (data: ProductionRequest) => {
    const response = await request<ApiResponse<any>>("/StockApi/Production", {
      method: "POST",
      body: JSON.stringify(data),
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response;
  },

  getStockCheck: async () => {
    const response = await request<ApiResponse<any>>("/StockApi/StockCheck", {
      method: "GET",
    });
    return response;
  },
};
