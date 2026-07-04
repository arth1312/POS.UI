import { request } from "@/lib/api-client";

export interface OrderRefundInsertRequest {
    orderId: number;
    refundAmount: number;
    refundMethodId: number;
    reason: string;
    approvedBy: string;
    createdBy: string;
}

export interface OrderRefundListRequest {
    searchText?: string;
    pageNumber: number;
    pageSize: number;
    startDate?: string;
    endDate?: string;
}

export const orderRefundService = {
    createRefund: async (data: OrderRefundInsertRequest) => {
        try {
            const response = await request<any>("/OrderRefund/create", {
                method: "POST",
                body: JSON.stringify(data)
            });
            return response;
        } catch (error) {
            console.error("Error creating refund:", error);
            throw error;
        }
    },

    getOrderRefunds: async (orderId: number) => {
        try {
            const response = await request<any>(`/OrderRefund/${orderId}`);
            return response;
        } catch (error) {
            console.error("Error fetching order refunds:", error);
            throw error;
        }
    },

    getRefundList: async (params: OrderRefundListRequest) => {
        try {
            const query = new URLSearchParams();
            if (params.searchText) query.append("searchText", params.searchText);
            query.append("pageNumber", params.pageNumber.toString());
            query.append("pageSize", params.pageSize.toString());
            if (params.startDate) query.append("startDate", params.startDate);
            if (params.endDate) query.append("endDate", params.endDate);

            const response = await request<any>(`/OrderRefund/list?${query.toString()}`);
            return response;
        } catch (error) {
            console.error("Error fetching refund list:", error);
            throw error;
        }
    }
};
