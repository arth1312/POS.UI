import { request } from "@/lib/api-client";
import { ComboDetailResponse, ApiResponse, ComboDetailInsertRequest, ComboDetailUpdateRequest } from "@/types/api";

export const comboDetailService = {
  getComboDetail: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 20) => {
    const response = await request<ApiResponse<ComboDetailResponse[]>>(
      `/ComboDetailApi/GetComboDetail?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data;
  },

  getComboDetailById: async (publicId: string) => {
    const response = await request<ApiResponse<ComboDetailResponse>>(
      `/ComboDetailApi/GetComboDetailById/${publicId}`
    );
    return response.Data;
  },

  addComboDetail: async (data: ComboDetailInsertRequest) => {
    const response = await request<ApiResponse<ComboDetailResponse>>("/ComboDetailApi/AddComboDetail", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.Data;
  },

  editComboDetail: async (data: ComboDetailUpdateRequest) => {
    const response = await request<ApiResponse<ComboDetailResponse>>("/ComboDetailApi/EditComboDetail", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.Data;
  },

  deleteComboDetail: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/ComboDetailApi/DeleteComboDetail/${publicId}`, {
      method: "DELETE",
    });
    return response.Data;
  },
};
