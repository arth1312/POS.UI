import { request } from "@/lib/api-client";
import { UnitsResponse, ApiResponse, UnitsInsertRequest, UnitsUpdateRequest } from "@/types/api";

export const unitsService = {
  getUnits: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 20) => {
    const response = await request<ApiResponse<UnitsResponse[]>>(
      `/UnitsApi/GetUnits?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data;
  },
  
  getUnitsById: async (publicId: string) => {
    const response = await request<ApiResponse<UnitsResponse>>(`/UnitsApi/GetUnitsById/${publicId}`);
    return response.Data;
  },
  
  addUnits: async (data: UnitsInsertRequest) => {
    const response = await request<ApiResponse<UnitsResponse>>("/UnitsApi/AddUnits", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  editUnits: async (data: UnitsUpdateRequest) => {
    const response = await request<ApiResponse<UnitsResponse>>("/UnitsApi/EditUnits", {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  deleteUnits: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/UnitsApi/DeleteUnits/${publicId}`, {
      method: 'DELETE',
    });
    return response.Data;
  },
};
