import { request } from "@/lib/api-client";
import { 
  HoldOrderResponse, 
  HoldOrderInsertRequest, 
  HoldOrderUpdateRequest,
  HoldOrderDetailResponse,
  HoldOrderDetailInsertRequest,
  HoldOrderDetailUpdateRequest,
  ApiResponse
} from "@/types/api";

export const holdOrderService = {
  // ==========================================
  // HoldOrder APIs
  // ==========================================
  getHoldOrders: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 100) => {
    const response = await request<ApiResponse<HoldOrderResponse[]>>(
      `/HoldOrderApi/GetHoldOrder?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data || (response as any).data || [];
  },

  getHoldOrderById: async (publicId: string) => {
    const response = await request<ApiResponse<HoldOrderResponse>>(
      `/HoldOrderApi/GetHoldOrderById/${publicId}`
    );
    return response.Data || (response as any).data;
  },

  createHoldOrder: async (data: HoldOrderInsertRequest) => {
    const response = await request<ApiResponse<HoldOrderResponse>>(
      "/HoldOrderApi/AddHoldOrder",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
    return response.Data || (response as any).data;
  },

  updateHoldOrder: async (data: HoldOrderUpdateRequest) => {
    const response = await request<ApiResponse<HoldOrderResponse>>(
      "/HoldOrderApi/EditHoldOrder",
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
    return response.Data || (response as any).data;
  },

  deleteHoldOrder: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(
      `/HoldOrderApi/DeleteHoldOrder/${publicId}`,
      {
        method: "DELETE",
      }
    );
    return response;
  },

  // ==========================================
  // HoldOrderDetail APIs
  // ==========================================
  getHoldOrderDetails: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 100) => {
    const response = await request<ApiResponse<HoldOrderDetailResponse[]>>(
      `/HoldOrderDetailApi/GetHoldOrderDetail?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data || (response as any).data || [];
  },

  getHoldOrderDetailById: async (publicId: string) => {
    const response = await request<ApiResponse<HoldOrderDetailResponse>>(
      `/HoldOrderDetailApi/GetHoldOrderDetailById/${publicId}`
    );
    return response.Data || (response as any).data;
  },

  getHoldOrderDetailsByHoldOrderId: async (holdOrderId: number) => {
    // Depending on the API design, this might need an explicit endpoint,
    // but often we can just fetch all details and filter in UI for now,
    // or if the backend supports passing holdOrderId as search parameter.
    // Assuming backend GetHoldOrderDetail returns all details.
    // For now we'll fetch all and filter client side if no specific endpoint exists.
    const allDetails = await holdOrderService.getHoldOrderDetails();
    return allDetails.filter(d => d.HoldOrderId === holdOrderId);
  },

  createHoldOrderDetail: async (data: HoldOrderDetailInsertRequest) => {
    const response = await request<ApiResponse<HoldOrderDetailResponse>>(
      "/HoldOrderDetailApi/AddHoldOrderDetail",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
    return response.Data || (response as any).data;
  },

  updateHoldOrderDetail: async (data: HoldOrderDetailUpdateRequest) => {
    const response = await request<ApiResponse<HoldOrderDetailResponse>>(
      "/HoldOrderDetailApi/EditHoldOrderDetail",
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
    return response.Data || (response as any).data;
  },

  deleteHoldOrderDetail: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(
      `/HoldOrderDetailApi/DeleteHoldOrderDetail/${publicId}`,
      {
        method: "DELETE",
      }
    );
    return response.Data || (response as any).data;
  }
};
