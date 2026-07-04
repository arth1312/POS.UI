export interface ApiResponse<T> {
  Data: T;
  Message?: string;
  Success: boolean;
  StatusCode?: number;
  TotalRecords?: number;
  Summary?: any;
}

export interface StaffRequest {
  StaffID?: number;
  PublicId: string;
  FullName: string;
  Email: string;
  PhoneNumber: string;
  RoleID: number;
  Salary: number;
  DateOfBirth: string;
  Address: string;
  ShiftStartTime: string;
  ShiftEndTime: string;
  ProfileImage?: string;
  AdditionalDetails?: string;
  RoleName?: string; // Often included in responses
  CreatedAt?: string;
  UpdatedAt?: string;
  IsDeleted?: boolean;
  PIN?: string;
}

export interface StaffResponse extends StaffRequest {}

export interface StaffInsertRequest {
  Staff: Partial<StaffRequest>;
  ImagePath?: string;
  FileItems?: any[];
}

export interface StaffUpdateRequest {
  PublicId: string;
  Staff: Partial<StaffRequest>;
  ImagePath?: string;
  FileItems?: any[];
}

export interface AttendanceRequest {
  AttendanceID?: number;
  PublicId: string;
  StaffID: number;
  LogDate: string;
  AttendanceStatus: 'Present' | 'Absent' | 'Half Shift' | 'Leave';
  StaffName?: string; // For display
  RoleName?: string;
  ShiftStartTime?: string;
  ShiftEndTime?: string;
  ProfileImage?: string;
  CreatedAt?: string;
  UpdatedAt?: string;
  IsDeleted?: boolean;
}

export interface AttendanceResponse extends AttendanceRequest {}

export interface AttendanceInsertRequest {
  Attendance: Partial<AttendanceRequest>;
}

export interface AttendanceUpdateRequest {
  PublicId: string;
  Attendance: Partial<AttendanceRequest>;
}

export interface RolesRequest {
  PublicId: string;
  RoleName: string;
  CreatedAt?: string;
  UpdatedAt?: string;
  IsDeleted?: boolean;
}

export interface RolesResponse extends RolesRequest {
  RoleID?: number;
}

export interface RolesInsertRequest {
  Roles: Partial<RolesRequest>;
}

export interface RolesUpdateRequest {
  PublicId: string;
  Roles: Partial<RolesRequest>;
}

// Category
export interface CategoryRequest {
  PublicId: string;
  CategoryName: string;
  CategoryIcon?: string;
  Description?: string;
  CreatedBy?: string;
  CreatedDate?: string;
  UpdatedBy?: string;
  UpdatedDate?: string;
  IsDeleted?: boolean;
}
export interface CategoryResponse extends CategoryRequest {
  CategoryId?: number;
}
export interface CategoryInsertRequest {
  Category: Partial<CategoryRequest>;
  FileItems?: any[];
}
export interface CategoryUpdateRequest {
  PublicId: string;
  Category: Partial<CategoryRequest>;
  FileItems?: any[];
}

// Menus
export interface MenusRequest {
  PublicId: string;
  MenuName: string;
  Description?: string;
  CreatedBy?: string;
  CreatedDate?: string;
  UpdatedBy?: string;
  UpdatedDate?: string;
  IsDeleted?: boolean;
}
export interface MenusResponse extends MenusRequest {
  MenuId?: number;
}
export interface MenusInsertRequest {
  Menus: Partial<MenusRequest>;
}
export interface MenusUpdateRequest {
  PublicId: string;
  Menus: Partial<MenusRequest>;
}

// MenuItems
export interface MenuItemsRequest {
  PublicId: string;
  CategoryId: number;
  MenuId: number;
  ItemName: string;
  ItemDescription?: string;
  ItemCode?: string;
  Price: number;
  Stock: number;
  ProductImage?: string;
  AvailabilityStatus?: string;
  CreatedBy?: string;
  CreatedDate?: string;
  UpdatedBy?: string;
  UpdatedDate?: string;
  IsDeleted?: boolean;
}
export interface MenuItemsResponse extends MenuItemsRequest {
  ItemId?: number;
  CategoryName?: string;
  MenuName?: string;
}
export interface MenuItemsInsertRequest {
  MenuItems: Partial<MenuItemsRequest>;
  FileItems?: any[];
}
// MenuItemsUpdateRequest definitions...
export interface MenuItemsUpdateRequest {
  PublicId: string;
  MenuItems: Partial<MenuItemsRequest>;
  FileItems?: any[];
}

