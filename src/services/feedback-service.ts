import { request } from "@/lib/api-client";
import { ApiResponse, FeedbackRequest, FeedbackResponse, FeedbackSummaryResponse } from "@/types/api";

export const feedbackService = {
  insertFeedback: async (data: FeedbackRequest) => {
    const response = await request<ApiResponse<FeedbackResponse>>("/FeedbackApi/InsertFeedback", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response;
  },

  getAllFeedback: async (pageNumber: number = 1, pageSize: number = 10) => {
    const response = await request<ApiResponse<FeedbackResponse[]>>(`/FeedbackApi/GetAllFeedback?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    return { data: response.Data, totalCount: response.TotalRecords || 0 };
  },

  getFeedbackByCustomer: async (customerId: number) => {
    const response = await request<ApiResponse<FeedbackResponse[]>>(`/FeedbackApi/GetFeedbackByCustomer/${customerId}`);
    return response.Data;
  },

  getFeedbackSummary: async () => {
    const response = await request<ApiResponse<FeedbackSummaryResponse>>("/FeedbackApi/GetFeedbackSummary");
    return response.Data;
  },

  getTopPositiveReviews: async () => {
    const response = await request<ApiResponse<FeedbackResponse[]>>("/FeedbackApi/GetTopPositiveReviews");
    return response.Data;
  },

  deleteFeedback: async (feedbackId: number) => {
    const response = await request<ApiResponse<any>>(`/FeedbackApi/DeleteFeedback/${feedbackId}`, {
      method: 'DELETE',
    });
    return response.Data;
  }
};
