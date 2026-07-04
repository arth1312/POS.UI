import { request } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";

export interface TaxOverrideLogResponse {
  OverrideId: number;
  PublicId: string;
  OrderId: number;
  OriginalTaxRate: number;
  OverrideTaxRate: number;
  OriginalTaxAmount: number;
  OverrideTaxAmount: number;
  Reason: string;
  ApprovedBy: number;
  ApprovedByName?: string;
  ApprovalDate: string;
  CreatedAt: string;
  CreatedBy?: string;
}

export interface TaxOverrideInsertRequest {
  OrderId: number;
  OriginalTaxRate: number;
  OverrideTaxRate: number;
  OriginalTaxAmount: number;
  OverrideTaxAmount: number;
  Reason: string;
  ApprovedBy: number;
  CreatedBy?: string;
}

export interface VerifyPinResponse {
  StaffID: number;
  FullName: string;
  RoleId: number;
}

export const taxOverrideService = {
  getOverrideLogs: (orderId?: number): Promise<ApiResponse<TaxOverrideLogResponse[]>> => {
    const url = orderId
      ? `/TaxOverrideApi/GetOverrideLogs?orderId=${orderId}`
      : `/TaxOverrideApi/GetOverrideLogs`;
    return request<ApiResponse<TaxOverrideLogResponse[]>>(url, { method: "GET" });
  },

  insertOverrideLog: (data: TaxOverrideInsertRequest): Promise<ApiResponse<any>> => {
    return request<ApiResponse<any>>("/TaxOverrideApi/AddOverrideLog", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  verifyManagerPin: (pin: string): Promise<ApiResponse<VerifyPinResponse>> => {
    return request<ApiResponse<VerifyPinResponse>>("/TaxOverrideApi/VerifyManagerPin", {
      method: "POST",
      body: JSON.stringify({ Pin: pin }),
    });
  },
};
