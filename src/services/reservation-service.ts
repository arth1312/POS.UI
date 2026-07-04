import { request } from "@/lib/api-client";
import { 
  ApiResponse, 
  FloorMasterResponse, 
  TableMasterResponse, 
  CustomerMasterResponse, 
  ReservationMasterResponse,
  ReservationMasterInsertRequest,
  ReservationMasterUpdateRequest,
  CustomerMasterInsertRequest
} from "@/types/api";

export const reservationService = {
  // Floor Master
  getFloors: async (searchText = "", pageNumber = 1, pageSize = 100) => {
    const response = await request<ApiResponse<FloorMasterResponse[]>>(
      `/FloorMasterApi/GetFloorMaster?searchText=${encodeURIComponent(searchText)}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data || [];
  },

  addFloor: async (floorData: any) => {
    const payload = {
      FloorMaster: floorData
    };
    const res = await request<ApiResponse<any>>("/FloorMasterApi/AddFloorMaster", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.Data;
  },

  updateFloor: async (publicId: string, floorData: any) => {
    const payload = {
      PublicId: publicId,
      FloorMaster: floorData
    };
    const res = await request<ApiResponse<any>>("/FloorMasterApi/EditFloorMaster", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.Data;
  },

  deleteFloor: async (publicId: string) => {
    const res = await request<ApiResponse<any>>(`/FloorMasterApi/DeleteFloorMaster/${publicId}`, {
      method: "DELETE",
    });
    return res.Data;
  },

  // Table Master
  getTables: async (searchText = "", pageNumber = 1, pageSize = 100) => {
    const res = await request<ApiResponse<TableMasterResponse[]>>(`/TableMasterApi/GetTableMaster?searchText=${searchText}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
    return res.Data || [];
  },

  updateTable: async (publicId: string, tableData: any) => {
    const payload = {
      PublicId: publicId,
      TableMaster: tableData
    };
    const res = await request<ApiResponse<any>>("/TableMasterApi/EditTableMaster", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.Data;
  },

  addTable: async (tableData: any) => {
    const payload = {
      TableMaster: tableData
    };
    const res = await request<ApiResponse<any>>("/TableMasterApi/AddTableMaster", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.Data;
  },

  deleteTable: async (publicId: string) => {
    const res = await request<ApiResponse<any>>(`/TableMasterApi/DeleteTableMaster/${publicId}`, {
      method: "DELETE",
    });
    return res.Data;
  },

  // Customer Master
  getCustomers: async (searchText = "", pageNumber = 1, pageSize = 100) => {
    const response = await request<ApiResponse<CustomerMasterResponse[]>>(
      `/CustomerMasterApi/GetCustomerMaster?searchText=${encodeURIComponent(searchText)}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data || [];
  },

  // Payment Method Master
  getPaymentMethods: async (searchText = "", pageNumber = 1, pageSize = 100) => {
    const response = await request<ApiResponse<any[]>>(
      `/PaymentMethodMasterApi/GetPaymentMethodMaster?searchText=${encodeURIComponent(searchText)}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data || [];
  },

  addCustomer: async (customerData: Partial<CustomerMasterResponse>) => {
    const payload: CustomerMasterInsertRequest = {
      CustomerMaster: {
        PublicId: "00000000-0000-0000-0000-000000000000",
        Title: customerData.Title || "Mr",
        FirstName: customerData.FirstName || "",
        LastName: customerData.LastName || "",
        PhoneNumber: customerData.PhoneNumber || "",
        Email: customerData.Email || "",
        CreatedBy: "Admin"
      }
    };
    const response = await request<ApiResponse<CustomerMasterResponse>>(
      "/CustomerMasterApi/AddCustomerMaster",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }
    );
    return response.Data;
  },

  updateCustomer: async (publicId: string, customerData: Partial<CustomerMasterResponse>) => {
    const payload = {
      PublicId: publicId,
      CustomerMaster: {
        PublicId: publicId,
        Title: customerData.Title || "Mr",
        FirstName: customerData.FirstName || "",
        LastName: customerData.LastName || "",
        PhoneNumber: customerData.PhoneNumber || "",
        Email: customerData.Email || "",
        UpdatedBy: "Admin"
      }
    };
    const response = await request<ApiResponse<CustomerMasterResponse>>(
      "/CustomerMasterApi/EditCustomerMaster",
      {
        method: "PUT",
        body: JSON.stringify(payload)
      }
    );
    return response.Data;
  },

  // Reservation Master
  getReservations: async (searchText = "", reservationDate = "", pageNumber = 1, pageSize = 100) => {
    const response = await request<ApiResponse<ReservationMasterResponse[]>>(
      `/ReservationMasterApi/GetReservationMaster?searchText=${encodeURIComponent(searchText)}&reservationDate=${encodeURIComponent(reservationDate)}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data || [];
  },

  addReservation: async (reservationData: Partial<ReservationMasterResponse>) => {
    const payload: ReservationMasterInsertRequest = {
      ReservationMaster: {
        PublicId: "00000000-0000-0000-0000-000000000000",
        CustomerId: reservationData.CustomerId,
        TableId: reservationData.TableId,
        ReservationDate: reservationData.ReservationDate,
        ReservationTime: reservationData.ReservationTime || "",
        PaxCount: reservationData.PaxCount || 1,
        DepositAmount: reservationData.DepositAmount || 0,
        Status: reservationData.Status || "Pending",
        CustomerNote: reservationData.CustomerNote || "",
        CreatedBy: "Admin"
      }
    };
    const response = await request<ApiResponse<ReservationMasterResponse>>(
      "/ReservationMasterApi/AddReservationMaster",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }
    );
    return response.Data;
  },

  updateReservation: async (publicId: string, reservationData: Partial<ReservationMasterResponse>) => {
    const payload: ReservationMasterUpdateRequest = {
      PublicId: publicId,
      ReservationMaster: {
        PublicId: publicId,
        CustomerId: reservationData.CustomerId,
        TableId: reservationData.TableId,
        ReservationDate: reservationData.ReservationDate,
        ReservationTime: reservationData.ReservationTime || "",
        PaxCount: reservationData.PaxCount || 1,
        DepositAmount: reservationData.DepositAmount || 0,
        Status: reservationData.Status || "Pending",
        CustomerNote: reservationData.CustomerNote || "",
        UpdatedBy: "Admin"
      }
    };
    const response = await request<ApiResponse<ReservationMasterResponse>>(
      "/ReservationMasterApi/EditReservationMaster",
      {
        method: "PUT",
        body: JSON.stringify(payload)
      }
    );
    return response.Data;
  },

  deleteReservation: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(
      `/ReservationMasterApi/DeleteReservationMaster/${publicId}`,
      {
        method: "DELETE"
      }
    );
    return response.Data;
  },

  addPayment: async (paymentData: { ReservationId: number; PaymentMethodId: number; PaymentAmount: number; CardHolderName?: string; CardNumber?: string }) => {
    const payload = {
      PaymentMaster: {
        PublicId: "00000000-0000-0000-0000-000000000000",
        ReservationId: paymentData.ReservationId,
        PaymentMethodId: paymentData.PaymentMethodId,
        CardHolderName: paymentData.CardHolderName || "Guest",
        CardNumber: paymentData.CardNumber || "",
        PaymentAmount: paymentData.PaymentAmount,
        CreatedBy: "Admin"
      }
    };
    const response = await request<ApiResponse<any>>(
      "/PaymentMasterApi/AddPaymentMaster",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }
    );
    return response.Data;
  },

  updatePayment: async (publicId: string, paymentData: { ReservationId: number; PaymentMethodId: number; PaymentAmount: number; CardHolderName?: string; CardNumber?: string }) => {
    const payload = {
      PublicId: publicId,
      PaymentMaster: {
        PublicId: publicId,
        ReservationId: paymentData.ReservationId,
        PaymentMethodId: paymentData.PaymentMethodId,
        CardHolderName: paymentData.CardHolderName || "Guest",
        CardNumber: paymentData.CardNumber || "",
        PaymentAmount: paymentData.PaymentAmount,
        UpdatedBy: "Admin"
      }
    };
    const response = await request<ApiResponse<any>>(
      "/PaymentMasterApi/EditPaymentMaster",
      {
        method: "PUT",
        body: JSON.stringify(payload)
      }
    );
    return response.Data;
  },

  getPayments: async (searchText = "", pageNumber = 1, pageSize = 100) => {
    const response = await request<ApiResponse<any[]>>(
      `/PaymentMasterApi/GetPaymentMaster?searchText=${encodeURIComponent(searchText)}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.Data || [];
  },

  sendReminders: async () => {
    const response = await request<ApiResponse<any>>(
      "/ReservationMasterApi/SendReminders",
      {
        method: "POST"
      }
    );
    return response;
  }
};
