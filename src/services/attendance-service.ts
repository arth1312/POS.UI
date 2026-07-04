import { request } from "@/lib/api-client";
import { AttendanceResponse, ApiResponse, AttendanceInsertRequest, AttendanceUpdateRequest } from "@/types/api";

export const attendanceService = {
  getAttendance: async (searchText: string = "", filterDate: string = "", pageNumber: number = 1, pageSize: number = 20, sortBy: string = "LogDate", sortOrder: string = "DESC") => {
    const response = await request<ApiResponse<AttendanceResponse[]>>(
      `/AttendanceApi/GetAttendance?searchText=${encodeURIComponent(searchText)}&filterDate=${encodeURIComponent(filterDate)}&pageNumber=${pageNumber}&pageSize=${pageSize}&sortBy=${encodeURIComponent(sortBy)}&sortOrder=${encodeURIComponent(sortOrder)}`
    );
    return response.Data;
  },
  
  getAttendanceById: async (publicId: string) => {
    const response = await request<ApiResponse<AttendanceResponse>>(`/AttendanceApi/GetAttendanceById/${publicId}`);
    return response.Data;
  },
  
  addAttendance: async (data: AttendanceInsertRequest) => {
    const response = await request<ApiResponse<AttendanceResponse>>("/AttendanceApi/AddAttendance", {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  editAttendance: async (data: AttendanceUpdateRequest) => {
    const response = await request<ApiResponse<AttendanceResponse>>("/AttendanceApi/EditAttendance", {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.Data;
  },
    
  deleteAttendance: async (publicId: string) => {
    const response = await request<ApiResponse<any>>(`/AttendanceApi/DeleteAttendance/${publicId}`, {
      method: 'DELETE',
    });
    return response.Data;
  },
};
