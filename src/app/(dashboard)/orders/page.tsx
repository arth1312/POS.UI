"use client";
import toast from "react-hot-toast";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { orderService } from "@/services/order-service";
import { reservationService } from "@/services/reservation-service";
import { categoryService } from "@/services/category-service";
import { menuItemsService } from "@/services/menu-items-service";
import { comboMasterService } from "@/services/combo-master-service";
import { comboDetailService } from "@/services/combo-detail-service";
import { staffService } from "@/services/staff-service";
import { stockService } from "@/services/stock-service";
import { productMasterService } from "@/services/product-master-service";
import { inventoryService } from "@/services/inventory-service";
import { feedbackService } from "@/services/feedback-service";
import { holdOrderService } from "@/services/hold-order-service";
import { settingsService } from "@/services/settings-service";
import { taxOverrideService, VerifyPinResponse } from "@/services/tax-override-service";
import { notificationService } from "@/services/notification-service";
import { orderRefundService } from "@/services/order-refund-service";
import { walletService } from "@/services/wallet-service";
import { API_IMAGE_BASE } from "@/lib/api-client";
import {
  OrderMasterResponse,
  OrderDetailResponse,
  TableMasterResponse,
  CustomerMasterResponse,
  CategoryResponse,
  MenuItemsResponse,
  HoldOrderResponse,
  HoldOrderDetailResponse,
  StaffResponse,
  ComboMasterResponse,
  ComboDetailResponse
} from "@/types/api";
import {
  ArrowLeft,
  Plus,
  Search,
  Trash2,
  Edit2,
  Check,
  X,
  XSquare,
  Printer,
  QrCode,
  Wallet,
  CreditCard,
  Coins,
  Utensils,
  User,
  Clock,
  AlertCircle,
  Star,
  CheckCircle2,
  Lock,
  RotateCcw,
  ChevronDown
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { FeedbackModal } from "@/components/feedback/FeedbackModal";


// Helper to extract image file extension from image URL
const getProductImageType = (imageUrl?: string) => {
  if (!imageUrl) return "png";
  const match = imageUrl.match(/\.([a-zA-Z0-9]+)(?:[\?#]|$)/);
  return match ? match[1].toLowerCase() : "png";
};

export default function OrdersPage() {
  const router = useRouter();

  // Page Navigation State
  const [activeView, setActiveView] = useState<"dashboard" | "create_order">("dashboard");
  const [ordersFilter, setOrdersFilter] = useState<"All" | "In Process" | "Completed" | "Cancelled">("All");
  const [searchText, setSearchText] = useState("");

  // DB Fetched Data
  const [dbOrders, setDbOrders] = useState<OrderMasterResponse[]>([]);
  const [dbOrderDetails, setDbOrderDetails] = useState<OrderDetailResponse[]>([]);
  const [dbOrderPayments, setDbOrderPayments] = useState<any[]>([]);
  const [submittedFeedbackIds, setSubmittedFeedbackIds] = useState<number[]>([]);
  const [tables, setTables] = useState<TableMasterResponse[]>([]);
  const [customers, setCustomers] = useState<CustomerMasterResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemsResponse[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [inventoryItems, setInventoryItems] = useState<any[]>([]);
  const [staffs, setStaffs] = useState<StaffResponse[]>([]);
  const [activeCombos, setActiveCombos] = useState<ComboMasterResponse[]>([]);
  const [activeComboDetails, setActiveComboDetails] = useState<ComboDetailResponse[]>([]);
  const [loading, setLoading] = useState(true);

  // Search/Filters in Menu view
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [menuSearch, setMenuSearch] = useState("");

  // Cart/Order Edit State
  const [cart, setCart] = useState<{ [itemId: string]: number }>({});
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [selectedCustomer, setSelectedCustomer] = useState<string>("");
  const [selectedStaff, setSelectedStaff] = useState<string>("");
  const [editingOrderPublicId, setEditingOrderPublicId] = useState<string | null>(null);
  const [orderType, setOrderType] = useState<"Dine-in" | "Takeaway" | "Delivery">("Dine-in");

  // Keypad & Overlay States
  const [showPinModal, setShowPinModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [feedbackOrder, setFeedbackOrder] = useState<any>(null);

  // Hold Orders States
  const [showHeldOrdersModal, setShowHeldOrdersModal] = useState(false);
  const [heldOrdersList, setHeldOrdersList] = useState<HoldOrderResponse[]>([]);
  const [loadingHeldOrders, setLoadingHeldOrders] = useState(false);
  const [resumedHoldOrderPublicId, setResumedHoldOrderPublicId] = useState<string | null>(null);
  const [globalTaxRate, setGlobalTaxRate] = useState<number>(5); // Default 5%

  // PIN verification variables
  const [enteredPin, setEnteredPin] = useState<string>("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [verifiedStaffId, setVerifiedStaffId] = useState<number | null>(null);

  // Payment Settlement variables
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [enteredTip, setEnteredTip] = useState<string>("0.00");
  const [appliedTip, setAppliedTip] = useState<string>("0.00");
  const [enteredDiscount, setEnteredDiscount] = useState<string>("0.00");
  const [appliedDiscount, setAppliedDiscount] = useState<string>("0.00");
  const [keypadMode, setKeypadMode] = useState<"tip" | "discount">("tip");
  const [paymentMethodId, setPaymentMethodId] = useState<number>(0);
  const [receivedAmount, setReceivedAmount] = useState<string>("");
  const [cardHolderName, setCardHolderName] = useState<string>("");
  const [cardNumber, setCardNumber] = useState<string>("");
  const [upiId, setUpiId] = useState<string>("");
  const [partialPayments, setPartialPayments] = useState<{ PaymentMethodId: number, Amount: number, Name: string }[]>([]);
  // Tax Override States
  const [showOverridePanel, setShowOverridePanel] = useState(false);
  const [overridePin, setOverridePin] = useState("");
  const [overrideTaxRate, setOverrideTaxRate] = useState("");
  const [overrideReason, setOverrideReason] = useState("");
  const [overridePinError, setOverridePinError] = useState<string | null>(null);
  const [overrideApprovedBy, setOverrideApprovedBy] = useState<VerifyPinResponse | null>(null);
  const [overrideVerifying, setOverrideVerifying] = useState(false);
  const [taxOverrideActive, setTaxOverrideActive] = useState(false);
  const [effectiveTaxRate, setEffectiveTaxRate] = useState<number | null>(null);

  // Refund Modal State
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundOrder, setRefundOrder] = useState<any>(null);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundMethodId, setRefundMethodId] = useState<number>(0);
  const [refundReason, setRefundReason] = useState("");
  const [isRefunding, setIsRefunding] = useState(false);
  const [previouslyRefunded, setPreviouslyRefunded] = useState<number>(0);

  const loadData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const [ordersList, detailsList, orderPaymentsList, tablesList, customersList, catsList, itemsList, payMethods, invRes, feedbackList, staffsList, settingsRes, combosList, comboDetailsList] = await Promise.all([
        orderService.getOrders(),
        orderService.getOrderDetails(),
        orderService.getOrderPayments(),
        reservationService.getTables(),
        reservationService.getCustomers(),
        categoryService.getCategory(),
        menuItemsService.getMenuItems("", 1, 100, "All", "All"),
        reservationService.getPaymentMethods(),
        inventoryService.getInventory(),
        feedbackService.getAllFeedback(1, 10000),
        staffService.getStaff("", "FullName", "ASC", 1, 100),
        settingsService.getSettings("GlobalTaxRate"),
        comboMasterService.getComboMaster("", 1, 1000),
        comboDetailService.getComboDetail("", 1, 5000)
      ]);

      setDbOrders(ordersList || []);
      setDbOrderDetails(detailsList || []);
      setDbOrderPayments(orderPaymentsList || []);
      setTables(tablesList || []);
      setCustomers(customersList || []);
      setCategories(catsList || []);
      setMenuItems(itemsList || []);
      setInventoryItems(invRes?.Data || []);
      setStaffs(staffsList || []);
      
      const filteredCombos = Array.isArray(combosList) ? combosList.filter(c => c.IsActive) : [];
      setActiveCombos(filteredCombos);
      setActiveComboDetails(Array.isArray(comboDetailsList) ? comboDetailsList : []);

      setSubmittedFeedbackIds(feedbackList?.data ? feedbackList.data.map((f: any) => f.OrderId) : []);
      const methods = payMethods || [];
      setPaymentMethods(methods);

      if (settingsRes && settingsRes.Success && settingsRes.Data && settingsRes.Data.length > 0) {
        const taxVal = parseFloat(settingsRes.Data[0].SettingValue);
        if (!isNaN(taxVal)) setGlobalTaxRate(taxVal);
      }

      if (showLoading) {
        // Auto-select initial values only on first load
        if (methods.length > 0 && methods[0].PaymentMethodId) {
          setPaymentMethodId(methods[0].PaymentMethodId);
        }
        if (tablesList && tablesList.length > 0) {
          setSelectedTable(tablesList[0].PublicId);
        }
        if (customersList && customersList.length > 0) {
          setSelectedCustomer(customersList[0].PublicId);
        }
        if (staffsList && staffsList.length > 0) {
          setSelectedStaff(staffsList[0].PublicId);
        }
      }
    } catch (error) {
      console.error("Failed to load Orders Page data", error);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    loadData(true);
    const interval = setInterval(() => {
      loadData(false);
    }, 10000); // 10s background poll
    return () => clearInterval(interval);
  }, []);

  // Merge backend dbOrders with mockup DEMO_ORDERS for perfect high-fidelity display
  const getDisplayOrders = () => {
    // Start with dbOrders mapped into display shapes
    const mappedDbOrders = dbOrders.map(order => {
      // Find table details
      const table = tables.find(t => t.TableId === order.TableId);
      let tableName = table ? `Table ${table.TableNumber}` : `Table ${order.TableId || "?"}`;
      if (order.OrderType === "Delivery") {
        tableName = "Delivery Order";
      } else if (order.OrderType === "Takeaway") {
        tableName = "Takeaway Order";
      }
      const customer = customers.find(c => c.CustomerId === order.CustomerId);
      let customerName = customer ? `${customer.FirstName || ""} ${customer.LastName || ""}`.trim() : "Walk-in Customer";
      if (!customerName || customerName === "undefined undefined") customerName = "Walk-in Customer";

      // Find details for this order (filter out combo children for display — show parent only)
      const details = dbOrderDetails.filter(d => d.OrderId === order.OrderId);
      const items = details
        .filter(detail => !detail.ComboId || detail.IsComboParent) // Show only non-combo or combo parents
        .map(detail => {
          if (detail.IsComboParent && detail.ComboId) {
            const combo = activeCombos.find(c => c.ComboId === detail.ComboId);
            return {
              name: combo ? `🎁 ${combo.ComboName}` : "Combo",
              qty: detail.Quantity || 1,
              price: detail.Price || 0,
              image: combo?.ProductImage ? `${API_IMAGE_BASE}/uploads/ComboMaster/${combo.ProductImage}` : undefined,
              imageType: detail.ImageType,
              isCombo: true
            };
          }
          const menuItem = menuItems.find(m => m.ItemId === detail.ItemId);
          return {
            name: menuItem ? menuItem.ItemName : "Custom Item",
            itemId: detail.ItemId,
            qty: detail.Quantity || 0,
            price: detail.Price || 0,
            image: menuItem?.ProductImage ? `${API_IMAGE_BASE}/uploads/ProductMaster/${menuItem.ProductImage}` : undefined,
            imageType: detail.ImageType,
            isCombo: false
          };
        });

      // Find payment record for this order
      const orderPayment = dbOrderPayments.find(p => p.OrderId === order.OrderId);
      const paymentMethodRecord = orderPayment
        ? paymentMethods.find(m => m.PaymentMethodId === orderPayment.PaymentMethodId)
        : null;
      const paymentMethodName = paymentMethodRecord?.PaymentMethodName || null;
      const paymentStatus = order.PaymentStatus || null;

      return {
        PublicId: order.PublicId,
        OrderId: order.OrderId || 0,
        OrderNumber: order.OrderNumber || order.OrderId?.toString() || "N/A",
        TableNumber: table ? table.TableNumber : "??",
        TableName: tableName,
        CustomerName: customerName,
        CustomerId: order.CustomerId,
        DateStr: order.CreatedAt ? new Date(order.CreatedAt).toLocaleDateString("en-US", { weekday: 'long', day: 'numeric', year: 'numeric' }) : "Today",
        TimeStr: order.CreatedAt ? new Date(order.CreatedAt).toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' }) : "Now",
        Status: order.Status || "In Process",
        PaymentStatus: paymentStatus,
        PaymentMethodName: paymentMethodName,
        SubTotal: order.SubTotal || 0,
        TaxAmount: order.TaxAmount || 0,
        DiscountAmount: order.DiscountAmount || 0,
        TipAmount: order.TipAmount || 0,
        TotalAmount: order.TotalAmount || 0,
        items: items,
        OrderType: order.OrderType
      };
    });

    const allOrders = [...mappedDbOrders];

    // Apply Filter (All, In Process, Ready, Completed, Cancelled)
    return allOrders.filter(order => {
      // Status Filter
      if (ordersFilter !== "All") {
        if (order.Status.toLowerCase() !== ordersFilter.toLowerCase()) return false;
      }

      // Search filter
      if (searchText.trim() !== "") {
        const query = searchText.toLowerCase();
        return (
          order.CustomerName.toLowerCase().includes(query) ||
          order.TableName.toLowerCase().includes(query) ||
          order.OrderNumber.toLowerCase().includes(query)
        );
      }

      return true;
    });
  };

  // Add Item to Cart (supports both regular items and combos via 'combo_' prefix)
  const updateCartQty = (itemId: string, delta: number) => {
    setCart(prev => {
      const next = { ...prev };
      const current = next[itemId] || 0;
      const updated = current + delta;
      
      if (delta > 0 && !itemId.startsWith("combo_")) {
        const menuItem = menuItems.find(m => m.PublicId === itemId);
        if (menuItem && updated > menuItem.Stock) {
          toast.error(`Cannot add more. Only ${menuItem.Stock} items in stock.`);
          return prev;
        }
      }

      if (updated <= 0) {
        delete next[itemId];
      } else {
        next[itemId] = updated;
      }
      return next;
    });
  };

  // Calculate Cart Pricing (handles both menu items and combos)
  const getCartTotals = () => {
    const subtotal = Object.entries(cart).reduce((acc, [id, qty]) => {
      if (id.startsWith("combo_")) {
        const comboPublicId = id.replace("combo_", "");
        const combo = activeCombos.find(c => c.PublicId === comboPublicId);
        return acc + (combo ? combo.FinalPrice * qty : 0);
      }
      const item = menuItems.find(m => m.PublicId === id);
      return acc + (item ? item.Price * qty : 0);
    }, 0);
    const tax = subtotal * (globalTaxRate / 100);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  // Handle Save Order (Send to Kitchen)
  const handleHoldOrder = async () => {
    const { subtotal, tax, total } = getCartTotals();

    if (Object.keys(cart).length === 0) {
      toast.error("Please add items to your cart first.");
      return;
    }

    try {
      setLoading(true);

      const tableId = tables.find(t => t.PublicId === selectedTable)?.TableId;
      const customerId = customers.find(c => c.PublicId === selectedCustomer)?.CustomerId;
      const staffId = staffs.find(s => s.PublicId === selectedStaff)?.StaffID || 2;
      const refNumber = "HLD-" + Math.floor(100 + Math.random() * 900).toString();

      const holdOrderData = {
        PublicId: "00000000-0000-0000-0000-000000000000",
        TableId: tableId,
        CustomerId: customerId,
        StaffId: staffId,
        HoldReferenceNumber: refNumber,
        SubTotal: subtotal,
        TaxAmount: tax,
        DiscountAmount: 0,
        TotalAmount: total,
        Status: "OnHold",
        CreatedBy: "Admin",
        UpdatedBy: "Admin"
      };

      const savedHold = await holdOrderService.createHoldOrder({
        HoldOrder: holdOrderData
      });

      if (savedHold) {
        console.log("DEBUG savedHold:", savedHold);
        const holdOrderId = savedHold.HoldOrderId || (savedHold as any).holdOrderId;

        for (const [itemId, qty] of Object.entries(cart)) {
          if (itemId.startsWith("combo_")) {
            // For hold orders, save combo as a single line item
            const comboPublicId = itemId.replace("combo_", "");
            const combo = activeCombos.find(c => c.PublicId === comboPublicId);
            if (combo) {
              await holdOrderService.createHoldOrderDetail({
                HoldOrderDetail: {
                  PublicId: "00000000-0000-0000-0000-000000000000",
                  HoldOrderId: holdOrderId,
                  ItemId: 0,
                  Quantity: qty,
                  Price: combo.FinalPrice,
                  TotalAmount: combo.FinalPrice * qty,
                  CreatedBy: "Admin",
                  UpdatedBy: "Admin"
                }
              } as any);
            }
          } else {
            const item = menuItems.find(m => m.PublicId === itemId);
            if (item) {
              await holdOrderService.createHoldOrderDetail({
                HoldOrderDetail: {
                  PublicId: "00000000-0000-0000-0000-000000000000",
                  HoldOrderId: holdOrderId,
                  ItemId: item.ItemId,
                  Quantity: qty,
                  Price: item.Price,
                  TotalAmount: item.Price * qty,
                  CreatedBy: "Admin",
                  UpdatedBy: "Admin"
                }
              } as any);
            }
          }
        }
      }

      setCart({});
      toast.success(`Order held successfully! Ref: ${refNumber}`);
    } catch (error) {
      console.error("Error holding order", error);
      toast.error("Failed to hold order.");
    } finally {
      setLoading(false);
    }
  };

  const handleViewHeldOrders = async () => {
    try {
      setLoadingHeldOrders(true);
      setShowHeldOrdersModal(true);
      const orders = await holdOrderService.getHoldOrders();
      setHeldOrdersList(orders || []);
    } catch (err) {
      console.error("Error fetching held orders", err);
    } finally {
      setLoadingHeldOrders(false);
    }
  };

  const handleResumeHoldOrder = async (order: HoldOrderResponse) => {
    try {
      setLoading(true);
      const holdOrderId = order.HoldOrderId || (order as any).holdOrderId;
      if (!holdOrderId) return;

      const details = await holdOrderService.getHoldOrderDetailsByHoldOrderId(holdOrderId);

      const newCart: { [key: string]: number } = {};
      details.forEach(d => {
        const itemId = d.ItemId || (d as any).itemId;
        const quantity = d.Quantity || (d as any).quantity || 0;
        const menuItem = menuItems.find(m => m.ItemId === itemId);
        if (menuItem) {
          newCart[menuItem.PublicId] = (newCart[menuItem.PublicId] || 0) + quantity;
        }
      });

      setCart(newCart);

      const tableId = order.TableId || (order as any).tableId;
      const table = tables.find(t => t.TableId === tableId);
      if (table) setSelectedTable(table.PublicId);

      const customerId = order.CustomerId || (order as any).customerId;
      const customer = customers.find(c => c.CustomerId === customerId);
      if (customer) setSelectedCustomer(customer.PublicId);

      const staffId = order.StaffId || (order as any).staffId;
      const staff = staffs.find(s => s.StaffID === staffId || (s as any).StaffId === staffId);
      if (staff) setSelectedStaff(staff.PublicId);

      setShowHeldOrdersModal(false);

      const publicId = order.PublicId || (order as any).publicId;
      if (publicId && publicId !== "00000000-0000-0000-0000-000000000000") {
        setResumedHoldOrderPublicId(publicId);
      }

    } catch (err) {
      console.error("Error resuming hold order", err);
      toast.error("Failed to resume the order.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Save Order (Send to Kitchen)
  const handleSendToKitchen = async () => {
    const { subtotal, tax, total } = getCartTotals();

    if (Object.keys(cart).length === 0) {
      toast.error("Please add items to your cart first.");
      return;
    }

    try {
      setLoading(true);

      const orderMasterData = {
        TableId: orderType === "Dine-in" ? tables.find(t => t.PublicId === selectedTable)?.TableId : undefined,
        CustomerId: customers.find(c => c.PublicId === selectedCustomer)?.CustomerId,
        StaffId: staffs.find(s => s.PublicId === selectedStaff)?.StaffID || 2,
        OrderNumber: editingOrderPublicId ? "" : "ORD-" + Math.floor(100 + Math.random() * 900).toString(),
        OrderType: orderType,
        SubTotal: subtotal,
        TaxAmount: tax,
        TotalAmount: total,
        TipAmount: 0,
        DiscountAmount: 0,
        PaymentStatus: "Unpaid",
        Status: "In Process",
        CreatedBy: "Admin",
        UpdatedBy: "Admin"
      };

      let savedOrder: any;

      if (editingOrderPublicId) {
        // Edit flow
        savedOrder = await orderService.updateOrder({
          PublicId: editingOrderPublicId,
          OrderMaster: orderMasterData
        });
      } else {
        // New flow
        savedOrder = await orderService.createOrder({
          OrderMaster: {
            ...orderMasterData,
            PublicId: "00000000-0000-0000-0000-000000000000"
          }
        });
      }

      if (savedOrder) {
        console.log("SAVED ORDER:", savedOrder);
        const orderId = savedOrder.OrderId || savedOrder.orderId;

        // If editing an existing order, first delete the old order details to prevent duplication.
        if (editingOrderPublicId) {
          const existingDetails = dbOrderDetails.filter(d => d.OrderId === orderId);
          for (const detail of existingDetails) {
            if (detail.PublicId) {
              await orderService.deleteOrderDetail(detail.PublicId);
            }
          }
        }

        // Save details (regular items + combos)
        for (const [itemId, qty] of Object.entries(cart)) {
          if (itemId.startsWith("combo_")) {
            // --- Combo item: insert parent row + child rows ---
            const comboPublicId = itemId.replace("combo_", "");
            const combo = activeCombos.find(c => c.PublicId === comboPublicId);
            if (!combo) continue;

            // For each unit of the combo in cart
            for (let i = 0; i < qty; i++) {
              // Generate a unique GUID to group this combo's rows
              const orderComboGuid = crypto.randomUUID();

              // 1) Parent row (IsComboParent = true)
              await orderService.createOrderDetail({
                OrderDetail: {
                  PublicId: "00000000-0000-0000-0000-000000000000",
                  OrderId: orderId,
                  ItemId: undefined,       // NULL — combo parent has no single MenuItems reference
                  ComboId: combo.ComboId,
                  OrderComboGuid: orderComboGuid,
                  IsComboParent: true,
                  Quantity: 1,
                  Price: combo.FinalPrice,
                  TotalAmount: combo.FinalPrice,
                  KitchenStatus: "Pending",
                  ImageType: getProductImageType(combo.ProductImage),
                  CreatedBy: "Admin",
                  UpdatedBy: "Admin"
                }
              });

              // 2) Child rows — one per combo detail item
              const comboChildren = activeComboDetails.filter(cd => cd.ComboId === combo.ComboId);
              for (const child of comboChildren) {
                const childMenuItem = menuItems.find(m => m.ItemId === child.ItemId);
                await orderService.createOrderDetail({
                  OrderDetail: {
                    PublicId: "00000000-0000-0000-0000-000000000000",
                    OrderId: orderId,
                    ItemId: child.ItemId,
                    ComboId: combo.ComboId,
                    OrderComboGuid: orderComboGuid,
                    IsComboParent: false,
                    Quantity: child.Quantity || 1,
                    Price: childMenuItem?.Price || 0,
                    TotalAmount: (childMenuItem?.Price || 0) * (child.Quantity || 1),
                    KitchenStatus: "Pending",
                    ImageType: childMenuItem ? getProductImageType(childMenuItem.ProductImage) : "png",
                    CreatedBy: "Admin",
                    UpdatedBy: "Admin"
                  }
                });
              }
            }
          } else {
            // --- Regular menu item ---
            const item = menuItems.find(m => m.PublicId === itemId);
            if (item) {
              await orderService.createOrderDetail({
                OrderDetail: {
                  PublicId: "00000000-0000-0000-0000-000000000000",
                  OrderId: orderId,
                  ItemId: item.ItemId,
                  Quantity: qty,
                  Price: item.Price,
                  TotalAmount: item.Price * qty,
                  KitchenStatus: "Pending",
                  ImageType: getProductImageType(item.ProductImage),
                  CreatedBy: "Admin",
                  UpdatedBy: "Admin"
                }
              });
            }
          }
        }
      }

      // If this was resumed from a Hold Order, delete the Hold Order now
      if (resumedHoldOrderPublicId) {
        try {
          await holdOrderService.deleteHoldOrder(resumedHoldOrderPublicId);
        } catch (err) {
          console.error("Error deleting hold order after kitchen send", err);
        }
      }

      // Reset
      setCart({});
      setEditingOrderPublicId(null);
      setResumedHoldOrderPublicId(null);
      router.push("/kitchen");
      await loadData();
    } catch (error) {
      console.error("Error saving order to kitchen", error);
      toast.error("Failed to send order to kitchen.");
    } finally {
      setLoading(false);
    }
  };

  // PIN verification keypad clicks
  const handlePinKeypad = (val: string) => {
    setPinError(null);
    if (val === "x") {
      setEnteredPin(prev => prev.slice(0, -1));
    } else {
      if (enteredPin.length < 4) {
        const newPin = enteredPin + val;
        setEnteredPin(newPin);

        // Check if finished
        if (newPin.length === 4) {
          verifyPin(newPin);
        }
      }
    }
  };

  const verifyPin = async (pin: string) => {
    try {
      setLoading(true);
      const verified = await staffService.verifyPin(pin);
      if (verified && verified.PublicId) {
        // Correct pin
        setVerifiedStaffId(verified.StaffID ?? null);
        setEnteredPin("");
        setShowPinModal(false);
        setShowPaymentModal(true);
        // Default received amount to order total
        setReceivedAmount(selectedOrder?.TotalAmount.toFixed(2) || "0.00");
      } else {
        setPinError("Invalid PIN entered");
        setEnteredPin("");
      }
    } catch (error) {
      // Fallback verification for demo
      if (pin === "1234") {
        setVerifiedStaffId(selectedOrder?.StaffId || null);
        setEnteredPin("");
        setShowPinModal(false);
        setShowPaymentModal(true);
        setReceivedAmount(selectedOrder?.TotalAmount.toFixed(2) || "0.00");
      } else {
        setPinError("Invalid PIN! (Tip: use registered pin or 1234)");
        setEnteredPin("");
      }
    } finally {
      setLoading(false);
    }
  };

  // Keyboard support for PIN modal
  useEffect(() => {
    if (!showPinModal) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        handlePinKeypad(e.key);
      } else if (e.key === "Backspace") {
        handlePinKeypad("x");
      } else if (e.key === "Escape") {
        setShowPinModal(false);
        setEnteredPin("");
        setPinError(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showPinModal, enteredPin]);

  // Payment Settlement keypad clicks
  const handleKeypad = (val: string) => {
    const setFunc = keypadMode === "tip" ? setEnteredTip : setEnteredDiscount;
    if (val === "x") {
      setFunc(prev => {
        const plain = prev.replace(".", "").slice(0, -1);
        if (plain === "") return "0.00";
        const valNum = parseFloat(plain) / 100;
        return valNum.toFixed(2);
      });
    } else {
      setFunc(prev => {
        const plain = prev.replace(".", "") + val;
        // Limit length
        if (plain.length > 6) return prev;
        const valNum = parseFloat(plain) / 100;
        return valNum.toFixed(2);
      });
    }
  };

  // Complete payment settlement
  const handleCompleteOrder = async () => {
    if (!selectedOrder) return;
    try {
      setLoading(true);

      const subTotal = selectedOrder.SubTotal || 0;
      const activeTaxRate = effectiveTaxRate !== null ? effectiveTaxRate : globalTaxRate;
      const liveTax = subTotal * (activeTaxRate / 100);
      const liveTotal = subTotal + liveTax;

      const tipAmount = parseFloat(appliedTip) || 0;
      const discountAmount = parseFloat(appliedDiscount) || 0;
      const totalAmountWithTipAndDiscount = liveTotal + tipAmount - discountAmount;

      // Call API to register payment (if the order exists in DB)
      if (selectedOrder.OrderId > 0) {
        // Finalize payments array
        const finalPayments = [...partialPayments];
        const currentSum = finalPayments.reduce((s, p) => s + p.Amount, 0);
        const remaining = totalAmountWithTipAndDiscount - currentSum;
        const amountReceived = parseFloat(receivedAmount) || 0;

        // If there's still a remaining balance or an entered amount, capture it using the currently selected method
        if (remaining > 0 && amountReceived > 0) {
          const dbPaymentMethodId = paymentMethodId || (paymentMethods.length > 0 ? paymentMethods[0].PaymentMethodId : 1);
          const selectedMethod = paymentMethods.find(m => m.PaymentMethodId === dbPaymentMethodId);
          finalPayments.push({
            PaymentMethodId: dbPaymentMethodId,
            Amount: amountReceived,
            Name: selectedMethod?.PaymentMethodName || "Unknown"
          });
        }

        // If finalPayments is still empty (e.g., they just hit Order Completed without adding any), fallback to full payment
        if (finalPayments.length === 0) {
          const dbPaymentMethodId = paymentMethodId || (paymentMethods.length > 0 ? paymentMethods[0].PaymentMethodId : 1);
          const selectedMethod = paymentMethods.find(m => m.PaymentMethodId === dbPaymentMethodId);
          finalPayments.push({
            PaymentMethodId: dbPaymentMethodId,
            Amount: totalAmountWithTipAndDiscount,
            Name: selectedMethod?.PaymentMethodName || "Unknown"
          });
        }

        // Handle E-Wallet processing
        let eWalletAmount = 0;
        finalPayments.forEach(p => {
          if (p.Name.toLowerCase().includes('wallet')) eWalletAmount += p.Amount;
        });

        if (eWalletAmount > 0) {
          if (!selectedOrder.CustomerId) {
            toast.error("Cannot use E-Wallet for walk-in customers.");
            setLoading(false);
            return;
          }

          const customer = customers.find(c => c.CustomerId === selectedOrder.CustomerId);
          if (!customer?.PublicId) {
            toast.error("Customer wallet information not found.");
            setLoading(false);
            return;
          }

          const walletRes = await walletService.processTransaction({
            PublicId: customer.PublicId,
            TransactionType: 'Debit',
            Amount: eWalletAmount,
            Source: 'Order Payment',
            ReferenceId: selectedOrder.OrderId,
            Notes: `Payment for Order ${selectedOrder.OrderNumber || selectedOrder.OrderId}`,
            CreatedBy: "Admin"
          });

          if (!walletRes.Success) {
            toast.error("Failed to deduct from E-Wallet: " + walletRes.Message);
            setLoading(false);
            return;
          }
        }

        let cumulativeReceived = 0;

        // Process payments
        await Promise.all(finalPayments.map(async (payment, index) => {
          cumulativeReceived += payment.Amount;
          let changeForThisPayment = 0;
          // Capture change on the last payment if total sum exceeds bill
          if (index === finalPayments.length - 1 && cumulativeReceived > totalAmountWithTipAndDiscount) {
            changeForThisPayment = cumulativeReceived - totalAmountWithTipAndDiscount;
          }

          const methodName = payment.Name.toLowerCase();
          const isCard = methodName.includes("card") || methodName.includes("debit") || methodName.includes("credit");
          const isUpi = methodName.includes("upi");
          const dbMethodId = payment.PaymentMethodId;

          await orderService.createOrderPayment({
            OrderPayment: {
              PublicId: "00000000-0000-0000-0000-000000000000",
              OrderId: selectedOrder.OrderId,
              PaymentMethodId: dbMethodId,
              AmountReceived: payment.Amount,
              ChangeReturned: changeForThisPayment,
              TransactionStatus: "Success",
              TransactionNumber: (isCard || isUpi) ? "TXN-" + Math.floor(10000000 + Math.random() * 90000000) : "",
              CardHolderName: isCard ? (selectedOrder.CustomerName || "Customer") : "",
              CardNumber: isCard ? (cardNumber || "**** **** **** 1234") : "",
              CreatedBy: "Admin",
              UpdatedBy: "Admin"
            }
          });
        }));

        // Update OrderMaster status to completed
        await orderService.updateOrder({
          PublicId: selectedOrder.PublicId,
          OrderMaster: {
            ...selectedOrder,
            StaffId: verifiedStaffId || selectedOrder.StaffId,
            Status: "Completed",
            PaymentStatus: "Paid",
            TaxAmount: liveTax,
            TipAmount: tipAmount,
            DiscountAmount: discountAmount,
            TotalAmount: totalAmountWithTipAndDiscount,
            UpdatedBy: "Admin"
          }
        });

        // Save Tax Override Log if active
        if (taxOverrideActive && overrideApprovedBy) {
          try {
            const originalTaxAmt = subTotal * (globalTaxRate / 100);
            const overrideRes = await taxOverrideService.insertOverrideLog({
              OrderId: selectedOrder.OrderId,
              OriginalTaxRate: globalTaxRate,
              OverrideTaxRate: activeTaxRate,
              OriginalTaxAmount: originalTaxAmt,
              OverrideTaxAmount: liveTax,
              Reason: overrideReason,
              ApprovedBy: overrideApprovedBy.StaffID,
              CreatedBy: "Admin"
            });
            console.log("Override log response:", overrideRes);
            if (!overrideRes.Success) {
              console.error("Failed to insert override log:", overrideRes.Message);
              toast.error("Warning: Tax override log failed to save! " + overrideRes.Message);
            }
          } catch (overrideErr) {
            console.error("Error inserting tax override log:", overrideErr);
            toast.error("Warning: Tax override log API error! " + (overrideErr as Error).message);
          }
        }

        // Deduct stock for each item in the order
        if (selectedOrder.items && selectedOrder.items.length > 0) {
          for (const item of selectedOrder.items) {
            // Skip combo items — combos are handled separately via USP_UpdateStockAfterComboOrder
            if (item.isCombo) continue;

            try {
              // Use item.name (which is MenuItems.ItemName) to find matching ProductMaster entry
              // ProductMaster.ProductName should match MenuItems.ItemName exactly
              const productRes = await productMasterService.getProducts(item.name, 1, 100);
              const matchedProduct = productRes && productRes.find(
                (p: any) => p.ProductName?.trim().toLowerCase() === item.name?.trim().toLowerCase()
              );

              if (matchedProduct && matchedProduct.ProductId) {
                const stockRes = await stockService.updateStock({
                  ProductID: matchedProduct.ProductId,
                  Quantity: item.qty,
                  TransactionType: "OUT"
                });
                if (stockRes && !stockRes.Success) {
                  toast.error(`Stock warning for "${item.name}": ${stockRes.Message}`);
                }
              } else {
                // ProductMaster mein match nahi mila — naam mismatch warning
                console.warn(`Stock deduction skipped: No ProductMaster match for "${item.name}"`);
              }
            } catch (stockErr: any) {
              toast.error(`Stock deduct failed for "${item.name}": ${stockErr.message || stockErr}`);
            }
          }
        }

        // Insert Notification for successful payment
        try {
          await notificationService.insertNotification({
            user_id: 2, // Admin/Cashier
            title: "Payment Received",
            message: `Payment of $${totalAmountWithTipAndDiscount.toFixed(2)} received for Order #${selectedOrder.OrderNumber || selectedOrder.OrderId}`,
            notification_type: "Payment",
            reference_id: selectedOrder.OrderId,
            reference_table: "OrderPayment",
            created_by: "Admin"
          });
        } catch (notifErr) {
          console.error("Failed to send payment notification", notifErr);
        }
      }

      // Local update for immediate feedback
      setDbOrders(prev => prev.map(o => o.PublicId === selectedOrder.PublicId ? { ...o, Status: "Completed", PaymentStatus: "Paid" } : o));

      // If this was resumed from a Hold Order, delete the Hold Order now
      if (resumedHoldOrderPublicId) {
        try {
          await holdOrderService.deleteHoldOrder(resumedHoldOrderPublicId);
        } catch (err) {
          console.error("Error deleting hold order after checkout", err);
        }
      }

      toast.success("Order completed & settled successfully!");
      setShowPaymentModal(false);
      setSelectedOrder(null);
      setEnteredTip("0.00");
      setReceivedAmount("");
      setVerifiedStaffId(null);
      setCardHolderName("");
      setCardNumber("");
      setUpiId("");
      setResumedHoldOrderPublicId(null);

      // Clear override states
      setTaxOverrideActive(false);
      setEffectiveTaxRate(null);
      setShowOverridePanel(false);
      setOverridePin("");
      setOverrideTaxRate("");
      setOverrideReason("");
      setOverridePinError(null);
      setOverrideApprovedBy(null);

      await loadData();
    } catch (error: any) {
      // Avoid console.error to prevent Next.js dev overlay from popping up
      toast.error(error?.message || "Failed to complete order.");
      // We don't close the modal so they can fix the payment method
    } finally {
      setLoading(false);
    }
  };

  // Handle Edit Order
  const handleEditClick = (order: any) => {
    setEditingOrderPublicId(order.PublicId);

    // Find table and customer
    const tableObj = tables.find(t => t.TableNumber === order.TableNumber);
    if (tableObj) setSelectedTable(tableObj.PublicId);

    const customerObj = customers.find(c => `${c.FirstName} ${c.LastName}` === order.CustomerName);
    if (customerObj) setSelectedCustomer(customerObj.PublicId);

    // Build cart items mapping
    const newCart: { [itemId: string]: number } = {};
    order.items.forEach((item: any) => {
      const dbItem = menuItems.find(m => m.ItemName === item.name);
      if (dbItem) {
        newCart[dbItem.PublicId] = item.qty;
      }
    });

    setCart(newCart);
    setActiveView("create_order");
  };

  // Handle Cancel Order
  const handlePrintReceipt = async (orderOrEvent?: any) => {
    const order = (orderOrEvent && orderOrEvent.OrderId) ? orderOrEvent : selectedOrder;
    if (!order || !order.OrderId) return;
    try {
      const res = await fetch(`http://localhost:5281/api/ReceiptApi/GetReceipt?orderId=${order.OrderId}`);
      const json = await res.json();
      if (!json.Success || !json.Data) {
        toast.error("Could not load receipt: " + (json.Message || "Unknown error"));
        return;
      }

      const r = json.Data;

      // Override with local state if applicable (since DB might not be updated yet)
      const printTip = parseFloat(appliedTip) > 0 ? parseFloat(appliedTip) : (r.Header?.TipAmount || 0);
      const printDiscount = parseFloat(appliedDiscount) > 0 ? parseFloat(appliedDiscount) : (r.Header?.DiscountAmount || 0);
      const printTotal = (r.Header?.SubTotal || 0) + (r.Header?.TaxAmount || 0) + printTip - printDiscount;

      const receiptHtml = `
        <html>
          <head>
            <title>Receipt ${r.Header?.OrderNumber}</title>
            <style>
              body { font-family: monospace; width: 300px; margin: 0 auto; padding: 20px; color: #000; }
              .center { text-align: center; }
              .right { text-align: right; }
              .divider { border-top: 1px dashed #000; margin: 10px 0; }
              .item-row { display: flex; justify-content: space-between; }
            </style>
          </head>
          <body>
            <div class="center">
              <h2>COSYPOS</h2>
              <p>Receipt: ${r.Header?.OrderNumber}</p>
              <p>Table: ${r.Header?.TableNumber || 'N/A'}</p>
              <p>Date: ${new Date(r.Header?.CreatedAt).toLocaleString()}</p>
            </div>
            <div class="divider"></div>
            ${r.Items ? r.Items.map((i: any) => `
              <div class="item-row">
                <span>${i.Quantity}x ${i.ItemName}</span>
                <span>$${i.Price.toFixed(2)}</span>
              </div>
            `).join('') : ''}
            <div class="divider"></div>
            <div class="item-row"><span>Subtotal:</span><span>$${(r.Header?.SubTotal || 0).toFixed(2)}</span></div>
            <div class="item-row"><span>Tax:</span><span>$${(r.Header?.TaxAmount || 0).toFixed(2)}</span></div>
            <div class="item-row"><span>Discount:</span><span>-$${printDiscount.toFixed(2)}</span></div>
            <div class="item-row"><span>Tip:</span><span>$${printTip.toFixed(2)}</span></div>
            <div class="divider"></div>
            <div class="item-row" style="font-weight:bold; font-size: 1.2em;">
              <span>Total:</span><span>$${printTotal.toFixed(2)}</span>
            </div>
            <div class="divider"></div>
            ${r.Payment ? `
              <div class="item-row"><span>Paid via ${r.Payment.PaymentMethodName}:</span><span>$${(r.Payment.AmountReceived || 0).toFixed(2)}</span></div>
              <div class="item-row"><span>Change:</span><span>$${(r.Payment.ChangeReturned || 0).toFixed(2)}</span></div>
            ` : ''}
            <div class="center" style="margin-top: 20px;">
              <p>Thank you for dining with us!</p>
            </div>
          </body>
        </html>
      `;

      const printWindow = window.open('', '_blank', 'width=400,height=600');
      if (printWindow) {
        printWindow.document.write(receiptHtml);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 500);
      }

    } catch (err) {
      console.error("Print receipt error:", err);
      toast.error("Error printing receipt");
    }
  };

  // Handle Cancel Order
  const handleCancelClick = async (order: any) => {
    if (confirm("Are you sure you want to cancel this order?")) {
      try {
        setLoading(true);

        // Create a cancelled payment record to ensure it is properly tracked
        await orderService.createOrderPayment({
          OrderPayment: {
            PublicId: "00000000-0000-0000-0000-000000000000",
            OrderId: order.OrderId,
            PaymentMethodId: paymentMethods.length > 0 ? paymentMethods[0].PaymentMethodId : 1,
            AmountReceived: 0,
            ChangeReturned: 0,
            TransactionStatus: "Cancelled",
            TransactionNumber: "TXN-CAN-" + Math.floor(100000 + Math.random() * 900000),
            CardHolderName: "Customer",
            CardNumber: "",
            CreatedBy: "Admin",
            UpdatedBy: "Admin"
          }
        });

        await orderService.updateOrder({
          PublicId: order.PublicId,
          OrderMaster: {
            Status: "Cancelled",
            PaymentStatus: "Cancelled",
            UpdatedBy: "Admin"
          }
        });

        // Insert Notification for order cancellation
        try {
          await notificationService.insertNotification({
            user_id: 2,
            title: "Order Cancelled",
            message: `Order #${order.OrderNumber || order.OrderId} has been cancelled. Amount: $${(order.TotalAmount || 0).toFixed(2)}`,
            notification_type: "Order",
            reference_id: order.OrderId,
            reference_table: "OrderMaster",
            created_by: "Admin"
          });
        } catch (notifErr) {
          console.error("Failed to send cancellation notification", notifErr);
        }

        // Local update for immediate feedback
        setDbOrders(prev => prev.map(o => o.PublicId === order.PublicId ? { ...o, Status: "Cancelled" } : o));
        toast.success(`Order #${order.OrderNumber || order.OrderId} cancelled.`);
        await loadData();
      } catch (error) {
        console.error("Error cancelling order", error);
        toast.error("Failed to cancel order.");
      } finally {
        setLoading(false);
      }
    }
  };

  // Handle Delete Order
  const handleDeleteClick = async (order: any) => {
    if (confirm("Are you sure you want to delete this order?")) {
      try {
        setLoading(true);

        // Delete associated payments first so they don't orphan and show up in reports
        try {
          const payments = await orderService.getOrderPayments();
          const relatedPayments = payments.filter((p: any) => p.OrderId === order.OrderId);
          for (const payment of relatedPayments) {
            if (payment.PublicId) {
              await orderService.deleteOrderPayment(payment.PublicId);
            }
          }
        } catch (paymentErr) {
          console.error("Error clearing associated payments", paymentErr);
        }

        await orderService.deleteOrder(order.PublicId);
        await loadData();
      } catch (error) {
        console.error("Error deleting order", error);
        toast.error("Failed to delete order.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleOpenRefund = async (order: any) => {
    setRefundOrder(order);
    try {
      // Fetch existing refunds for this order
      const res = await orderRefundService.getOrderRefunds(order.OrderId);
      if (res.Success && res.Data) {
        const totalRefunded = res.Data.reduce((acc: number, r: any) => acc + (r.RefundAmount || 0), 0);
        setPreviouslyRefunded(totalRefunded);
        const maxRefund = (order.TotalAmount || 0) - totalRefunded;
        setRefundAmount(maxRefund > 0 ? maxRefund.toFixed(2) : "0.00");
      } else {
        setPreviouslyRefunded(0);
        setRefundAmount((order.TotalAmount || 0).toFixed(2));
      }
    } catch (e) {
      console.error(e);
      setPreviouslyRefunded(0);
      setRefundAmount((order.TotalAmount || 0).toFixed(2));
    }

    // Default refund method to the first available method or cash
    if (paymentMethods.length > 0) {
      setRefundMethodId(paymentMethods[0].PaymentMethodId);
    }
    setRefundReason("");
    setShowRefundModal(true);
  };

  const handleRefundSubmit = async () => {
    if (!refundOrder || !refundAmount || !refundReason || refundMethodId === 0) {
      toast.error("Please fill all details correctly.");
      return;
    }

    const amt = parseFloat(refundAmount);
    if (isNaN(amt) || amt <= 0) {
      toast.error("Please enter a valid refund amount.");
      return;
    }

    const maxRefund = (refundOrder.TotalAmount || 0) - previouslyRefunded;
    if (amt > maxRefund) {
      toast.error(`Cannot refund more than the original order total. Max available refund is $${maxRefund.toFixed(2)}`);
      return;
    }

    setIsRefunding(true);
    try {
      let finalRefundMethodId = refundMethodId;
      const selectedMethodName = paymentMethods.find(m => m.PaymentMethodId === refundMethodId)?.PaymentMethodName?.toLowerCase() || "";
      
      // If E-Wallet is selected, process the credit to their wallet separately.
      if (selectedMethodName.includes('wallet')) {
        if (!refundOrder.CustomerId) {
          toast.error("Cannot refund to E-Wallet for walk-in customers.");
          setIsRefunding(false);
          return;
        }

        const customer = customers.find(c => c.CustomerId === refundOrder.CustomerId);
        if (!customer?.PublicId) {
          toast.error("Customer wallet information not found.");
          setIsRefunding(false);
          return;
        }

        // Process Wallet Transaction First
        const walletRes = await walletService.processTransaction({
          PublicId: customer.PublicId,
          TransactionType: 'Credit',
          Amount: amt,
          Source: 'Refund Transfer',
          ReferenceId: refundOrder.OrderId,
          Notes: refundReason,
          CreatedBy: "Admin"
        });

        if (!walletRes.Success) {
          toast.error("Failed to credit E-Wallet: " + walletRes.Message);
          setIsRefunding(false);
          return;
        }

        // Default to the first available method for the refund record if we don't have a specific E-Wallet ID
        finalRefundMethodId = paymentMethods.length > 0 ? paymentMethods[0].PaymentMethodId : 1;
      }

      const payload = {
        orderId: refundOrder.OrderId,
        refundAmount: amt,
        refundMethodId: finalRefundMethodId,
        reason: refundReason,
        approvedBy: "Admin", // Should be from logged in user context eventually
        createdBy: "Admin"
      };

      const res = await orderRefundService.createRefund(payload);
      if (res.Success) {
        // Update local state to reflect refund
        const isFullRefund = (previouslyRefunded + amt) >= (refundOrder.TotalAmount || 0);

        setDbOrders(prev => prev.map(o =>
          o.OrderId === refundOrder.OrderId
            ? { ...o, PaymentStatus: isFullRefund ? "Refunded" : "Partially Refunded" }
            : o
        ));

        toast.error(refundMethodId === -1 ? `Refund processed and $${amt.toFixed(2)} credited to E-Wallet successfully!` : "Refund processed successfully!");
        setShowRefundModal(false);
      } else {
        toast.error(res.Message || "Failed to process refund.");
      }
    } catch (error: any) {
      toast.error(error?.message || "Error processing refund.");
    } finally {
      setIsRefunding(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0c0c0e] text-foreground font-sans selection:bg-primary/30 overflow-hidden">
      {activeView === "dashboard" && <Header title="Orders" />}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-xs font-semibold text-primary">Processing...</p>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          VIEW 1: ORDERS DASHBOARD (Image 4)
         ---------------------------------------------------- */}
      {activeView === "dashboard" && (
        <div className="p-5 flex-1 flex flex-col space-y-6 overflow-y-auto">

          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {(["All", "In Process", "Completed", "Cancelled"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setOrdersFilter(tab)}
                  className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all duration-300 whitespace-nowrap ${ordersFilter === tab
                    ? "bg-primary text-background shadow-lg shadow-primary/10"
                    : "text-gray-400 hover:text-gray-100 hover:bg-secondary/40"
                    }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Actions: Add Order & Search */}
            <div className="flex items-center gap-4">

              {/* Search Bar */}
              <div className="relative min-w-[280px] bg-secondary border border-border rounded-xl px-4 py-2.5 flex items-center gap-3 focus-within:ring-1 focus-within:ring-primary transition-all">
                <Search className="w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search a name, order or etc"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="bg-transparent text-sm text-foreground focus:outline-none w-full placeholder:text-gray-500"
                />
                {searchText && (
                  <button onClick={() => setSearchText("")} className="text-gray-500 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Add New Order Button */}
              <Button
                onClick={() => {
                  setCart({});
                  setEditingOrderPublicId(null);
                  setActiveView("create_order");
                }}
                className="bg-primary text-background font-bold px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-primary/5 active:scale-95"
              >
                <Plus className="w-5 h-5" />
                Add New Order
              </Button>
            </div>
          </div>

          {/* Orders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {getDisplayOrders().map((order) => (
              <div
                key={order.PublicId}
                className="bg-secondary/60 border border-border/80 rounded-[24px] p-5 space-y-4 hover:border-primary/20 transition-all group hover:bg-secondary/80 flex flex-col"
              >
                {/* Card Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {order.OrderType === "Delivery" ? (
                      <div className="h-10 w-10 rounded-full bg-orange-500/20 border border-orange-500/50 flex items-center justify-center font-bold text-lg">
                        🛵
                      </div>
                    ) : order.OrderType === "Takeaway" ? (
                      <div className="h-10 w-10 rounded-full bg-purple-500/20 border border-purple-500/50 flex items-center justify-center font-bold text-lg">
                        🛍️
                      </div>
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-secondary border border-border flex items-center justify-center font-bold text-sm text-primary">
                        {order.TableNumber || "🍽️"}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <h4 className="font-bold text-gray-100">{order.CustomerName}</h4>
                        <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${
                          order.OrderType === "Delivery"
                            ? "bg-orange-500/15 text-orange-400 border border-orange-500/20"
                            : order.OrderType === "Takeaway"
                            ? "bg-purple-500/15 text-purple-400 border border-purple-500/20"
                            : "bg-primary/15 text-primary border border-primary/20"
                        }`}>
                          {order.OrderType || "Dine-in"}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">Order # {order.OrderNumber}</p>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <span className={`px-3 py-1 rounded-md text-[11px] font-bold tracking-wide uppercase ${order.Status === "Ready"
                    ? "bg-green-500/10 text-green-400 border border-green-500/20"
                    : order.Status === "Completed"
                      ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      : order.Status === "Cancelled"
                        ? "bg-red-500/10 text-red-400 border border-red-500/20"
                        : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}>
                    {order.Status}
                  </span>
                </div>

                {/* Date & Time */}
                <div className="flex items-center justify-between text-xs text-gray-400 bg-black/20 rounded-xl p-3">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{order.DateStr}</span>
                  </div>
                  <span>{order.TimeStr}</span>
                </div>

                {/* Items Table */}
                <div className="space-y-2 flex-1">
                  <div className="grid grid-cols-12 text-[11px] font-bold text-gray-500 uppercase tracking-wider pb-1 border-b border-border/40">
                    <div className="col-span-2">Qty</div>
                    <div className="col-span-7">Items</div>
                    <div className="col-span-3 text-right">Price</div>
                  </div>
                  <div className="space-y-2 overflow-y-auto max-h-[140px] pr-1">
                    {order.items.map((item: any, idx) => (
                      <div key={idx} className="grid grid-cols-12 text-sm text-gray-300 items-center py-0.5 gap-2">
                        <div className="col-span-2 font-medium text-xs text-primary">{String(item.qty).padStart(2, "0")}</div>
                        <div className="col-span-7 flex items-center gap-2 text-xs truncate min-w-0">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-5 h-5 rounded object-cover border border-border/40 shrink-0" />
                          ) : (
                            <div className="w-5 h-5 rounded bg-secondary border border-border/60 flex items-center justify-center text-[7px] font-bold text-primary shrink-0">
                              {item.name.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                          <span className="truncate">{item.name}</span>
                        </div>
                        <div className="col-span-3 text-right text-xs">${(item.price * item.qty).toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pricing & Payment Info */}
                <div className="pt-3 border-t border-border/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">SubTotal</span>
                    <span className="font-bold text-gray-300">${order.SubTotal.toFixed(2)}</span>
                  </div>
                  {(order.TaxAmount > 0) && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Tax</span>
                      <span className="font-medium text-gray-300">${order.TaxAmount.toFixed(2)}</span>
                    </div>
                  )}
                  {(order.DiscountAmount > 0) && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Discount</span>
                      <span className="font-medium text-red-400">-${order.DiscountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  {(order.TipAmount > 0) && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Tip</span>
                      <span className="font-medium text-green-400">${order.TipAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1 mt-1 border-t border-border/20">
                    <span className="text-xs font-bold text-gray-300">Total</span>
                    <span className="text-sm font-bold text-primary">${(order.TotalAmount || order.SubTotal).toFixed(2)}</span>
                  </div>
                  {order.PaymentMethodName && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Payment</span>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wide ${order.PaymentMethodName.toLowerCase().includes("cash")
                        ? "bg-green-500/10 text-green-400 border border-green-500/20"
                        : order.PaymentMethodName.toLowerCase().includes("card") || order.PaymentMethodName.toLowerCase().includes("debit") || order.PaymentMethodName.toLowerCase().includes("credit")
                          ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                          : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                        }`}>
                        {order.PaymentMethodName.toLowerCase().includes("cash") ? "💵" :
                          order.PaymentMethodName.toLowerCase().includes("card") || order.PaymentMethodName.toLowerCase().includes("debit") ? "💳" : "📱"}
                        {order.PaymentMethodName}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    {order.Status !== "Completed" && order.Status !== "Cancelled" && order.OrderType !== "Delivery" && order.OrderType !== "Takeaway" && (
                      <button
                        onClick={() => handleEditClick(order)}
                        className="p-2.5 rounded-xl bg-secondary hover:bg-secondary/80 border border-border text-gray-400 hover:text-white transition-all active:scale-95"
                        title="Edit Order"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                    {order.Status !== "Completed" && (
                      <button
                        onClick={() => handleDeleteClick(order)}
                        className="p-2.5 rounded-xl bg-secondary hover:bg-red-500/10 border border-border hover:border-red-500/20 text-gray-400 hover:text-red-400 transition-all active:scale-95"
                        title="Delete Order"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    {order.Status !== "Completed" && order.Status !== "Cancelled" && (
                      <button
                        onClick={() => handleCancelClick(order)}
                        className="p-2.5 rounded-xl bg-secondary hover:bg-orange-500/10 border border-border hover:border-orange-500/20 text-gray-400 hover:text-orange-400 transition-all active:scale-95"
                        title="Cancel Order"
                      >
                        <XSquare className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {order.Status !== "Completed" && order.Status !== "Cancelled" && (
                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowPinModal(true);
                      }}
                      className="flex-1 bg-primary text-background font-bold py-2.5 rounded-xl text-sm transition-all hover:bg-primary/90 active:scale-95 shadow-md shadow-primary/5"
                    >
                      Pay Bill
                    </button>
                  )}

                  {(order.Status === "Completed" || order.PaymentStatus === "Partially Refunded") && order.PaymentStatus !== "Refunded" && (
                    <button
                      onClick={() => handleOpenRefund(order)}
                      className="flex-1 bg-red-500/10 text-red-400 font-bold py-2 rounded-xl text-xs transition-all hover:bg-red-500/20 active:scale-95 border border-red-500/10 flex justify-center items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Refund
                    </button>
                  )}

                  {order.Status === "Completed" && (
                    <div className="flex w-full gap-2">
                      <button
                        onClick={() => handlePrintReceipt(order)}
                        className="flex-1 bg-white/10 text-white font-bold py-2 rounded-xl text-xs transition-all hover:bg-white/20 active:scale-95 border border-white/10 flex justify-center items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print
                      </button>

                      {submittedFeedbackIds.includes(order.OrderId) ? (
                        <button
                          disabled
                          className="flex-1 bg-white/5 text-gray-500 font-bold py-2 rounded-xl text-xs border border-white/5 flex justify-center items-center gap-1.5 cursor-not-allowed"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-gray-500" />
                          Feedback Done
                        </button>
                      ) : (
                        <button
                          onClick={() => setFeedbackOrder(order)}
                          className="flex-1 bg-yellow-500 text-black font-bold py-2 rounded-xl text-xs transition-all hover:bg-yellow-400 active:scale-95 shadow-md shadow-yellow-500/10 flex justify-center items-center gap-1.5"
                        >
                          <Star className="w-3.5 h-3.5 fill-black text-black" />
                          Feedback
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {getDisplayOrders().length === 0 && (
              <div className="col-span-full py-16 flex flex-col items-center justify-center text-center space-y-3 bg-secondary/20 rounded-[32px] border border-dashed border-border">
                <AlertCircle className="w-10 h-10 text-gray-500" />
                <h4 className="font-bold text-lg text-gray-400">No active orders found</h4>
                <p className="text-xs text-gray-600 max-w-xs">Click the Add New Order button to create a new checkout session.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          VIEW 2: CREATE / EDIT ORDER (Image 2)
         ---------------------------------------------------- */}
      {activeView === "create_order" && (
        <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden">

          {/* Left panel: Categories and Menu Grid */}
          <div className="flex-1 p-6 flex flex-col gap-6 lg:border-r lg:border-border overflow-hidden">

            {/* Header: Back navigation & Held Orders */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={() => {
                    setCart({});
                    setEditingOrderPublicId(null);
                    setActiveView("dashboard");
                  }}
                  className="rounded-full bg-secondary/50 border-none"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-400" />
                </Button>
                <h2 className="text-xl font-bold">Create New Order</h2>
              </div>

              <Button
                variant="secondary"
                onClick={handleViewHeldOrders}
                className="border border-border text-gray-300 font-bold px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-secondary/80 active:scale-95"
              >
                <Clock className="w-4 h-4 text-primary" />
                Held Orders
              </Button>
            </div>

            {/* Search items bar */}
            <div className="relative bg-secondary border border-border rounded-xl px-4 py-2.5 flex items-center gap-3">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search items by name..."
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                className="bg-transparent text-sm focus:outline-none w-full placeholder:text-gray-500"
              />
              {menuSearch && (
                <button onClick={() => setMenuSearch("")} className="text-gray-500 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Categories scroll panel */}
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
              <button
                onClick={() => setSelectedCategory("All")}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all border ${selectedCategory === "All"
                  ? "bg-primary border-primary text-background shadow-md shadow-primary/5"
                  : "bg-secondary border-border text-gray-400 hover:text-white"
                  }`}
              >
                All Menu
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.PublicId}
                  onClick={() => setSelectedCategory(cat.CategoryName)}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all border ${selectedCategory === cat.CategoryName
                    ? "bg-primary border-primary text-background shadow-md shadow-primary/5"
                    : "bg-secondary border-border text-gray-400 hover:text-white"
                    }`}
                >
                  {cat.CategoryName}
                </button>
              ))}
              {activeCombos.length > 0 && (
                <button
                  onClick={() => setSelectedCategory("Combos")}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all border ${selectedCategory === "Combos"
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 border-purple-500 text-white shadow-md shadow-purple-500/20"
                    : "bg-secondary border-border text-gray-400 hover:text-white"
                    }`}
                >
                  🎁 Combos
                </button>
              )}
            </div>

            {/* Menu Items Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto flex-1 pr-2 pb-6">
              {/* Combo cards (when Combos tab selected or in All view) */}
              {(selectedCategory === "Combos" || selectedCategory === "All") && activeCombos
                .filter(combo => {
                  if (menuSearch.trim() !== "") {
                    return combo.ComboName.toLowerCase().includes(menuSearch.toLowerCase());
                  }
                  return true;
                })
                .map((combo) => {
                  const comboKey = `combo_${combo.PublicId}`;
                  const quantity = cart[comboKey] || 0;
                  const childItems = activeComboDetails.filter(cd => cd.ComboId === combo.ComboId);
                  return (
                    <div
                      key={comboKey}
                      className="bg-gradient-to-br from-purple-900/30 to-pink-900/20 border border-purple-500/30 rounded-2xl p-4 flex flex-col space-y-3 group hover:border-purple-400/50 transition-all relative"
                    >
                      {/* Combo Badge */}
                      <div className="absolute top-2 right-2 z-10 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow">
                        COMBO
                      </div>
                      {/* Image */}
                      <div className="w-full aspect-square rounded-xl bg-secondary border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:bg-secondary/60 transition-all font-bold text-xs overflow-hidden">
                        {combo.ProductImage ? (
                          <img src={`${API_IMAGE_BASE}/uploads/ComboMaster/${combo.ProductImage}`} alt={combo.ComboName} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-2xl">🎁</span>
                        )}
                      </div>

                      <div className="flex-1 min-h-[36px]">
                        <h5 className="font-bold text-xs text-gray-200 line-clamp-2">{combo.ComboName}</h5>
                        <span className="text-[10px] text-gray-500">{childItems.length} items included</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="font-bold text-sm text-purple-400">${combo.FinalPrice.toFixed(2)}</span>
                          {combo.OriginalPrice && combo.OriginalPrice > combo.FinalPrice && (
                            <span className="text-[10px] text-gray-500 line-through">${combo.OriginalPrice.toFixed(2)}</span>
                          )}
                        </div>

                        {quantity === 0 ? (
                          <button
                            onClick={() => updateCartQty(comboKey, 1)}
                            className="p-1.5 rounded-lg bg-secondary group-hover:bg-purple-600 group-hover:text-white text-purple-400 border border-purple-500/30 transition-all active:scale-90"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="flex items-center bg-secondary border border-purple-500/30 rounded-lg p-0.5 gap-2">
                            <button
                              onClick={() => updateCartQty(comboKey, -1)}
                              className="p-1 text-gray-400 hover:text-white"
                            >
                              -
                            </button>
                            <span className="text-xs font-bold text-purple-400">{String(quantity).padStart(2, "0")}</span>
                            <button
                              onClick={() => updateCartQty(comboKey, 1)}
                              className="p-1 text-gray-400 hover:text-white"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

              {/* Regular menu items (hidden when Combos tab is active) */}
              {selectedCategory !== "Combos" && menuItems
                .filter((item) => {
                  if (selectedCategory !== "All") {
                    const catObj = categories.find(c => c.CategoryName === selectedCategory);
                    if (catObj && item.CategoryId !== catObj.CategoryId) return false;
                  }
                  if (menuSearch.trim() !== "") {
                    return item.ItemName.toLowerCase().includes(menuSearch.toLowerCase());
                  }
                  return true;
                })
                .map((item) => {
                  const quantity = cart[item.PublicId] || 0;
                  return (
                    <div
                      key={item.PublicId}
                      className="bg-secondary/40 border border-border rounded-2xl p-4 flex flex-col space-y-3 group hover:border-primary/20 transition-all"
                    >
                      {/* Placeholder or image */}
                      <div className="w-full aspect-square rounded-xl bg-secondary border border-border/80 flex items-center justify-center text-primary group-hover:bg-secondary/60 transition-all font-bold text-xs overflow-hidden">
                        {item.ProductImage ? (
                          <img src={`${API_IMAGE_BASE}/uploads/ProductMaster/${item.ProductImage}`} alt={item.ItemName} className="w-full h-full object-cover" />
                        ) : (
                          <span>{item.ItemName.split(" ").map(w => w[0]).join("")}</span>
                        )}
                      </div>

                      <div className="flex-1 min-h-[36px]">
                        <h5 className="font-bold text-xs text-gray-200 line-clamp-2">{item.ItemName}</h5>
                        <span className="text-[10px] text-gray-500">Stock: {item.Stock} items</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-primary">${item.Price.toFixed(2)}</span>

                        {quantity === 0 ? (
                          <button
                            onClick={() => updateCartQty(item.PublicId, 1)}
                            disabled={item.Stock <= 0}
                            className="p-1.5 rounded-lg bg-secondary group-hover:bg-primary group-hover:text-background text-primary border border-border transition-all active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="flex items-center bg-secondary border border-border rounded-lg p-0.5 gap-2">
                            <button
                              onClick={() => updateCartQty(item.PublicId, -1)}
                              className="p-1 text-gray-400 hover:text-white"
                            >
                              -
                            </button>
                            <span className="text-xs font-bold text-primary">{String(quantity).padStart(2, "0")}</span>
                            <button
                              onClick={() => updateCartQty(item.PublicId, 1)}
                              disabled={quantity >= item.Stock}
                              className="p-1 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Right sidebar: Cart and Table Assignment */}
          <div className="w-full lg:w-96 bg-secondary/30 p-6 flex flex-col space-y-4 h-full overflow-y-auto custom-scrollbar">

            {/* Order Type Selector */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-border/40">
                <h3 className="font-bold text-gray-200">Order Type</h3>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(["Dine-in", "Takeaway", "Delivery"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      setOrderType(type);
                      if (type !== "Dine-in") setSelectedTable("");
                    }}
                    className={`py-2 px-1 rounded-xl text-xs font-bold border-2 transition-all ${
                      orderType === type
                        ? type === "Dine-in"
                          ? "bg-primary/15 border-primary text-primary"
                          : type === "Takeaway"
                          ? "bg-purple-500/15 border-purple-500 text-purple-400"
                          : "bg-orange-500/15 border-orange-500 text-orange-400"
                        : "border-border text-gray-500 hover:border-gray-500 hover:text-gray-300"
                    }`}
                  >
                    {type === "Dine-in" ? "🍽️ Dine-in" : type === "Takeaway" ? "🛍️ Takeaway" : "🚚 Delivery"}
                  </button>
                ))}
              </div>
            </div>

            {/* Table Selection Dropdowns */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border/40">
                <h3 className="font-bold text-gray-200">Table & Customer</h3>
                <Utensils className="w-4 h-4 text-primary" />
              </div>
              <div className={orderType === "Dine-in" ? "grid grid-cols-2 gap-3" : "grid grid-cols-1 gap-3"}>
                {orderType === "Dine-in" && (
                  <Dropdown
                    label="Table"
                    value={selectedTable}
                    onChange={(e) => setSelectedTable(e.target.value)}
                    options={tables.map(t => ({ label: `Table ${t.TableNumber}`, value: t.PublicId }))}
                  />
                )}
                <Dropdown
                  label="Customer"
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                  options={
                    Array.from(new Map(customers.map(c => {
                      let name = `${c.FirstName || ""} ${c.LastName || ""}`.trim();
                      if (!name || name === "undefined undefined") {
                        name = "Walk-in Customer";
                      } else if (c.PhoneNumber) {
                        name = `${name} - ${c.PhoneNumber}`;
                      }
                      // Using name as the Map key ensures "Walk-in Customer" only appears once
                      return [name, { label: name, value: c.PublicId }];
                    })).values())
                  }
                />
              </div>

              <div className="space-y-1">
                <Dropdown
                  label="Staff"
                  value={selectedStaff}
                  onChange={(e) => setSelectedStaff(e.target.value)}
                  options={staffs.map(s => ({
                    label: s.FullName || "Unknown",
                    value: s.PublicId
                  }))}
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 flex flex-col space-y-3 min-h-[140px]">
              <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Cart Items</h4>
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[240px]">
                {Object.entries(cart).map(([itemId, qty]) => {
                  if (itemId.startsWith("combo_")) {
                    const comboPublicId = itemId.replace("combo_", "");
                    const combo = activeCombos.find(c => c.PublicId === comboPublicId);
                    if (!combo) return null;
                    return (
                      <div key={itemId} className="flex items-center justify-between bg-purple-900/20 border border-purple-500/30 p-3.5 rounded-xl">
                        <div className="space-y-1 truncate max-w-[180px]">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[8px] font-bold bg-purple-600/80 text-white px-1.5 py-0.5 rounded">COMBO</span>
                            <h5 className="font-bold text-xs text-gray-200 truncate">{combo.ComboName}</h5>
                          </div>
                          <p className="text-[10px] text-gray-500">${combo.FinalPrice.toFixed(2)} x {qty}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-xs text-purple-400">${(combo.FinalPrice * qty).toFixed(2)}</span>
                          <button
                            onClick={() => updateCartQty(itemId, -qty)}
                            className="text-gray-500 hover:text-red-400 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  }
                  const item = menuItems.find(m => m.PublicId === itemId);
                  if (!item) return null;
                  return (
                    <div key={itemId} className="flex items-center justify-between bg-secondary/40 border border-border p-3.5 rounded-xl">
                      <div className="space-y-1 truncate max-w-[180px]">
                        <h5 className="font-bold text-xs text-gray-200 truncate">{item.ItemName}</h5>
                        <p className="text-[10px] text-gray-500">${item.Price.toFixed(2)} x {qty}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-xs text-primary">${(item.Price * qty).toFixed(2)}</span>
                        <button
                          onClick={() => updateCartQty(itemId, -qty)}
                          className="text-gray-500 hover:text-red-400 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {Object.keys(cart).length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-2 border border-dashed border-border rounded-xl">
                    <User className="w-8 h-8 text-gray-600" />
                    <p className="text-xs text-gray-500">Cart is empty</p>
                  </div>
                )}
              </div>
            </div>

            {/* Calculations Summary */}
            <div className="space-y-3 pt-4 border-t border-border/40">
              <div className="flex justify-between text-xs text-gray-400">
                <span>Subtotal</span>
                <span>${getCartTotals().subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>Tax {globalTaxRate}%</span>
                <span>${getCartTotals().tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-2 border-t border-border/30">
                <span>Total</span>
                <span className="text-primary">${getCartTotals().total.toFixed(2)}</span>
              </div>
            </div>

            {/* Actions: Send to Kitchen and Hold */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleHoldOrder}
                disabled={Object.keys(cart).length === 0}
                className="flex-1 bg-secondary border border-border text-gray-300 font-bold py-3.5 rounded-xl transition-all hover:bg-secondary/80 disabled:opacity-50 disabled:pointer-events-none active:scale-95 text-[10px] uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Clock className="w-4 h-4" />
                Hold
              </button>
              <button
                onClick={handleSendToKitchen}
                disabled={Object.keys(cart).length === 0}
                className="flex-[2] bg-primary text-background font-bold py-3.5 rounded-xl transition-all hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none active:scale-95 shadow-lg shadow-primary/5 text-xs uppercase tracking-wider"
              >
                Send To Kitchen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          OVERLAY A: PIN VERIFICATION DRAWER (Image 3)
         ---------------------------------------------------- */}
      {showPinModal && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/70 backdrop-blur-sm animate-fade-in">

          {/* Close Backdrop click */}
          <div className="absolute inset-0 -z-10" onClick={() => {
            setShowPinModal(false);
            setEnteredPin("");
            setPinError(null);
          }} />

          {/* Keypad Drawer Container */}
          <div className="w-full max-w-md h-full bg-secondary border-l border-border flex flex-col justify-center p-12 space-y-6 animate-slide-in-right">

            {/* Header / Pin Status */}
            <div className="text-center space-y-4">
              <h3 className="text-xl font-bold text-gray-100">Enter your PIN</h3>

              {/* Dot Indicators */}
              <div className="flex justify-center items-center gap-3 py-2">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className={`h-4.5 w-4.5 rounded-full border border-border transition-all duration-300 ${idx < enteredPin.length
                      ? "bg-white border-white scale-110 shadow shadow-white"
                      : "bg-secondary"
                      }`}
                  />
                ))}
              </div>

              {pinError && (
                <p className="text-xs text-red-400 font-semibold">{pinError}</p>
              )}
            </div>

            {/* Numeric Keypad Grid */}
            <div className="grid grid-cols-3 gap-4 max-w-[280px] mx-auto">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((num) => (
                <button
                  key={num}
                  onClick={() => handlePinKeypad(num)}
                  className={`h-16 w-16 text-xl font-bold rounded-xl flex items-center justify-center transition-all bg-secondary/80 hover:bg-secondary/40 border border-border active:scale-90 select-none ${num === "0" ? "col-start-2" : ""
                    }`}
                >
                  {num}
                </button>
              ))}
              <button
                onClick={() => handlePinKeypad("x")}
                className="h-16 w-16 text-lg font-bold rounded-xl flex items-center justify-center transition-all bg-secondary/80 hover:bg-red-500/10 border border-border active:scale-90 col-start-3 row-start-4 select-none text-gray-400 hover:text-red-400"
              >
                x
              </button>
            </div>

            {/* Helpful Close action */}
            <Button
              variant="secondary"
              onClick={() => {
                setShowPinModal(false);
                setEnteredPin("");
                setPinError(null);
              }}
              className="w-full py-3.5 rounded-xl border border-border"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          OVERLAY B: PAYMENT SETTLEMENT MODAL (Image 1)
         ---------------------------------------------------- */}
      {showPaymentModal && selectedOrder && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-md p-5 animate-fade-in">

          <div className="w-full max-w-4xl bg-secondary border border-border rounded-[32px] overflow-hidden flex flex-col md:flex-row h-[600px] shadow-2xl animate-scale-up">

            {/* Left Panel: Table summary & payment details */}
            <div className="flex-1 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-border overflow-y-auto">

              {/* Header */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-gray-100">{selectedOrder.TableName}</h3>
                  <Edit2 className="w-4 h-4 text-gray-500 cursor-pointer hover:text-white" />
                </div>
                <p className="text-xs text-gray-500">{selectedOrder.CustomerName}</p>
              </div>

              {/* Items List representation (dense) */}
              <div className="my-4 border-b border-border/40 pb-4">
                <div className="overflow-y-auto max-h-[160px] space-y-3 pr-2 scrollbar-hide">
                  {selectedOrder.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center text-xs text-gray-300 py-1 gap-3">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-6 h-6 rounded object-cover border border-border/40 shrink-0" />
                        ) : (
                          <div className="w-6 h-6 rounded bg-secondary border border-border/60 flex items-center justify-center text-[8px] font-bold text-primary shrink-0">
                            {item.name.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <span className="truncate font-medium">{item.name}</span>
                      </div>
                      <span className="font-bold shrink-0 text-white">${(item.price * item.qty).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals Section */}
              <div className="space-y-2.5 border-b border-border/40 pb-4">
                {(() => {
                  const subTotal = selectedOrder.SubTotal || 0;
                  const activeTaxRate = effectiveTaxRate !== null ? effectiveTaxRate : globalTaxRate;
                  const liveTax = subTotal * (activeTaxRate / 100);
                  const liveTotal = subTotal + liveTax;
                  const tip = parseFloat(appliedTip) || 0;
                  const discount = parseFloat(appliedDiscount) || 0;
                  const grandTotal = liveTotal + tip - discount;
                  return (
                    <>
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>Subtotal</span>
                        <span>${subTotal.toFixed(2)}</span>
                      </div>

                      {/* Tax Row — Read-Only + Override Button */}
                      <div className="flex justify-between items-center text-gray-400">
                        <div className="flex items-center gap-2">
                          <span className="text-xs">Tax {activeTaxRate}%</span>
                          {taxOverrideActive && (
                            <span className="text-[10px] bg-green-500/10 text-green-400 border border-green-500/20 px-1.5 py-0.5 rounded-md font-bold">Override ✓</span>
                          )}
                          {/* Lock icon — read only */}
                          <span className="text-[10px] text-gray-600">🔒</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs">${liveTax.toFixed(2)}</span>
                          {!taxOverrideActive && (
                            <button
                              onClick={() => { setShowOverridePanel(p => !p); setOverridePinError(null); }}
                              className="text-[10px] text-amber-400 border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 rounded-lg hover:bg-amber-500/20 transition-all"
                            >
                              Override →
                            </button>
                          )}
                          {taxOverrideActive && (
                            <button
                              onClick={() => { setTaxOverrideActive(false); setEffectiveTaxRate(null); setOverrideApprovedBy(null); setOverrideReason(""); }}
                              className="text-[10px] text-red-400 border border-red-500/30 bg-red-500/10 px-2 py-0.5 rounded-lg hover:bg-red-500/20 transition-all"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Override Panel */}
                      {showOverridePanel && !taxOverrideActive && (
                        <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3 space-y-2.5 mt-1">
                          <p className="text-[11px] text-amber-400 font-bold uppercase tracking-wider">Manager Authorization Required</p>
                          <input
                            type="password"
                            value={overridePin}
                            onChange={e => { setOverridePin(e.target.value); setOverridePinError(null); }}
                            placeholder="Manager PIN"
                            maxLength={6}
                            className="w-full bg-black/40 border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50"
                          />
                          <input
                            type="number"
                            value={overrideTaxRate}
                            onChange={e => setOverrideTaxRate(e.target.value)}
                            placeholder="Override Tax Rate %"
                            min="0"
                            step="0.01"
                            className="w-full bg-black/40 border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50"
                          />
                          <input
                            type="text"
                            value={overrideReason}
                            onChange={e => setOverrideReason(e.target.value)}
                            placeholder="Reason (e.g. Tax Exempt Customer)"
                            className="w-full bg-black/40 border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50"
                          />
                          {overridePinError && (
                            <p className="text-xs text-red-400">{overridePinError}</p>
                          )}
                          <button
                            disabled={overrideVerifying}
                            onClick={async () => {
                              if (!overridePin) { setOverridePinError("PIN is required"); return; }
                              if (!overrideTaxRate) { setOverridePinError("Override tax rate is required"); return; }
                              if (!overrideReason.trim()) { setOverridePinError("Reason is required"); return; }
                              setOverrideVerifying(true);
                              setOverridePinError(null);
                              try {
                                const res = await taxOverrideService.verifyManagerPin(overridePin);
                                if (res.Success && res.Data) {
                                  setOverrideApprovedBy(res.Data);
                                  setEffectiveTaxRate(parseFloat(overrideTaxRate));
                                  setTaxOverrideActive(true);
                                  setShowOverridePanel(false);
                                  setOverridePin("");
                                } else {
                                  setOverridePinError(res.Message || "Invalid PIN or unauthorized");
                                }
                              } catch {
                                setOverridePinError("Verification failed. Try again.");
                              } finally {
                                setOverrideVerifying(false);
                              }
                            }}
                            className="w-full bg-amber-500 text-black font-bold py-2 rounded-xl text-xs hover:bg-amber-400 transition-all disabled:opacity-50"
                          >
                            {overrideVerifying ? "Verifying..." : "Apply Override"}
                          </button>
                        </div>
                      )}

                      <div className="flex justify-between text-xs text-gray-400">
                        <span>Discount</span>
                        <span className="text-red-400">-${discount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>Tip</span>
                        <span className="text-primary">+${tip.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-base font-bold pt-2 border-t border-border/30">
                        <span>Total</span>
                        <span className="text-primary">${grandTotal.toFixed(2)}</span>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Received Cash Input & Split Payments */}
              <div className="space-y-2">
                {(() => {
                  const subTotal = selectedOrder.SubTotal || 0;
                  const activeTaxRate = effectiveTaxRate !== null ? effectiveTaxRate : globalTaxRate;
                  const liveTax = subTotal * (activeTaxRate / 100);
                  const liveTotal = subTotal + liveTax;
                  const tip = parseFloat(appliedTip) || 0;
                  const discount = parseFloat(appliedDiscount) || 0;
                  const grandTotal = liveTotal + tip - discount;

                  const sumPaid = partialPayments.reduce((acc, p) => acc + p.Amount, 0);
                  const remaining = Math.max(0, grandTotal - sumPaid);
                  const change = Math.max(0, sumPaid + (parseFloat(receivedAmount) || 0) - grandTotal);

                  return (
                    <>
                      {/* Partial Payments List */}
                      {partialPayments.length > 0 && (
                        <div className="bg-black/20 p-2 rounded-xl border border-border/50 mb-3 space-y-2">
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider pl-1">Partial Payments Recorded</label>
                          {partialPayments.map((p, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs bg-secondary/30 px-3 py-1.5 rounded-lg border border-border/30">
                              <span className="text-gray-300 font-medium">Payment {idx + 1} - {p.Name}</span>
                              <div className="flex items-center gap-3">
                                <span className="text-primary font-bold">${p.Amount.toFixed(2)}</span>
                                <button onClick={() => {
                                  setPartialPayments(prev => prev.filter((_, i) => i !== idx));
                                }} className="text-red-400 hover:text-red-300 transition-colors">
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex justify-between text-xs text-gray-400">
                        <span>Remaining Balance: <strong className="text-white">${remaining.toFixed(2)}</strong></span>
                        <span className="text-green-400">Change: ${change.toFixed(2)}</span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={receivedAmount}
                          onChange={(e) => setReceivedAmount(e.target.value)}
                          placeholder={remaining.toFixed(2)}
                          className="flex-1 bg-black/40 border border-border px-4 py-2.5 rounded-xl font-bold text-sm text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        <button
                          disabled={!receivedAmount || isNaN(parseFloat(receivedAmount)) || parseFloat(receivedAmount) <= 0 || remaining === 0}
                          onClick={() => {
                            const amt = parseFloat(receivedAmount);
                            if (amt > 0) {
                              const dbPaymentMethodId = paymentMethodId || (paymentMethods.length > 0 ? paymentMethods[0].PaymentMethodId : 1);
                              const name = paymentMethods.find(m => m.PaymentMethodId === dbPaymentMethodId)?.PaymentMethodName || "Unknown";
                              setPartialPayments(prev => [...prev, {
                                PaymentMethodId: dbPaymentMethodId,
                                Amount: amt,
                                Name: name
                              }]);
                              setReceivedAmount("");
                            }
                          }}
                          className="bg-secondary border border-border text-xs font-bold text-white px-4 rounded-xl hover:bg-secondary/80 transition-all disabled:opacity-50"
                        >
                          Add
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Payment Methods Grid - from API */}
              <div className="space-y-2 pt-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Payment Method</label>
                {paymentMethods.length === 0 ? (
                  <p className="text-xs text-gray-500 italic py-2">Loading payment methods...</p>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    {paymentMethods.map((method) => {
                      const isActive = paymentMethodId === method.PaymentMethodId;
                      const name: string = method.PaymentMethodName || "";
                      const icon = name.toLowerCase().includes("cash") ? Coins
                        : name.toLowerCase().includes("card") || name.toLowerCase().includes("debit") || name.toLowerCase().includes("credit") ? CreditCard
                          : Wallet;
                      const Icon = icon;
                      return (
                        <button
                          key={method.PaymentMethodId}
                          onClick={() => setPaymentMethodId(method.PaymentMethodId)}
                          className={`py-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all select-none ${isActive
                            ? "bg-primary border-primary text-background shadow shadow-primary/10"
                            : "bg-secondary border-border text-gray-400 hover:text-white"
                            }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-[10px] font-bold leading-tight text-center px-1">{name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Card Details / UPI form - Conditionally rendered */}
              {(() => {
                const selectedMethod = paymentMethods.find(m => m.PaymentMethodId === paymentMethodId);
                const methodName = selectedMethod?.PaymentMethodName?.toLowerCase() || "";
                const isCard = methodName.includes("card") || methodName.includes("debit") || methodName.includes("credit");
                const isUpi = methodName.includes("upi");

                if (isCard) {
                  return (
                    <div className="space-y-3 pt-4 border-t border-border/40 mt-4">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Card Details</label>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <input
                            type="text"
                            value={cardHolderName}
                            onChange={(e) => setCardHolderName(e.target.value)}
                            placeholder="Card Holder Name"
                            className="w-full bg-black/40 border border-border px-3 py-2.5 rounded-xl font-medium text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                        </div>
                        <div>
                          <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim())}
                            placeholder="Card Number"
                            maxLength={19}
                            className="w-full bg-black/40 border border-border px-3 py-2.5 rounded-xl font-medium text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                        </div>
                      </div>
                    </div>
                  );
                }

                if (isUpi) {
                  const subTotal = selectedOrder.SubTotal || 0;
                  const activeTaxRate = effectiveTaxRate !== null ? effectiveTaxRate : globalTaxRate;
                  const liveTax = subTotal * (activeTaxRate / 100);
                  const liveTotal = subTotal + liveTax;
                  const tip = parseFloat(appliedTip) || 0;
                  const discount = parseFloat(appliedDiscount) || 0;
                  const grandTotal = liveTotal + tip - discount;

                  const sumPaid = partialPayments.reduce((acc, p) => acc + p.Amount, 0);
                  const remaining = Math.max(0, grandTotal - sumPaid);

                  // Construct UPI payment string
                  const upiString = `upi://pay?pa=test_pos_merchant_12345@ybl&pn=Arth&am=${remaining.toFixed(2)}&cu=INR`;

                  return (
                    <div className="space-y-3 pt-4 border-t border-border/40 mt-4">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">UPI Payment Details</label>
                      <div className="flex flex-col items-center justify-center py-3 bg-secondary/50 border border-border/60 rounded-xl gap-2">
                        <div className="bg-white rounded-xl p-3 shadow-inner flex items-center justify-center">
                          <QRCodeSVG value={upiString} size={112} level="M" includeMargin={false} />
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium mt-1">Scan QR Code to Pay ${remaining.toFixed(2)}</span>
                      </div>
                      <div>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="UPI Reference No. or ID"
                          className="w-full bg-black/40 border border-border px-3 py-2.5 rounded-xl font-medium text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                      </div>
                    </div>
                  );
                }

                return null;
              })()}

              {/* Final Complete Action */}
              <button
                disabled={(() => {
                  const subTotal = selectedOrder.SubTotal || 0;
                  const activeTaxRate = effectiveTaxRate !== null ? effectiveTaxRate : globalTaxRate;
                  const liveTax = subTotal * (activeTaxRate / 100);
                  const liveTotal = subTotal + liveTax;
                  const tip = parseFloat(appliedTip) || 0;
                  const discount = parseFloat(appliedDiscount) || 0;
                  const grandTotal = liveTotal + tip - discount;

                  const sumPaid = partialPayments.reduce((acc, p) => acc + p.Amount, 0);
                  const currentInput = parseFloat(receivedAmount) || 0;

                  // If no partial payments and no specific amount entered, fallback pays the full bill automatically.
                  if (sumPaid === 0 && currentInput === 0) return false;

                  // Otherwise, total paid + current input must be >= grand total
                  if (sumPaid + currentInput < grandTotal - 0.01) return true;

                  return false;
                })()}
                onClick={handleCompleteOrder}
                className="w-full bg-primary text-background font-bold py-3.5 rounded-xl mt-4 transition-all hover:bg-primary/90 text-xs uppercase tracking-wider select-none active:scale-95 shadow-lg shadow-primary/5 disabled:opacity-50 disabled:pointer-events-none disabled:bg-gray-600"
              >
                Order Completed
              </button>
            </div>

            {/* Right Panel: Numeric Keypad */}
            <div className="w-full md:w-[360px] bg-black/20 p-6 flex flex-col justify-between items-center space-y-6">

              {/* Toggle switch for Tip / Discount */}
              <div className="flex bg-secondary border border-border/60 rounded-xl p-1 gap-1 w-full max-w-[240px]">
                <button
                  onClick={() => setKeypadMode("tip")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${keypadMode === "tip" ? "bg-primary text-background shadow-sm" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
                >Tip</button>
                <button
                  onClick={() => setKeypadMode("discount")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${keypadMode === "discount" ? "bg-primary text-background shadow-sm" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
                >Discount</button>
              </div>

              {/* Title & Large Display */}
              <div className="text-center space-y-2">
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider">{keypadMode === "tip" ? "Tips Amount" : "Discount Amount"}</h4>
                <div className="text-2xl font-extrabold text-white">${parseFloat(keypadMode === "tip" ? enteredTip : enteredDiscount).toFixed(2)}</div>
              </div>

              {/* Keypad Grid */}
              <div className="grid grid-cols-3 gap-3 max-w-[240px] w-full">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleKeypad(num)}
                    className={`h-14 w-14 text-lg font-bold rounded-xl flex items-center justify-center bg-secondary border border-border/80 hover:bg-secondary/40 active:scale-90 transition-all select-none ${num === "0" ? "col-start-2" : ""
                      }`}
                  >
                    {num}
                  </button>
                ))}
                <button
                  onClick={() => handleKeypad("x")}
                  className="h-14 w-14 text-sm font-bold rounded-xl flex items-center justify-center bg-secondary border border-border/80 hover:bg-red-500/10 text-gray-400 hover:text-red-400 active:scale-90 transition-all col-start-3 row-start-4 select-none"
                >
                  x
                </button>
              </div>

              {/* Action Buttons: Print Receipt & Apply */}
              <div className="w-full flex items-center justify-between gap-4 pt-4 border-t border-border/30">

                {/* Print Receipt Link */}
                <button
                  onClick={handlePrintReceipt}
                  className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5 font-bold transition-all"
                >
                  <Printer className="w-4 h-4 text-primary" />
                  Print Receipt
                </button>

                {/* Apply Button */}
                <button
                  onClick={() => {
                    if (keypadMode === "tip") {
                      setAppliedTip(enteredTip);
                      toast.error(`Tip of $${parseFloat(enteredTip).toFixed(2)} applied successfully!`);
                    } else {
                      setAppliedDiscount(enteredDiscount);
                      toast.error(`Discount of $${parseFloat(enteredDiscount).toFixed(2)} applied successfully!`);
                    }
                  }}
                  className="bg-primary text-background font-bold px-6 py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all hover:bg-primary/90 active:scale-95 shadow shadow-primary/5"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* Absolute close button */}
            <button
              onClick={() => {
                setShowPaymentModal(false);
                setSelectedOrder(null);
                setEnteredTip("0.00");
                setAppliedTip("0.00");
                setEnteredDiscount("0.00");
                setAppliedDiscount("0.00");
                setReceivedAmount("");
                setPartialPayments([]);
                setCardHolderName("");
                setCardNumber("");
                setUpiId("");

                // Clear override states
                setTaxOverrideActive(false);
                setEffectiveTaxRate(null);
                setShowOverridePanel(false);
                setOverridePin("");
                setOverrideTaxRate("");
                setOverrideReason("");
                setOverridePinError(null);
                setOverrideApprovedBy(null);
              }}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hover:bg-secondary/50 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          OVERLAY C: HELD ORDERS MODAL
         ---------------------------------------------------- */}
      {showHeldOrdersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-2xl bg-secondary border border-border rounded-3xl overflow-hidden flex flex-col max-h-[80vh] shadow-2xl animate-scale-up">

            <div className="flex items-center justify-between p-5 border-b border-border/60">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-xl">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-gray-100">Held Orders</h3>
              </div>
              <button
                onClick={() => setShowHeldOrdersModal(false)}
                className="p-2 text-gray-400 hover:text-white hover:bg-black/20 rounded-full transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              {loadingHeldOrders ? (
                <div className="py-10 text-center text-gray-400 text-sm">Loading held orders...</div>
              ) : heldOrdersList.length === 0 ? (
                <div className="py-12 flex flex-col items-center text-center space-y-3">
                  <AlertCircle className="w-12 h-12 text-gray-600" />
                  <p className="text-gray-400 font-medium">No held orders found.</p>
                </div>
              ) : (
                heldOrdersList.map((order, index) => {
                  const tableId = order.TableId || (order as any).tableId;
                  const customerId = order.CustomerId || (order as any).customerId;
                  const table = tables.find(t => t.TableId === tableId);
                  const customer = customers.find(c => c.CustomerId === customerId);
                  const customerName = customer ? `${customer.FirstName} ${customer.LastName}` : "Walk-in";
                  const refNumber = order.HoldReferenceNumber || (order as any).holdReferenceNumber;
                  const totalAmount = order.TotalAmount || (order as any).totalAmount || 0;
                  const createdAt = order.CreatedAt || (order as any).createdAt;
                  const key = order.HoldOrderId || (order as any).holdOrderId || order.PublicId || (order as any).publicId || index;

                  return (
                    <div key={key} className="bg-black/30 border border-border/50 rounded-2xl p-4 flex items-center justify-between hover:border-primary/30 transition-all">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-bold text-gray-200">{refNumber}</h4>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold border bg-amber-500/10 text-amber-400 border-amber-500/20">
                            On Hold
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <span>{table ? `Table ${table.TableNumber}` : "No Table"}</span>
                          <span>•</span>
                          <span>{customerName}</span>
                          <span>•</span>
                          <span className="font-bold text-primary">${totalAmount.toFixed(2)}</span>
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {createdAt ? new Date(createdAt).toLocaleString() : ""}
                        </div>
                      </div>
                      <button
                        onClick={() => handleResumeHoldOrder(order)}
                        className="bg-primary/10 text-primary border border-primary/20 font-bold px-5 py-2.5 rounded-xl hover:bg-primary hover:text-background transition-all active:scale-95 text-xs tracking-wide"
                      >
                        Resume Order
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {feedbackOrder && (
        <FeedbackModal
          orderId={feedbackOrder.OrderId || 0}
          customerId={feedbackOrder.CustomerId || 0}
          onClose={() => setFeedbackOrder(null)}
          onSuccess={() => {
            setSubmittedFeedbackIds(prev => [...prev, feedbackOrder.OrderId]);
          }}
        />
      )}
      {/* =======================================================
          OVERLAY G: REFUND MODAL
      ======================================================= */}
      {showRefundModal && refundOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-secondary border border-border rounded-3xl overflow-hidden flex flex-col shadow-2xl animate-scale-up">

            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-border/60">
              <div>
                <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
                  <RotateCcw className="w-5 h-5 text-red-400" />
                  Issue Refund
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">Order {refundOrder.OrderNumber} • {refundOrder.CustomerName}</p>
              </div>
              <button
                onClick={() => setShowRefundModal(false)}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">

              {/* Amounts Summary */}
              <div className="flex bg-black/30 rounded-xl p-4 gap-4 border border-border/40">
                <div className="flex-1">
                  <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Total Order</p>
                  <p className="text-lg font-black text-gray-200">${(refundOrder.TotalAmount || 0).toFixed(2)}</p>
                </div>
                <div className="w-px bg-border/40"></div>
                <div className="flex-1">
                  <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Already Refunded</p>
                  <p className="text-lg font-black text-amber-400">${previouslyRefunded.toFixed(2)}</p>
                </div>
              </div>

              {/* Amount Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400">Refund Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">$</span>
                  <input
                    type="number"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    className="w-full bg-black/40 border border-border rounded-xl pl-8 pr-4 py-3 font-bold text-lg text-white focus:outline-none focus:border-red-400/50"
                    placeholder="0.00"
                    max={(refundOrder.TotalAmount || 0) - previouslyRefunded}
                  />
                </div>
              </div>

              {/* Payment Method Dropdown */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400">Refund Method</label>
                <div className="relative">
                  <select
                    value={refundMethodId}
                    onChange={(e) => setRefundMethodId(Number(e.target.value))}
                    className="w-full bg-black/40 border border-border rounded-xl px-4 py-3 text-sm font-medium text-gray-200 focus:outline-none focus:border-red-400/50 appearance-none pr-10"
                  >
                    <option value={0} disabled>Select Method</option>
                    {paymentMethods.map(pm => (
                      <option key={pm.PaymentMethodId} value={pm.PaymentMethodId}>
                        {pm.PaymentMethodName}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Reason Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400">Refund Reason</label>
                <textarea
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full bg-black/40 border border-border rounded-xl px-4 py-3 text-sm text-gray-200 focus:outline-none focus:border-red-400/50 min-h-[80px]"
                  placeholder="e.g. Item missing, Customer unhappy"
                ></textarea>
              </div>

            </div>

            {/* Footer */}
            <div className="p-5 border-t border-border/60 flex gap-3">
              <button
                onClick={() => setShowRefundModal(false)}
                className="flex-1 bg-secondary text-gray-300 font-bold py-3.5 rounded-xl border border-border hover:bg-secondary/80 transition-all text-xs uppercase"
              >
                Cancel
              </button>
              <button
                onClick={handleRefundSubmit}
                disabled={isRefunding || Number(refundAmount) <= 0 || refundReason.trim() === ""}
                className="flex-[2] bg-red-500/10 text-red-400 border border-red-500/20 font-bold py-3.5 rounded-xl hover:bg-red-500 hover:text-white transition-all text-xs uppercase disabled:opacity-50"
              >
                {isRefunding ? "Processing..." : "Confirm Refund"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