// Units
export interface UnitsRequest {
  PublicId: string;
  UnitName: string;
  Description?: string;
  CreatedBy?: string;
  CreatedDate?: string;
  UpdatedBy?: string;
  UpdatedDate?: string;
  IsDeleted?: boolean;
}
export interface UnitsResponse extends UnitsRequest {
  UnitID?: number;
}
export interface UnitsInsertRequest {
  Units: Partial<UnitsRequest>;
}
export interface UnitsUpdateRequest {
  PublicId: string;
  Units: Partial<UnitsRequest>;
}

// Inventory
export interface InventoryRequest {
  PublicId: string;
  MenuItemId?: number;
  ProductName: string;
  CategoryId?: number;
  UnitID?: number;
  Quantity?: number;
  StockStatus?: string;
  ProductStatus?: string;
  Price?: number;
  IsPerishable?: boolean;
  ProductImage?: string;
  Description?: string;
  CreatedBy?: string;
  CreatedDate?: string;
  UpdatedBy?: string;
  UpdatedDate?: string;
  IsDeleted?: boolean;
}
export interface InventoryResponse extends InventoryRequest {
  ProductID?: number;
  CategoryName?: string;
  UnitName?: string;
  ItemName?: string;
}
export interface InventoryInsertRequest {
  Inventory: Partial<InventoryRequest>;
  ImagePath?: string;
  FileItems?: any[];
}
export interface InventoryUpdateRequest {
  PublicID: string;
  Inventory: Partial<InventoryRequest>;
  ImagePath?: string;
  FileItems?: any[];
}

// FloorMaster
export interface FloorMasterRequest {
  PublicId: string;
  FloorName: string;
  CreatedAt?: string;
  CreatedBy?: string;
  UpdatedAt?: string;
  UpdatedBy?: string;
  IsDeleted?: boolean;
}
export interface FloorMasterResponse extends FloorMasterRequest {
  FloorId?: number;
}
export interface FloorMasterInsertRequest {
  FloorMaster: Partial<FloorMasterRequest>;
}
export interface FloorMasterUpdateRequest {
  PublicId: string;
  FloorMaster: Partial<FloorMasterRequest>;
}

// TableMaster
export interface TableMasterRequest {
  PublicId: string;
  FloorId?: number;
  TableNumber: string;
  Capacity?: number;
  Status: string;
  QRCodeUrl?: string;
  CreatedAt?: string;
  CreatedBy?: string;
  UpdatedAt?: string;
  UpdatedBy?: string;
  IsDeleted?: boolean;
}
export interface TableMasterResponse extends TableMasterRequest {
  TableId?: number;
}
export interface TableMasterInsertRequest {
  TableMaster: Partial<TableMasterRequest>;
}
export interface TableMasterUpdateRequest {
  PublicId: string;
  TableMaster: Partial<TableMasterRequest>;
}

// CustomerMaster
export interface CustomerMasterRequest {
  PublicId: string;
  Title?: string;
  FirstName: string;
  LastName: string;
  PhoneNumber: string;
  Email: string;
  CreatedAt?: string;
  CreatedBy?: string;
  UpdatedAt?: string;
  UpdatedBy?: string;
  IsDeleted?: boolean;
}
export interface CustomerMasterResponse extends CustomerMasterRequest {
  CustomerId?: number;
}
export interface CustomerMasterInsertRequest {
  CustomerMaster: Partial<CustomerMasterRequest>;
}
export interface CustomerMasterUpdateRequest {
  PublicId: string;
  CustomerMaster: Partial<CustomerMasterRequest>;
}

