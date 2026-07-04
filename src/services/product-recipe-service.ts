import { request } from "@/lib/api-client";
import { 
  ApiResponse, 
  ProductDropdownResponse, 
  ProductRecipeRequest, 
  ProductRecipeResponse 
} from "@/types/api";

export const productRecipeService = {
  getProductDropdown: async (productType?: string) => {
    const query = productType ? `?productType=${productType}` : '';
    const response = await request<ApiResponse<ProductDropdownResponse[]>>(`/ProductRecipeApi/GetProductDropdown${query}`);
    return response.Data;
  },

  getRecipe: async (finishProductPublicId: string) => {
    const response = await request<ApiResponse<ProductRecipeResponse[]>>(`/ProductRecipeApi/GetRecipe/${finishProductPublicId}`);
    return response.Data;
  },

  saveRecipe: async (data: ProductRecipeRequest) => {
    const response = await request<ApiResponse<any>>("/ProductRecipeApi/SaveRecipe", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.Data;
  },

  deleteRecipe: async (finishProductPublicId: string) => {
    const response = await request<ApiResponse<any>>(`/ProductRecipeApi/DeleteRecipe/${finishProductPublicId}`, {
      method: 'DELETE',
    });
    return response.Data;
  }
};
