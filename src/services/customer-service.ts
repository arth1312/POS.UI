import { request } from "@/lib/api-client";
import { 
  ApiResponse, 
  CustomerMasterResponse, 
  CustomerMasterInsertRequest, 
  CustomerMasterUpdateRequest 
} from "@/types/api";

export const customerService = {
  getCustomers: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 20) => {
    const response = await request<ApiResponse<CustomerMasterResponse[]>>(
      `/CustomerMasterApi/GetCustomerMaster?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data;
  },
  
  getCustomerById: async (publicId: string) => {
    const response = await request<ApiResponse<CustomerMasterResponse>>(`/CustomerMasterApi/GetCustomerMasterById/${publicId}`);
    return response.Data;
  },
  
  addCustomer: async (data: CustomerMasterInsertRequest) => {
    const response = await request<ApiResponse<CustomerMasterResponse>>("/CustomerMasterApi/AddCustomerMaster", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  editCustomer: async (data: CustomerMasterUpdateRequest) => {
    const response = await request<ApiResponse<CustomerMasterResponse>>("/CustomerMasterApi/EditCustomerMaster", {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  deleteCustomer: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/CustomerMasterApi/DeleteCustomerMaster/${publicId}`, {
      method: 'DELETE',
    });
    return response.Data;
  },
};
