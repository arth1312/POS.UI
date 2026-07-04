import { request } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";

export interface SettingsMaster {
  SettingId: number;
  SettingKey: string;
  SettingValue: string;
  SettingGroup?: string;
  Description?: string;
  UpdatedAt?: string;
  UpdatedBy?: string;
}

export interface UpdateSettingRequest {
  SettingKey: string;
  SettingValue: string;
  UpdatedBy?: string;
}

export const settingsService = {
  getSettings: (settingKey: string = ""): Promise<ApiResponse<SettingsMaster[]>> => {
    const url = settingKey 
      ? `/SettingsApi/GetSettings?settingKey=${encodeURIComponent(settingKey)}` 
      : `/SettingsApi/GetSettings`;
    return request<ApiResponse<SettingsMaster[]>>(url, {
      method: "GET",
    });
  },

  updateSetting: (data: UpdateSettingRequest): Promise<ApiResponse<any>> => {
    return request<ApiResponse<any>>("/SettingsApi/UpdateSetting", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }
};
