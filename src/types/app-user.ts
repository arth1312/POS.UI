export interface AppUser {
  Id: number;
  FullName: string;
  Email: string;
  PhoneNumber: string;
  ProfileImage: string;
  RoleName: string;
  Address: string;
  IsActive: boolean;
  CreatedAt: string;
  UpdatedAt: string | null;
}

export interface UserAccess {
  Id: number;
  UserId: number;
  FullName: string;
  RoleName: string;
  CanDashboard: boolean;
  CanReports: boolean;
  CanInventory: boolean;
  CanOrders: boolean;
  CanCustomers: boolean;
  CanSettings: boolean;
  CreatedAt: string;
}

export interface UserInsertRequest {
  full_name: string;
  email: string;
  phone_number: string;
  profile_image: string;
  role_name: string;
  address: string;
  is_active: boolean;
}

export interface UserUpdateRequest extends UserInsertRequest {
  id: number;
}

export interface UserAccessUpdateRequest {
  user_id: number;
  can_dashboard: boolean;
  can_reports: boolean;
  can_inventory: boolean;
  can_orders: boolean;
  can_customers: boolean;
  can_settings: boolean;
}