// ReservationMaster
export interface ReservationMasterRequest {
  PublicId: string;
  CustomerId?: number;
  TableId?: number;
  ReservationDate?: string;
  ReservationTime: string;
  PaxCount?: number;
  DepositAmount?: number;
  Status: string;
  CustomerNote?: string;
  CreatedAt?: string;
  CreatedBy?: string;
  UpdatedAt?: string;
  UpdatedBy?: string;
  IsDeleted?: boolean;
}
export interface ReservationMasterResponse extends ReservationMasterRequest {
  ReservationId?: number;
}
export interface ReservationMasterInsertRequest {
  ReservationMaster: Partial<ReservationMasterRequest>;
}
export interface ReservationMasterUpdateRequest {
  PublicId: string;
  ReservationMaster: Partial<ReservationMasterRequest>;
}

// ========================================================
// Order System Types
// ========================================================
export interface OrderMasterRequest {
  PublicId: string;
  TableId?: number;
  CustomerId?: number;
  StaffId?: number;
  OrderNumber: string;
  SubTotal?: number;
  TaxAmount?: number;
  DiscountAmount?: number;
  TipAmount?: number;
  TotalAmount?: number;
  PaymentStatus: string;
  Status: string;
  CustomerNote?: string;
  CreatedAt?: string;
  CreatedBy?: string;
  UpdatedAt?: string;
  UpdatedBy?: string;
  IsDeleted?: boolean;
  OrderType?: string;
}

export interface OrderMasterResponse extends OrderMasterRequest {
  OrderId?: number;
}

export interface OrderMasterInsertRequest {
  OrderMaster: Partial<OrderMasterRequest>;
}

export interface OrderMasterUpdateRequest {
  PublicId: string;
  OrderMaster: Partial<OrderMasterRequest>;
}

export interface OrderDetailRequest {
  PublicId: string;
  OrderId?: number;
  ItemId?: number;
  ComboId?: number;
  OrderComboGuid?: string;
  IsComboParent?: boolean;
  Quantity?: number;
  Price?: number;
  TotalAmount?: number;
  KitchenStatus: string;
  SpecialInstruction?: string;
  ImageType?: string;
  CreatedAt?: string;
  CreatedBy?: string;
  UpdatedAt?: string;
  UpdatedBy?: string;
  IsDeleted?: boolean;
}

export interface OrderDetailResponse extends OrderDetailRequest {
  OrderDetailId?: number;
}

export interface OrderDetailInsertRequest {
  OrderDetail: Partial<OrderDetailRequest>;
}

export interface OrderDetailUpdateRequest {
  PublicId: string;
  OrderDetail: Partial<OrderDetailRequest>;
}

export interface OrderPaymentRequest {
  PublicId: string;
  OrderId?: number;
  PaymentMethodId?: number;
  CardHolderName?: string;
  CardNumber?: string;
  AmountReceived?: number;
  ChangeReturned?: number;
  TransactionStatus: string;
  TransactionNumber?: string;
  CreatedAt?: string;
  CreatedBy?: string;
  UpdatedAt?: string;
  UpdatedBy?: string;
  IsDeleted?: boolean;
}

export interface OrderPaymentResponse extends OrderPaymentRequest {
  OrderPaymentId?: number;
}

export interface OrderPaymentInsertRequest {
  OrderPayment: Partial<OrderPaymentRequest>;
}

export interface OrderPaymentUpdateRequest {
  PublicId: string;
  OrderPayment: Partial<OrderPaymentRequest>;
}

export interface FeedbackRequest {
  OrderId: number;
  CustomerId: number;
  FoodRating: number;
  ServiceRating: number;
  AmbienceRating: number;
  Comments: string;
}

export interface FeedbackResponse {
  FeedbackId: number;
  PublicId: string;
  OrderId: number;
  CustomerId: number;
  CustomerName?: string;
  FoodRating: number;
  ServiceRating: number;
  AmbienceRating: number;
  Comments: string;
  CreatedAt: string;
}

export interface FeedbackSummaryResponse {
  TotalFeedbacks: number;
  AvgFoodRating: number;
  AvgServiceRating: number;
  AvgAmbienceRating: number;
}

export interface OrderTrackerResponse {
  OrderId: number;
  OrderPublicId: string;
  OrderNumber: string;
  CustomerId: number;
  Status: string;
  PaymentStatus: string;
  CustomerName: string;
  IsFeedbackSubmitted: boolean;
  TrackingNumber?: string;
  OrderType?: string;
  EstimatedAt?: string;
  DeliveredAt?: string;
}

