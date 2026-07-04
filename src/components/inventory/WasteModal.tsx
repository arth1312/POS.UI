"use client";

import { useState, useEffect } from "react";
import { X, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { inventoryService } from "@/services/inventory-service";
import { menuItemsService } from "@/services/menu-items-service";
import { InventoryResponse, MenuItemsResponse } from "@/types/api";
import { cn } from "@/lib/utils";

interface WasteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
}

export function WasteModal({ isOpen, onClose, onSave }: WasteModalProps) {
  const [inventories, setInventories] = useState<InventoryResponse[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemsResponse[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [type, setType] = useState<"inventory" | "menuItem">("inventory");

  const [formData, setFormData] = useState({
    ProductID: "",
    ItemId: "",
    WasteQuantity: "",
    WasteReason: "Expired",
    Notes: "",
  });

  const REASONS = [
    "Expired",
    "Damaged",
    "Burned",
    "Customer Return",
    "Kitchen Mistake",
    "Spillage",
    "Other"
  ];

  useEffect(() => {
    if (isOpen) {
      Promise.all([
        inventoryService.getInventory({ pageSize: 1000 }),
        menuItemsService.getMenuItems("", 1, 1000, "All", "All")
      ]).then(([invData, menuData]) => {
        if (invData.Success && Array.isArray(invData.Data)) {
          setInventories(invData.Data);
        }
        if (Array.isArray(menuData)) {
          setMenuItems(menuData);
        }
      });

      setFormData({
        ProductID: "",
        ItemId: "",
        WasteQuantity: "",
        WasteReason: "Expired",
        Notes: "",
      });
      setType("inventory");
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      const payload = {
        ProductID: type === "inventory" ? parseInt(formData.ProductID) || null : null,
        ItemId: type === "menuItem" ? parseInt(formData.ItemId) || null : null,
        WasteQuantity: parseInt(formData.WasteQuantity) || 0,
        WasteReason: formData.WasteReason,
        Notes: formData.Notes,
        CreatedBy: "Admin", // Assuming hardcoded for now, or get from user context
      };
      await onSave(payload);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <div className={cn(
        "fixed right-0 top-0 h-screen w-[560px] bg-[#1E1E1E] z-[60] shadow-2xl border-l border-white/5 flex flex-col rounded-l-[48px] transition-transform duration-500 ease-out",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}>
        <div className="px-10 pt-10 pb-6 flex items-center justify-between">
          <h2 className="text-[28px] font-bold text-white tracking-tight">Add Waste</h2>
          <button 
            onClick={onClose}
            className="h-10 w-10 bg-[#2D2D2D] rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-all shadow-lg"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-10 space-y-6 custom-scrollbar pb-6">
          <div className="flex items-center gap-8 py-1">
            <span className="text-white font-bold text-sm">Item Type</span>
            <div className="flex items-center gap-9">
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <div className={cn(
                  "h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all",
                  type === "inventory" ? "border-[#F4B5D1]" : "border-gray-700"
                )}>
                  {type === "inventory" && <div className="h-2.5 w-2.5 bg-[#F4B5D1] rounded-full" />}
                </div>
                <input type="radio" className="hidden" checked={type === "inventory"} onChange={() => setType("inventory")} />
                <span className="text-sm font-bold text-gray-500">Inventory</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <div className={cn(
                  "h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all",
                  type === "menuItem" ? "border-[#F4B5D1]" : "border-gray-700"
                )}>
                  {type === "menuItem" && <div className="h-2.5 w-2.5 bg-[#F4B5D1] rounded-full" />}
                </div>
                <input type="radio" className="hidden" checked={type === "menuItem"} onChange={() => setType("menuItem")} />
                <span className="text-sm font-bold text-gray-500">Menu Item</span>
              </label>
            </div>
          </div>

          <div className="space-y-5">
            {type === "inventory" && (
              <div className="space-y-2">
                <label className="text-white font-bold text-sm ml-1">Inventory Product</label>
                <div className="relative">
                  <select 
                    className="w-full bg-[#2D2D2D] border-none rounded-[20px] px-6 py-4 text-white appearance-none focus:ring-1 focus:ring-[#F4B5D1]/50"
                    value={formData.ProductID}
                    onChange={(e) => setFormData({...formData, ProductID: e.target.value})}
                  >
                    <option value="">Select Inventory Item</option>
                    {inventories.map(item => (
                      <option key={item.PublicId} value={item.ProductID}>{item.ProductName} (Stock: {item.Quantity})</option>
                    ))}
                  </select>
                  <ChevronRight className="h-5 w-5 text-gray-600 absolute right-6 top-1/2 -translate-y-1/2 rotate-90" />
                </div>
              </div>
            )}

            {type === "menuItem" && (
              <div className="space-y-2">
                <label className="text-white font-bold text-sm ml-1">Menu Item</label>
                <div className="relative">
                  <select 
                    className="w-full bg-[#2D2D2D] border-none rounded-[20px] px-6 py-4 text-white appearance-none focus:ring-1 focus:ring-[#F4B5D1]/50"
                    value={formData.ItemId}
                    onChange={(e) => setFormData({...formData, ItemId: e.target.value})}
                  >
                    <option value="">Select Menu Item</option>
                    {menuItems.map(item => (
                      <option key={item.PublicId} value={item.ItemId}>{item.ItemName} (Stock: {item.Stock})</option>
                    ))}
                  </select>
                  <ChevronRight className="h-5 w-5 text-gray-600 absolute right-6 top-1/2 -translate-y-1/2 rotate-90" />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-white font-bold text-sm ml-1">Waste Quantity</label>
              <input 
                type="number" 
                placeholder="Enter quantity"
                min="1"
                className="w-full bg-[#2D2D2D] border-none rounded-[20px] px-6 py-4 text-white placeholder:text-gray-700 focus:ring-1 focus:ring-[#F4B5D1]/50"
                value={formData.WasteQuantity}
                onChange={(e) => setFormData({...formData, WasteQuantity: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-white font-bold text-sm ml-1">Reason</label>
              <div className="relative">
                <select 
                  className="w-full bg-[#2D2D2D] border-none rounded-[20px] px-6 py-4 text-white appearance-none focus:ring-1 focus:ring-[#F4B5D1]/50"
                  value={formData.WasteReason}
                  onChange={(e) => setFormData({...formData, WasteReason: e.target.value})}
                >
                  {REASONS.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <ChevronRight className="h-5 w-5 text-gray-600 absolute right-6 top-1/2 -translate-y-1/2 rotate-90" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-white font-bold text-sm ml-1">Notes</label>
              <textarea 
                placeholder="Enter any additional notes"
                className="w-full bg-[#2D2D2D] border-none rounded-[20px] px-6 py-4 text-white placeholder:text-gray-700 focus:ring-1 focus:ring-[#F4B5D1]/50 min-h-[120px] resize-none"
                value={formData.Notes}
                onChange={(e) => setFormData({...formData, Notes: e.target.value})}
              />
            </div>
          </div>
        </div>

        <div className="px-10 py-8 flex items-center justify-end gap-9">
          <button onClick={onClose} className="text-white font-bold hover:underline">Cancel</button>
          <Button 
            onClick={handleSubmit}
            disabled={isSaving || !formData.WasteQuantity || (type === "inventory" && !formData.ProductID) || (type === "menuItem" && !formData.ItemId)}
            className="bg-[#F4B5D1] text-black px-12 py-4 rounded-[22px] font-bold hover:opacity-90 min-w-[150px] shadow-lg shadow-[#F4B5D1]/10 text-lg disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>
    </>
  );
}
