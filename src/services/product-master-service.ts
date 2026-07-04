import { request } from "@/lib/api-client";
import { ProductMasterResponse, ApiResponse, ProductMasterInsertRequest, ProductMasterUpdateRequest } from "@/types/api";

export const productMasterService = {
  getProducts: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 20) => {
    const response = await request<ApiResponse<ProductMasterResponse[]>>(
      `/ProductMasterApi/GetProducts?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data;
  },
  
  getProductById: async (publicId: string) => {
    const response = await request<ApiResponse<ProductMasterResponse>>(`/ProductMasterApi/GetProductById/${publicId}`);
    return response.Data;
  },
  
  addProduct: async (data: ProductMasterInsertRequest) => {
    const response = await request<ApiResponse<ProductMasterResponse>>("/ProductMasterApi/AddProduct", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  editProduct: async (data: ProductMasterUpdateRequest) => {
    const response = await request<ApiResponse<ProductMasterResponse>>("/ProductMasterApi/EditProduct", {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  deleteProduct: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/ProductMasterApi/DeleteProduct/${publicId}`, {
      method: 'DELETE',
    });
    return response.Data;
  }
};