// ========================================================
// Hold Order Types
// ========================================================
export interface HoldOrderRequest {
  PublicId: string;
  TableId?: number;
  CustomerId?: number;
  StaffId?: number;
  HoldReferenceNumber?: string;
  SubTotal?: number;
  TaxAmount?: number;
  DiscountAmount?: number;
  TotalAmount?: number;
  Status: string;
  CustomerNote?: string;
  CreatedAt?: string;
  CreatedBy?: string;
  UpdatedAt?: string;
  UpdatedBy?: string;
  IsDeleted?: boolean;
}

export interface HoldOrderResponse extends HoldOrderRequest {
  HoldOrderId?: number;
}

export interface HoldOrderInsertRequest {
  HoldOrder: Partial<HoldOrderRequest>;
}

export interface HoldOrderUpdateRequest {
  PublicId: string;
  HoldOrder: Partial<HoldOrderRequest>;
}

export interface HoldOrderDetailRequest {
  PublicId: string;
  HoldOrderId?: number;
  ItemId?: number;
  Quantity?: number;
  Price?: number;
  TotalAmount?: number;
  SpecialInstruction?: string;
  CreatedAt?: string;
  CreatedBy?: string;
  UpdatedAt?: string;
  UpdatedBy?: string;
  IsDeleted?: boolean;
}

export interface HoldOrderDetailResponse extends HoldOrderDetailRequest {
  HoldOrderDetailId?: number;
}

export interface HoldOrderDetailInsertRequest {
  OrderDetail: Partial<HoldOrderDetailRequest>;
}

export interface HoldOrderDetailUpdateRequest {
  PublicId: string;
  OrderDetail: Partial<HoldOrderDetailRequest>;
}

export interface ProcessWalletTransactionRequest {
  PublicId: string;
  TransactionType: string;
  Amount: number;
  Source: string;
  ReferenceId?: number;
  Notes?: string;
  CreatedBy: string;
}

export interface CustomerWalletBalanceResponse {
  WalletId: number;
  PublicId: string;
  CustomerId: number;
  CustomerName: string;
  Balance: number;
  CreatedAt: string;
  UpdatedAt?: string;
}

export interface WalletTransactionResponse {
  TransactionId: number;
  PublicId: string;
  TransactionType: string;
  Amount: number;
  Source: string;
  ReferenceId?: number;
  Notes?: string;
  CreatedAt: string;
  CreatedBy: string;
  TotalCount?: number;
}

export interface WalletBalanceDataResponse {
  BalanceInfo: CustomerWalletBalanceResponse;
  Transactions: WalletTransactionResponse[];
  TotalCount?: number;
}

export interface DeleteWalletTransactionRequest {
  PublicId: string;
  UpdatedBy: string;
}

// ComboMaster
export interface ComboMasterRequest {
  PublicId?: string;
  ComboName: string;
  Description?: string;
  FinalPrice: number;
  OriginalPrice?: number;
  DiscountAmount?: number;
  ProductImage?: string;
  IsActive?: boolean;
  CreatedBy?: string;
  CreatedAt?: string;
  UpdatedBy?: string;
  UpdatedAt?: string;
}

export interface ComboMasterResponse extends ComboMasterRequest {
  ComboId: number;
  PublicId: string;
  IsActive: boolean;
  IsDeleted: boolean;
  CreatedAt: string;
  TotalCount?: number;
}

export interface ComboMasterInsertRequest {
  ComboMaster: Partial<ComboMasterRequest>;
  FileItems?: any[];
}

export interface ComboMasterUpdateRequest {
  PublicId: string;
  ComboMaster: Partial<ComboMasterRequest>;
  FileItems?: any[];
}

// ComboDetail
export interface ComboDetailRequest {
  PublicId?: string;
  ComboId: number;
  ItemId: number;
  Quantity: number;
  CreatedBy?: string;
  CreatedAt?: string;
  UpdatedBy?: string;
  UpdatedAt?: string;
}

