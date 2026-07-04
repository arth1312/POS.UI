import { request } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";

export interface NotificationDto {
  NotificationId: number;
  Title: string;
  Message: string;
  NotificationType: string;
  ReferenceId?: number;
  ReferenceTable?: string;
  IsRead: boolean;
  CreatedAt: string;
}

export interface UnreadNotificationCountDto {
  UnreadCount: number;
}

export const notificationService = {
  insertNotification: (data: any): Promise<ApiResponse<string>> => {
    return request<ApiResponse<string>>("/NotificationApi/InsertNotification", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getNotifications: (userId: number): Promise<ApiResponse<NotificationDto[]>> => {
    return request<ApiResponse<NotificationDto[]>>(`/NotificationApi/GetNotifications/${userId}`, {
      method: "GET",
    });
  },

  markAllAsRead: (userId: number): Promise<ApiResponse<string>> => {
    return request<ApiResponse<string>>(`/NotificationApi/MarkAllAsRead/${userId}`, {
      method: "PUT",
    });
  },

  deleteNotification: (notificationId: number): Promise<ApiResponse<string>> => {
    return request<ApiResponse<string>>(`/NotificationApi/DeleteNotification/${notificationId}`, {
      method: "DELETE",
    });
  },

  getUnreadCount: (userId: number): Promise<ApiResponse<UnreadNotificationCountDto>> => {
    return request<ApiResponse<UnreadNotificationCountDto>>(`/NotificationApi/GetUnreadCount/${userId}`, {
      method: "GET",
    });
  },

  softDeleteOldNotifications: (daysOld: number = 30): Promise<ApiResponse<string>> => {
    return request<ApiResponse<string>>(`/NotificationApi/SoftDeleteOldNotifications`, {
      method: "POST",
      body: JSON.stringify({ days_old: daysOld }),
    });
  },
};
