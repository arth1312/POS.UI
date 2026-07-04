import { request } from "@/lib/api-client";
import { MenusResponse, ApiResponse, MenusInsertRequest, MenusUpdateRequest } from "@/types/api";

export const menusService = {
  getMenus: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 20) => {
    const response = await request<ApiResponse<MenusResponse[]>>(
      `/MenusApi/GetMenus?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data;
  },
  
  getMenusById: async (publicId: string) => {
    const response = await request<ApiResponse<MenusResponse>>(`/MenusApi/GetMenusById/${publicId}`);
    return response.Data;
  },
  
  addMenus: async (data: MenusInsertRequest) => {
    const response = await request<ApiResponse<MenusResponse>>("/MenusApi/AddMenus", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  editMenus: async (data: MenusUpdateRequest) => {
    const response = await request<ApiResponse<MenusResponse>>("/MenusApi/EditMenus", {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  deleteMenus: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/MenusApi/DeleteMenus/${publicId}`, {
      method: 'DELETE',
    });
    return response.Data;
  },
};
