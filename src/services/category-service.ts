import { request } from "@/lib/api-client";
import { CategoryResponse, ApiResponse, CategoryInsertRequest, CategoryUpdateRequest } from "@/types/api";

export const categoryService = {
  getCategory: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 20) => {
    const response = await request<ApiResponse<CategoryResponse[]>>(
      `/CategoryApi/GetCategory?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data;
  },
  
  getCategoryById: async (publicId: string) => {
    const response = await request<ApiResponse<CategoryResponse>>(`/CategoryApi/GetCategoryById/${publicId}`);
    return response.Data;
  },
  
  addCategory: async (data: CategoryInsertRequest) => {
    const response = await request<ApiResponse<CategoryResponse>>("/CategoryApi/AddCategory", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  editCategory: async (data: CategoryUpdateRequest) => {
    const response = await request<ApiResponse<CategoryResponse>>("/CategoryApi/EditCategory", {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  deleteCategory: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/CategoryApi/DeleteCategory/${publicId}`, {
      method: 'DELETE',
    });
    return response.Data;
  },
};
