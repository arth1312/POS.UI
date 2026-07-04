"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { orderService } from "@/services/order-service";
import { reservationService } from "@/services/reservation-service";
import {
  OrderMasterResponse,
  TableMasterResponse,
  CustomerMasterResponse
} from "@/types/api";
import { Clock, Utensils, Loader2, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { toast, ToastContainer } from "@/components/ui/Toast";

type DeliveryStatus = "Ready" | "Serving" | "Served" | "Cancelled";

interface DeliveryItem {
  publicId: string;
  orderId: number;
  orderNumber: string;
  status: DeliveryStatus;
  tableNumber: string;
  customerName: string;
  createdAt: string;
  totalAmount: number;
  trackingNumber?: string;
  originalOrder: OrderMasterResponse;
}

export default function DeliveryPage() {
  const [items, setItems] = useState<DeliveryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDeliveryData = async () => {
    try {
      setLoading(true);
      const [ordersData, tablesData, customersData] = await Promise.all([
        orderService.getOrders(),
        reservationService.getTables(),
        reservationService.getCustomers()
      ]);

      const deliveryItems: DeliveryItem[] = [];

      for (const o of ordersData || []) {
        // Filter out "In Process" and "Completed" (unless we map Served to Completed)
        // Wait, "Completed" in the main POS might be equivalent to "Served" plus paid.
        // Let's just track everything that is Ready, Serving, Served, Cancelled.
        const status = o.Status as DeliveryStatus;
        if (["Ready", "Serving", "Served", "Cancelled"].includes(status)) {
          const table = tablesData?.find((t: any) => t.TableId === o.TableId);
          const customer = customersData?.find((c: any) => c.CustomerId === o.CustomerId);
          let customerName = customer ? `${customer.FirstName || ""} ${customer.LastName || ""}`.trim() : "Walk-in";
          if (!customerName || customerName === "undefined undefined") customerName = "Walk-in";

          deliveryItems.push({
            publicId: o.PublicId,
            orderId: o.OrderId || 0,
            orderNumber: o.OrderNumber || o.OrderId?.toString() || "N/A",
            status: status,
            tableNumber: table ? table.TableNumber : "??",
            customerName: customerName,
            createdAt: o.CreatedAt || new Date().toISOString(),
            totalAmount: o.TotalAmount || 0,
            trackingNumber: (o as any).TrackingNumber,
            originalOrder: o
          });
        }
      }

      setItems(deliveryItems);
    } catch (err) {
      console.error("Error fetching Delivery data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveryData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDeliveryData();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const changeStatus = async (item: DeliveryItem, newStatus: DeliveryStatus) => {
    try {
      // Optimistic update
      setItems(prev => prev.map(i => i.publicId === item.publicId ? { ...i, status: newStatus } : i));

      // Update API using the new specialized delivery status endpoint
      await orderService.updateDeliveryStatus(item.publicId, newStatus, "Waitstaff");

      // Show toast notification
      const orderType = item.originalOrder.OrderType;
      if (newStatus === "Serving") {
        if (orderType === "Delivery") {
          toast.delivery("Out for Delivery 🛵", `Order ${item.orderNumber} sent for delivery to ${item.customerName}`);
        } else if (orderType === "Takeaway") {
          toast.delivery("Handed to Customer 🛍️", `Order ${item.orderNumber} handed to ${item.customerName}`);
        } else {
          toast.delivery("Serving 🍽️", `Order ${item.orderNumber} being served to ${item.tableNumber}`);
        }
      } else if (newStatus === "Served") {
        if (orderType === "Delivery") {
          toast.success("Delivered! ✅", `Order ${item.orderNumber} delivered to ${item.customerName}`);
        } else {
          toast.success("Order Complete! ✅", `Order ${item.orderNumber} successfully served`);
        }
      }
    } catch (err) {
      console.error("Failed to change status", err);
      toast.error("Update Failed", "Could not update delivery status. Please try again.");
      fetchDeliveryData(); // revert
    }
  };

  const getElapsedTime = (dateStr: string) => {
    const start = new Date(dateStr).getTime();
    const now = new Date().getTime();
    const diffMins = Math.floor((now - start) / 60000);
    if (diffMins < 1) return "Just now";
    return `${diffMins}m ago`;
  };

  const columns: { title: string; status: DeliveryStatus; color: string; icon: any }[] = [
    { title: "Ready for Dispatch", status: "Ready", color: "border-blue-500", icon: Utensils },
    { title: "In Transit / Serving", status: "Serving", color: "border-amber-500", icon: ArrowRight },
    { title: "Completed / Served", status: "Served", color: "border-green-500", icon: CheckCircle2 },
    { title: "Cancelled", status: "Cancelled", color: "border-red-500", icon: XCircle },
  ];

  return (
    <div className="flex flex-col h-screen bg-[#0c0c0e] text-white">
      <ToastContainer />
      <Header title="Delivery & Service Pipeline" />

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
                    {items.filter(i => i.status === col.status).length}
                  </div>
                </div>

                <div className="flex-1 p-3 space-y-3 overflow-y-auto custom-scrollbar">
                  {items.filter(i => i.status === col.status).map(item => (
                    <div key={item.publicId} className="bg-secondary/40 border border-border/80 rounded-lg p-4 hover:border-primary/40 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-3">
                           {item.originalOrder.OrderType === "Delivery" ? (
                             <div className="h-10 w-10 rounded-full bg-orange-500/20 border border-orange-500/50 flex items-center justify-center font-bold text-lg">
                               🛵
                             </div>
                           ) : item.originalOrder.OrderType === "Takeaway" ? (
                             <div className="h-10 w-10 rounded-full bg-purple-500/20 border border-purple-500/50 flex items-center justify-center font-bold text-lg">
                               🛍️
                             </div>
                           ) : (
                             <div className="h-10 w-10 rounded-full bg-secondary border border-border flex items-center justify-center font-bold text-sm text-primary">
                               {item.tableNumber}
                             </div>
                           )}
                           <div>
                             <h4 className="font-bold text-gray-100">{item.customerName}</h4>
                             <p className="text-xs text-gray-500">Order {item.orderNumber}</p>
                           </div>
                        </div>
                      </div>
                      
                      {item.originalOrder.OrderType === "Delivery" && item.originalOrder.CustomerNote && (
                        <div className="mt-3 text-xs text-orange-200 bg-orange-500/10 p-2 rounded border border-orange-500/20">
                          {item.originalOrder.CustomerNote}
                        </div>
                      )}

                      {item.trackingNumber && (
                        <div className="mt-3 flex items-center justify-between bg-black/40 border border-white/5 rounded-lg p-2">
                          <div>
                            <p className="text-[10px] text-gray-500 font-bold tracking-wider uppercase">Tracking Number</p>
                            <p className="text-sm font-mono text-orange-400 font-bold">{item.trackingNumber}</p>
                          </div>
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(item.trackingNumber!);
                              toast.success("Copied", "Tracking number copied to clipboard");
                            }}
                            className="bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded text-xs font-bold transition-colors"
                          >
                            Copy
                          </button>
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center mt-4 pt-4 border-t border-border/40">
                        <div className="text-xs text-gray-400 bg-black/20 px-2 py-1 rounded flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {getElapsedTime(item.createdAt)}
                        </div>
                        <div className="font-bold text-sm text-primary">
                          ${item.totalAmount.toFixed(2)}
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4">
                        {col.status === "Ready" && (
                          <button onClick={() => changeStatus(item, "Serving")} className="flex-1 bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 py-1.5 rounded text-xs font-bold transition-colors">
                            {item.originalOrder.OrderType === "Delivery" ? "Send for Delivery" : item.originalOrder.OrderType === "Takeaway" ? "Hand to Customer" : "Serve to Table"}
                          </button>
                        )}
                        {col.status === "Serving" && (
                          <button onClick={() => changeStatus(item, "Served")} className="flex-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 py-1.5 rounded text-xs font-bold transition-colors">
                            {item.originalOrder.OrderType === "Delivery" ? "Mark Delivered" : item.originalOrder.OrderType === "Takeaway" ? "Mark Completed" : "Mark Served"}
                          </button>
                        )}
                        {(col.status === "Served" || col.status === "Cancelled") && (
                          <div className="flex-1 text-center text-gray-500 text-xs py-1.5 border border-gray-500/20 rounded">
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
