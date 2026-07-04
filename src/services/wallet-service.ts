import { request } from "@/lib/api-client";
import { 
  ApiResponse, 
  ProcessWalletTransactionRequest, 
  WalletBalanceDataResponse,
  DeleteWalletTransactionRequest
} from "@/types/api";

export const walletService = {
  processTransaction: async (data: ProcessWalletTransactionRequest) => {
    const response = await request<ApiResponse<any>>("/WalletApi/ProcessTransaction", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response;
  },

  getBalance: async (publicId: string, pageNumber: number = 1, pageSize: number = 25) => {
    const response = await request<ApiResponse<WalletBalanceDataResponse>>(`/WalletApi/GetBalance/${publicId}?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    return response;
  },

  deleteTransaction: async (data: DeleteWalletTransactionRequest) => {
    const response = await request<ApiResponse<any>>("/WalletApi/DeleteTransaction", {
      method: 'DELETE',
      body: JSON.stringify(data),
    });
    return response;
  }
};