export interface ComboDetailResponse extends ComboDetailRequest {
  ComboDetailId: number;
  PublicId: string;
  ComboName?: string;
  ItemName?: string;
  IsDeleted: boolean;
  CreatedAt: string;
  TotalCount?: number;
}

export interface ComboDetailInsertRequest {
  ComboDetail: Partial<ComboDetailRequest>;
}

export interface ComboDetailUpdateRequest {
  PublicId: string;
  ComboDetail: Partial<ComboDetailRequest>;
}

// Product Recipe (BOM)
export interface ProductDropdownResponse {
  Id: number;
  PublicId?: string;
  Name: string;
  ProductType: string;
}

export interface ProductRecipeItem {
  RawMaterialID: number;
  Quantity: number;
  UnitID: number;
}

export interface ProductRecipeRequest {
  FinishProductPublicId: string;
  RawMaterials: ProductRecipeItem[];
}

export interface ProductRecipeResponse {
  RecipeID: number;
  RawMaterialID?: number;
  Quantity: number;
  UnitID?: number;
  RawMaterialName: string;
  UnitName: string;
}

// Product Master
export interface ProductMasterRequest {
  PublicId?: string;
  CategoryId?: number;
  MenuId?: number;
  ProductName?: string;
  ProductDescription?: string;
  ProductCode?: string;
  Price?: number;
  Stock?: number;
  ProductImage?: string;
  AvailabilityStatus?: string;
  ProductType?: string;
  IsMenu?: boolean;
  IsPerishable?: boolean;
  UnitId?: number;
  IsActive?: boolean;
  CreatedBy?: string;
  CreatedDate?: string;
  UpdatedBy?: string;
  UpdatedDate?: string;
  IsDeleted?: boolean;
}

export interface ProductMasterResponse {
  ProductId?: number;
  PublicId: string;
  CategoryId?: number;
  MenuId?: number;
  ProductName?: string;
  ProductDescription?: string;
  ProductCode?: string;
  Price?: number;
  Stock?: number;
  ProductImage?: string;
  AvailabilityStatus?: string;
  ProductType?: string;
  IsMenu?: boolean;
  IsPerishable?: boolean;
  UnitId?: number;
  IsActive?: boolean;
  CreatedBy?: string;
  CreatedDate?: string;
  UpdatedBy?: string;
  UpdatedDate?: string;
  CategoryName?: string;
  MenuName?: string;
  IsDeleted?: boolean;
}

export interface ProductMasterInsertRequest {
  ProductMaster: ProductMasterRequest;
  FileItems?: any[];
}

export interface ProductMasterUpdateRequest {
  PublicId: string;
  ProductMaster: ProductMasterRequest;
  FileItems?: any[];
}

// RawMaterial
export interface RawMaterialRequest {
  PublicId?: string;
  CategoryId?: number;
  MenuId?: number;
  RawMaterialName?: string;
  RawMaterialDescription?: string;
  RawMaterialCode?: string;
  Price?: number;
  Stock?: number;
  ProductImage?: string;
  IsMenu?: boolean;
  AvailabilityStatus?: string;
  FinishProductId?: number;
  UnitId?: number;
  CreatedBy?: string;
  CreatedDate?: string;
  UpdatedBy?: string;
  UpdatedDate?: string;
  IsDeleted?: boolean;
}

export interface RawMaterialResponse {
  RawMaterialId?: number;
  PublicId: string;
  CategoryId?: number;
  MenuId?: number;
  RawMaterialName?: string;
  RawMaterialDescription?: string;
  RawMaterialCode?: string;
  Price?: number;
  Stock?: number;
  ProductImage?: string;
  IsMenu?: boolean;
  AvailabilityStatus?: string;
  FinishProductId?: number;
  UnitId?: number;
  CreatedBy?: string;
  CreatedDate?: string;
  UpdatedBy?: string;
  UpdatedDate?: string;
  CategoryName?: string;
  MenuName?: string;
  FinishProductName?: string;
  IsDeleted?: boolean;
}

export interface RawMaterialInsertRequest {
  RawMaterial: RawMaterialRequest;
  FileItems?: any[];
}

export interface RawMaterialUpdateRequest {
  PublicId: string;
  RawMaterial: RawMaterialRequest;
  FileItems?: any[];
}

