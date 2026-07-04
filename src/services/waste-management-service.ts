import { request } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";

export interface WasteManagementRequest {
  WasteId?: number;
  ProductID?: number | null;
  ItemId?: number | null;
  WasteQuantity: number;
  WasteReason: string;
  Notes?: string;
  CreatedBy: string;
}

export interface WasteManagementResponse {
  WasteId: number;
  PublicId: string;
  ProductName?: string;
  ItemName?: string;
  WasteQuantity: number;
  WasteReason: string;
  WasteDate: string;
  CreatedBy: string;
}

const fmt = (d: Date) => d.toISOString().split("T")[0];

export const wasteManagementService = {
  manageWaste: async (data: WasteManagementRequest) => {
    const response = await request<ApiResponse<any>>("/WasteManagementApi/ManageWaste", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return response;
  },

  getWasteReport: async (fromDate?: Date, toDate?: Date) => {
    const params = new URLSearchParams();
    if (fromDate) params.append("fromDate", fmt(fromDate));
    if (toDate) params.append("toDate", fmt(toDate));
    const response = await request<ApiResponse<WasteManagementResponse[]>>(
      `/WasteManagementApi/GetWasteReport?${params.toString()}`
    );
    return response;
  },
};
