import { request } from "@/lib/api-client";
import { StaffResponse, ApiResponse, StaffInsertRequest, StaffUpdateRequest } from "@/types/api";

export const staffService = {
  getStaff: async (searchText: string = "", sortBy: string = "FullName", sortOrder: string = "ASC", pageNumber: number = 1, pageSize: number = 20) => {
    const response = await request<ApiResponse<StaffResponse[]>>(
      `/StaffApi/GetStaff?searchText=${searchText}&sortBy=${sortBy}&sortOrder=${sortOrder}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data;
  },
  
  getStaffById: async (publicId: string) => {
    const response = await request<ApiResponse<StaffResponse>>(`/StaffApi/GetStaffById/${publicId}`);
    return response.Data;
  },

  getStaffByIdAsync: async (publicId: string) => {
    return await request<ApiResponse<StaffResponse>>(`/StaffApi/GetStaffById/${publicId}`);
  },
  
  createStaff: async (data: StaffInsertRequest) => {
    const response = await request<ApiResponse<StaffResponse>>("/StaffApi/AddStaff", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  updateStaff: async (data: StaffUpdateRequest) => {
    const response = await request<ApiResponse<StaffResponse>>("/StaffApi/EditStaff", {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  deleteStaff: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/StaffApi/DeleteStaff/${publicId}`, {
      method: 'DELETE',
    });
    return response.Data;
  },

  bulkDeleteStaff: async (publicIds: string[]) => {
    const response = await request<ApiResponse<any>>("/StaffApi/BulkDelete", {
      method: 'POST',
      body: JSON.stringify({ PublicIds: publicIds }),
    });
    return response.Data;
  },

  verifyPin: async (pin: string) => {
    const response = await request<ApiResponse<StaffResponse>>(`/StaffApi/VerifyPin?pin=${pin}`);
    return response.Data;
  },
};
