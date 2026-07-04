import { request } from "@/lib/api-client";
import { RolesResponse, ApiResponse, RolesInsertRequest, RolesUpdateRequest } from "@/types/api";

export const rolesService = {
  getRoles: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 20) => {
    const response = await request<ApiResponse<RolesResponse[]>>(
      `/RolesApi/GetRoles?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data;
  },
  
  getRolesById: async (publicId: string) => {
    const response = await request<ApiResponse<RolesResponse>>(`/RolesApi/GetRolesById/${publicId}`);
    return response.Data;
  },
  
  addRoles: async (data: RolesInsertRequest) => {
    const response = await request<ApiResponse<RolesResponse>>("/RolesApi/AddRoles", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  editRoles: async (data: RolesUpdateRequest) => {
    const response = await request<ApiResponse<RolesResponse>>("/RolesApi/EditRoles", {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  deleteRoles: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/RolesApi/DeleteRoles/${publicId}`, {
      method: 'DELETE',
    });
    return response.Data;
  },
};
