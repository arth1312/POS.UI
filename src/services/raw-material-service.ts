import { request } from "@/lib/api-client";
import { RawMaterialResponse, ApiResponse, RawMaterialInsertRequest, RawMaterialUpdateRequest } from "@/types/api";

export const rawMaterialService = {
  getRawMaterials: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 20) => {
    const response = await request<ApiResponse<RawMaterialResponse[]>>(
      `/RawMaterialApi/GetRawMaterials?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data;
  },
  
  getRawMaterialById: async (publicId: string) => {
    const response = await request<ApiResponse<RawMaterialResponse>>(`/RawMaterialApi/GetRawMaterialById/${publicId}`);
    return response.Data;
  },
  
  addRawMaterial: async (data: RawMaterialInsertRequest) => {
    const response = await request<ApiResponse<RawMaterialResponse>>("/RawMaterialApi/AddRawMaterial", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  editRawMaterial: async (data: RawMaterialUpdateRequest) => {
    const response = await request<ApiResponse<RawMaterialResponse>>("/RawMaterialApi/EditRawMaterial", {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  deleteRawMaterial: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/RawMaterialApi/DeleteRawMaterial/${publicId}`, {
      method: 'DELETE',
    });
    return response.Data;
  }
};
