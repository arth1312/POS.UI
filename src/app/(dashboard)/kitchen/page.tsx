"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { orderService } from "@/services/order-service";
import { reservationService } from "@/services/reservation-service";
import { menuItemsService } from "@/services/menu-items-service";
import { comboMasterService } from "@/services/combo-master-service";
import {
  OrderMasterResponse,
  OrderDetailResponse,
  TableMasterResponse,
  MenuItemsResponse,
  ComboMasterResponse
} from "@/types/api";
import { Clock, ChefHat, Check, Utensils, Loader2 } from "lucide-react";
import { toast, ToastContainer } from "@/components/ui/Toast";

type KitchenStatus = "Pending" | "Accepted" | "Preparing" | "Ready";

interface KDSItem {
  publicId: string;
  orderId: number;
  itemId: number;
  itemName: string;
  quantity: number;
  kitchenStatus: KitchenStatus;
  tableNumber: string;
  orderNumber: string;
  orderType: string;
  createdAt: string;
  originalDetail: OrderDetailResponse;
  originalOrder: OrderMasterResponse;
}

export default function KitchenPage() {
  const [items, setItems] = useState<KDSItem[]>([]);
  const [loading, setLoading] = useState(true);

  // We need menus, tables, and orders to resolve names
  const [menuItems, setMenuItems] = useState<MenuItemsResponse[]>([]);
  const [tables, setTables] = useState<TableMasterResponse[]>([]);
  const [orders, setOrders] = useState<OrderMasterResponse[]>([]);
  const [combos, setCombos] = useState<ComboMasterResponse[]>([]);

  const fetchKDSData = async () => {
    try {
      setLoading(true);
      const [detailsData, ordersData, menuData, tablesData, combosData] = await Promise.all([
        orderService.getOrderDetails(),
        orderService.getOrders(),
        menuItemsService.getMenuItems("", 1, 1000, "All", "All"),
        reservationService.getTables(),
        comboMasterService.getComboMaster("", 1, 500)
      ]);

      setMenuItems(menuData || []);
      setTables(tablesData || []);
      setOrders(ordersData || []);
      const comboList = Array.isArray(combosData) ? combosData : [];
      setCombos(comboList);

      // Filter details for active orders
      const activeOrders = ordersData.filter((o: any) => o.Status !== "Completed" && o.Status !== "Cancelled");
      const activeOrderIds = new Set(activeOrders.map((o: any) => o.OrderId));

      const kdsItems: KDSItem[] = [];

      for (const d of detailsData) {
        if (!activeOrderIds.has(d.OrderId)) continue;

        // Skip combo child rows — only show parent row or regular items
        const isComboChild = d.ComboId && !d.IsComboParent;
        if (isComboChild) continue;

        const order = activeOrders.find((o: any) => o.OrderId === d.OrderId);
        const tableId = order?.TableId ?? (order as any)?.tableId;
        // eslint-disable-next-line eqeqeq
        const table = tablesData.find((t: any) => t.TableId == tableId);

        // Resolve item name: combo parent → combo name, regular → menu item name
        let itemName: string;
        if (d.IsComboParent && d.ComboId) {
          const combo = comboList.find((c: ComboMasterResponse) => c.ComboId === d.ComboId);
          itemName = combo ? `🎁 ${combo.ComboName}` : `Combo #${d.ComboId}`;
        } else {
          const menuItem = menuData.find((m: any) => m.ItemId === d.ItemId);
          itemName = menuItem ? menuItem.ItemName : `Item #${d.ItemId}`;
        }

        let kStatus = d.KitchenStatus as string;
        if (!kStatus || kStatus === "In Process" || kStatus === "") {
          kStatus = "Pending";
        }

        kdsItems.push({
          publicId: d.PublicId,
          orderId: d.OrderId || 0,
          itemId: d.ItemId || 0,
          itemName,
          quantity: d.Quantity || 0,
          kitchenStatus: kStatus as KitchenStatus,
          tableNumber: table ? table.TableNumber : "??",
          orderNumber: order?.OrderNumber || "N/A",
          orderType: order?.OrderType || "Dine-In",
          createdAt: order?.CreatedAt || new Date().toISOString(),
          originalDetail: d,
          originalOrder: order!
        });
      }

      setItems(kdsItems);
    } catch (err) {
      console.error("Error fetching KDS data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKDSData();
    // Auto-refresh every 30 seconds for KDS
    const interval = setInterval(() => {
      fetchKDSData();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const STATUS_LABELS: Record<KitchenStatus, { title: string; msg: string }> = {
    Accepted: { title: "Order Accepted ✅", msg: "Item accepted by kitchen" },
    Preparing: { title: "Preparing 🍳", msg: "Chef has started preparing" },
    Ready: { title: "Item Ready! 🔔", msg: "Item is ready for dispatch" },
    Pending: { title: "Pending", msg: "" },
  };

  const changeStatus = async (item: KDSItem, newStatus: KitchenStatus) => {
    try {
      // Optimistic update
      setItems(prev => prev.map(i => i.publicId === item.publicId ? { ...i, kitchenStatus: newStatus } : i));

      // Update API
      await orderService.updateKitchenStatus({
        PublicId: item.publicId,
        KitchenStatus: newStatus,
        UpdatedBy: "KitchenStaff"
      });

      // Show toast notification
      if (newStatus === "Accepted") {
        toast.kitchen("Order Accepted ✅", `${item.itemName} (Order ${item.orderNumber}) accepted`);
      } else if (newStatus === "Preparing") {
        toast.kitchen("Now Preparing 🍳", `Chef started preparing ${item.itemName}`);
      } else if (newStatus === "Ready") {
        toast.success("Item Ready! 🔔", `${item.itemName} is ready for dispatch`);
      }

      // Check if all items for this order are now "Ready"
      if (newStatus === "Ready") {
        const orderItems = items.filter(i => i.orderId === item.orderId);
        const otherItems = orderItems.filter(i => i.publicId !== item.publicId);
        const allOthersReady = otherItems.every(i => i.kitchenStatus === "Ready");

        if (allOthersReady && item.originalOrder.Status !== "Ready") {
          // Auto update order to Ready using USP_UpdateDeliveryStatus SP
          await orderService.updateDeliveryStatus(
            item.originalOrder.PublicId,
            "Ready",
            "System"
          );
          toast.delivery("Order Ready for Dispatch! 🛵", `Order ${item.orderNumber} moved to delivery pipeline`);
        }
      }
    } catch (err) {
      console.error("Failed to change status", err);
      toast.error("Update Failed", "Could not update status. Please try again.");
      fetchKDSData(); // revert
    }
  };

  const getElapsedTime = (dateStr: string) => {
    const start = new Date(dateStr).getTime();
    const now = new Date().getTime();
    const diffMins = Math.floor((now - start) / 60000);
    if (diffMins < 1) return "Just now";
    return `${diffMins}m ago`;
  };

  const columns: { title: string; status: KitchenStatus; color: string; icon: any }[] = [
    { title: "Pending", status: "Pending", color: "border-gray-500", icon: Clock },
    { title: "Accepted", status: "Accepted", color: "border-blue-500", icon: Check },
    { title: "Preparing", status: "Preparing", color: "border-amber-500", icon: ChefHat },
    { title: "Ready", status: "Ready", color: "border-green-500", icon: Utensils },
  ];

  return (
    <div className="flex flex-col h-screen bg-[#0c0c0e] text-white">
      <ToastContainer />
      <Header title="Order Pipeline" />

      {loading && items.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="flex-1 p-5 overflow-x-auto">
          <div className="flex gap-5 h-full min-w-max">
            {columns.map((col) => (
              <div key={col.status} className={`w-80 flex flex-col bg-[#1a1a1c] border-t-4 ${col.color} rounded-xl overflow-hidden`}>
                <div className="p-4 bg-white/5 flex items-center justify-between border-b border-border/50">
                  <div className="flex items-center gap-2">
                    <col.icon className={`w-5 h-5 ${col.color.replace('border-', 'text-')}`} />
                    <h3 className="font-bold">{col.title}</h3>
                  </div>
                  <div className="bg-white/10 px-2.5 py-1 rounded-full text-xs font-bold">
                    {items.filter(i => i.kitchenStatus === col.status).length}
                  </div>
                </div>

                <div className="flex-1 p-3 space-y-3 overflow-y-auto custom-scrollbar">
                  {items.filter(i => i.kitchenStatus === col.status).map(item => (
                    <div key={item.publicId} className="bg-secondary/40 border border-border/80 rounded-lg p-4 hover:border-primary/40 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          {item.orderType === "Delivery" ? (
                            <div className="text-xs text-orange-400 font-bold bg-orange-400/10 px-2 py-0.5 rounded-full inline-block mb-1 border border-orange-400/20">DELIVERY 🛵</div>
                          ) : item.orderType === "Takeaway" ? (
                            <div className="text-xs text-purple-400 font-bold bg-purple-400/10 px-2 py-0.5 rounded-full inline-block mb-1 border border-purple-400/20">TAKEAWAY 🛍️</div>
                          ) : (
                            <div className="text-xs text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full inline-block mb-1 border border-primary/20">
                              DINE-IN 🍽️ {item.tableNumber ? `· Table ${item.tableNumber}` : ""}
                            </div>
                          )}
                          <div className="text-[10px] text-gray-500">Order {item.orderNumber}</div>
                        </div>
                        <div className="text-xs text-gray-400 bg-black/20 px-2 py-1 rounded">
                          {getElapsedTime(item.createdAt)}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 my-3">
                        <div className="bg-primary/20 text-primary w-8 h-8 rounded flex items-center justify-center font-bold text-lg">
                          {item.quantity}x
                        </div>
                        <div className="font-medium text-gray-200">
                          {item.itemName}
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4">
                        {col.status === "Pending" && (
                          <button onClick={() => changeStatus(item, "Accepted")} className="flex-1 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 py-1.5 rounded text-xs font-bold transition-colors">Accept</button>
                        )}
                        {col.status === "Accepted" && (
                          <button onClick={() => changeStatus(item, "Preparing")} className="flex-1 bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 py-1.5 rounded text-xs font-bold transition-colors">Prepare</button>
                        )}
                        {col.status === "Preparing" && (
                          <button onClick={() => changeStatus(item, "Ready")} className="flex-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 py-1.5 rounded text-xs font-bold transition-colors">Mark Ready</button>
                        )}
                        {col.status === "Ready" && (
                          <div className="flex-1 text-center text-green-500/50 text-xs py-1.5 border border-green-500/20 rounded">
                            Done
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
