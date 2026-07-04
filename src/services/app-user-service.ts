import { request } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";
import { AppUser, UserAccess, UserInsertRequest, UserUpdateRequest, UserAccessUpdateRequest } from "@/types/app-user";

export const appUserService = {
  insertUser: (data: UserInsertRequest): Promise<ApiResponse<string>> => {
    return request<ApiResponse<string>>("/AppUserApi/InsertUser", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getUserProfile: (id: number): Promise<ApiResponse<AppUser>> => {
    return request<ApiResponse<AppUser>>(`/AppUserApi/GetUserProfile/${id}`, {
      method: "GET",
    });
  },

  updateUserProfile: (data: UserUpdateRequest): Promise<ApiResponse<string>> => {
    return request<ApiResponse<string>>("/AppUserApi/UpdateUserProfile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  getAllUsers: (): Promise<ApiResponse<AppUser[]>> => {
    return request<ApiResponse<AppUser[]>>("/AppUserApi/GetAllUsers", {
      method: "GET",
    });
  },

  deleteUser: (id: number): Promise<ApiResponse<string>> => {
    return request<ApiResponse<string>>(`/AppUserApi/DeleteUser/${id}`, {
      method: "DELETE",
    });
  },

  getUserAccess: (userId: number): Promise<ApiResponse<UserAccess[]>> => {
    return request<ApiResponse<UserAccess[]>>(`/AppUserApi/GetUserAccess/${userId}`, {
      method: "GET",
    });
  },

  updateUserAccess: (data: UserAccessUpdateRequest): Promise<ApiResponse<string>> => {
    return request<ApiResponse<string>>("/AppUserApi/UpdateUserAccess", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  getAllUserAccess: (): Promise<ApiResponse<UserAccess[]>> => {
    return request<ApiResponse<UserAccess[]>>("/AppUserApi/GetAllUserAccess", {
      method: "GET",
    });
  },

  uploadProfileImage: (file: File): Promise<ApiResponse<string>> => {
    const formData = new FormData();
    formData.append("file", file);
    return request<ApiResponse<string>>("/AppUserApi/UploadProfileImage", {
      method: "POST",
      body: formData,
    });
  },
};

