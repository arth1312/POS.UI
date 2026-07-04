import { request } from "@/lib/api-client";
import { InventoryResponse, ApiResponse } from "@/types/api";

export interface InventoryFilters {
  status?: string;
  categoryId?: string;
  stockStatus?: string;
  unitId?: string;
  minQuantity?: string;
  minPrice?: string;
  maxPrice?: string;
  searchText?: string;
  pageNumber?: number;
  pageSize?: number;
}

export const inventoryService = {
  getInventory: async (filters: InventoryFilters = {}) => {
    const { 
      status = "All", 
      categoryId = "", 
      stockStatus = "", 
      unitId = "", 
      minQuantity = "", 
      minPrice = "", 
      maxPrice = "", 
      searchText = "", 
      pageNumber = 1, 
      pageSize = 20 
    } = filters;

    const queryParams = new URLSearchParams();
    if (status && status !== "All") queryParams.append("status", status);
    if (categoryId) queryParams.append("categoryId", categoryId);
    if (stockStatus) queryParams.append("stockStatus", stockStatus);
    if (unitId) queryParams.append("unitId", unitId);
    if (minQuantity) queryParams.append("minQuantity", minQuantity);
    if (minPrice) queryParams.append("minPrice", minPrice);
    if (maxPrice) queryParams.append("maxPrice", maxPrice);
    if (searchText) queryParams.append("searchText", searchText);
    queryParams.append("pageNumber", pageNumber.toString());
    queryParams.append("pageSize", pageSize.toString());

    const response = await request<ApiResponse<InventoryResponse[]>>(`/InventoryApi/GetInventory?${queryParams.toString()}`);
    return response;
  },

  addInventory: async (formData: FormData) => {
    const response = await request<ApiResponse<InventoryResponse>>("/InventoryApi/AddInventory", {
      method: "POST",
      body: formData,
    });
    return response.Data;
  },

  updateInventory: async (formData: FormData) => {
    const response = await request<ApiResponse<InventoryResponse>>("/InventoryApi/EditInventory", {
      method: "PUT",
      body: formData,
    });
    return response.Data;
  },

  deleteInventory: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/InventoryApi/DeleteInventory/${publicId}`, {
      method: "DELETE",
    });
    return response.Data;
  },
};
