import { request } from "@/lib/api-client";
import { MenuItemsResponse, ApiResponse, MenuItemsInsertRequest, MenuItemsUpdateRequest } from "@/types/api";

export const menuItemsService = {
  getMenuItems: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 20, categoryName: string = "All", menuName: string = "All") => {
    let url = `/MenuItemsApi/GetMenuItems?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`;
    if (categoryName) url += `&categoryName=${categoryName}`;
    if (menuName) url += `&menuName=${menuName}`;
    
    const response = await request<ApiResponse<MenuItemsResponse[]>>(url);
    return response.Data;
  },
  
  getMenuItemsById: async (publicId: string) => {
    const response = await request<ApiResponse<MenuItemsResponse>>(`/MenuItemsApi/GetMenuItemsById/${publicId}`);
    return response.Data;
  },
  
  addMenuItems: async (data: MenuItemsInsertRequest) => {
    const response = await request<ApiResponse<MenuItemsResponse>>("/MenuItemsApi/AddMenuItems", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  editMenuItems: async (data: MenuItemsUpdateRequest) => {
    const response = await request<ApiResponse<MenuItemsResponse>>("/MenuItemsApi/EditMenuItems", {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  deleteMenuItems: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/MenuItemsApi/DeleteMenuItems/${publicId}`, {
      method: 'DELETE',
    });
    return response.Data;
  },

  bulkDeleteMenuItems: async (publicIds: string[]) => {
    const response = await request<ApiResponse<any>>("/MenuItemsApi/BulkDelete", {
      method: 'POST',
      body: JSON.stringify({ PublicIds: publicIds }),
    });
    return response.Data;
  },
};
