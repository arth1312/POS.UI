import { request } from "@/lib/api-client";
import { 
  OrderMasterResponse, 
  OrderMasterInsertRequest, 
  OrderMasterUpdateRequest,
  OrderDetailResponse,
  OrderDetailInsertRequest,
  OrderDetailUpdateRequest,
  OrderPaymentResponse,
  OrderPaymentInsertRequest,
  OrderPaymentUpdateRequest,
  ApiResponse
} from "@/types/api";

export const orderService = {
  // ==========================================
  // OrderMaster APIs
  // ==========================================
  getOrders: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 100) => {
    const response = await request<ApiResponse<OrderMasterResponse[]>>(
      `/OrderMasterApi/GetOrderMaster?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data || [];
  },

  getOrderById: async (publicId: string) => {
    const response = await request<ApiResponse<OrderMasterResponse>>(
      `/OrderMasterApi/GetOrderMasterById/${publicId}`
    );
    return response.Data;
  },

  createOrder: async (data: OrderMasterInsertRequest) => {
    const response = await request<ApiResponse<OrderMasterResponse>>(
      "/OrderMasterApi/AddOrderMaster",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
    return response.Data;
  },

  updateOrder: async (data: OrderMasterUpdateRequest) => {
    const response = await request<ApiResponse<OrderMasterResponse>>(
      "/OrderMasterApi/EditOrderMaster",
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
    return response.Data;
  },

  deleteOrder: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(
      `/OrderMasterApi/DeleteOrderMaster/${publicId}`,
      {
        method: "DELETE",
      }
    );
    return response;
  },

  updateDeliveryStatus: async (publicId: string, status: string, updatedBy: string = "Admin") => {
    const response = await request<ApiResponse<any>>(
      `/OrderMasterApi/UpdateDeliveryStatus`,
      {
        method: "PUT",
        body: JSON.stringify({
          PublicId: publicId,
          Status: status,
          UpdatedBy: updatedBy
        }),
      }
    );
    return response;
  },

  // ==========================================
  // OrderDetail APIs
  // ==========================================
  getOrderDetails: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 100) => {
    const response = await request<ApiResponse<OrderDetailResponse[]>>(
      `/OrderDetailApi/GetOrderDetail?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data || [];
  },

  getOrderDetailById: async (publicId: string) => {
    const response = await request<ApiResponse<OrderDetailResponse>>(
      `/OrderDetailApi/GetOrderDetailById/${publicId}`
    );
    return response.Data;
  },

  createOrderDetail: async (data: OrderDetailInsertRequest) => {
    const response = await request<ApiResponse<OrderDetailResponse>>(
      "/OrderDetailApi/AddOrderDetail",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
    return response.Data;
  },

  updateOrderDetail: async (data: OrderDetailUpdateRequest) => {
    const response = await request<ApiResponse<OrderDetailResponse>>(
      "/OrderDetailApi/EditOrderDetail",
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
    return response.Data;
  },

  updateKitchenStatus: async (data: { PublicId: string, KitchenStatus: string, UpdatedBy: string }) => {
    const response = await request<ApiResponse<any>>(
      "/OrderDetailApi/UpdateKitchenStatus",
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
    return response.Data;
  },

  deleteOrderDetail: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(
      `/OrderDetailApi/DeleteOrderDetail/${publicId}`,
      {
        method: "DELETE",
      }
    );
    return response.Data;
  },

  // ==========================================
  // OrderPayment APIs
  // ==========================================
  getOrderPayments: async (searchText: string = "", pageNumber: number = 1, pageSize: number = 100) => {
    const response = await request<ApiResponse<OrderPaymentResponse[]>>(
      `/OrderPaymentApi/GetOrderPayment?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data || [];
  },

  getOrderPaymentById: async (publicId: string) => {
    const response = await request<ApiResponse<OrderPaymentResponse>>(
      `/OrderPaymentApi/GetOrderPaymentById/${publicId}`
    );
    return response.Data;
  },

  createOrderPayment: async (data: OrderPaymentInsertRequest) => {
    const response = await request<ApiResponse<OrderPaymentResponse>>(
      "/OrderPaymentApi/AddOrderPayment",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
    return response.Data;
  },

  updateOrderPayment: async (data: OrderPaymentUpdateRequest) => {
    const response = await request<ApiResponse<OrderPaymentResponse>>(
      "/OrderPaymentApi/EditOrderPayment",
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
    return response.Data;
  },

  deleteOrderPayment: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(
      `/OrderPaymentApi/DeleteOrderPayment/${publicId}`,
      {
        method: "DELETE",
      }
    );
    return response.Data;
  },

  processPayment: async (data: { OrderId: number, PaymentMethodId: number, Amount: number, TransactionStatus: string, CreatedBy: string }) => {
    const response = await request<ApiResponse<any>>(
      "/OrderPaymentApi/ProcessPayment",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
    return response;
  },

  getOrderTracker: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(
      `/OrderMasterApi/GetOrderTracker/${publicId}`
    );
    return response.Data;
  },

  getByTrackingNumber: async (trackingNumber: string) => {
    const response = await request<ApiResponse<any>>(
      `/OrderMasterApi/GetByTrackingNumber/${trackingNumber}`
    );
    return response.Data;
  }
};
