import { request } from "@/lib/api-client";
import { ComboMasterResponse, ApiResponse, ComboMasterInsertRequest, ComboMasterUpdateRequest } from "@/types/api";

export const comboMasterService = {
  getComboMaster: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 20) => {
    const response = await request<ApiResponse<ComboMasterResponse[]>>(
      `/ComboMasterApi/GetComboMaster?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data;
  },

  getComboMasterById: async (publicId: string) => {
    const response = await request<ApiResponse<ComboMasterResponse>>(
      `/ComboMasterApi/GetComboMasterById/${publicId}`
    );
    return response.Data;
  },

  addComboMaster: async (data: ComboMasterInsertRequest) => {
    const response = await request<ApiResponse<ComboMasterResponse>>("/ComboMasterApi/AddComboMaster", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.Data;
  },

  editComboMaster: async (data: ComboMasterUpdateRequest) => {
    const response = await request<ApiResponse<ComboMasterResponse>>("/ComboMasterApi/EditComboMaster", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.Data;
  },

  deleteComboMaster: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/ComboMasterApi/DeleteComboMaster/${publicId}`, {
      method: "DELETE",
    });
    return response.Data;
  },

  updateStockAfterOrder: async (comboId: number, quantity: number = 1) => {
    const response = await request<ApiResponse<any>>("/ComboMasterApi/UpdateStockAfterOrder", {
      method: "POST",
      body: JSON.stringify({ ComboId: comboId, Quantity: quantity }),
    });
    return response.Data;
  },
};
