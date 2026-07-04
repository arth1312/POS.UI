"use client";

import { useEffect, useState } from "react";
import { X, Upload, ChevronDown, ChevronRight, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { menuItemsService } from "@/services/menu-items-service";
import { comboDetailService } from "@/services/combo-detail-service";
import { MenuItemsResponse, ComboMasterRequest, ComboDetailResponse, ComboMasterResponse } from "@/types/api";

interface AddComboPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    comboMaster: Partial<ComboMasterRequest>,
    details: { ItemId: number; ItemName: string; Price: number; Quantity: number; PublicId?: string }[],
    fileItems?: any[]
  ) => void;
  initialData?: ComboMasterResponse | null;
}

export function AddComboPanel({ isOpen, onClose, onSave, initialData }: AddComboPanelProps) {
  const [menuItems, setMenuItems] = useState<MenuItemsResponse[]>([]);
  const [selectedItemIds, setSelectedItemIds] = useState<number[]>([]);
  const [searchItemText, setSearchItemText] = useState("");
  const [showItemDropdown, setShowItemDropdown] = useState(false);

  const [formData, setFormData] = useState<Partial<ComboMasterRequest>>({
    ComboName: "",
    Description: "",
    FinalPrice: 0,
    OriginalPrice: 0,
    DiscountAmount: 0,
    IsActive: true,
    CreatedBy: "Admin"
  });

  const [selectedItems, setSelectedItems] = useState<{
    ItemId: number;
    ItemName: string;
    Price: number;
    Quantity: number;
    PublicId?: string; // For existing details
  }[]>([]);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchMenuItems();
      if (initialData) {
        setFormData({
          ComboName: initialData.ComboName,
          Description: initialData.Description,
          FinalPrice: initialData.FinalPrice,
          OriginalPrice: initialData.OriginalPrice || 0,
          DiscountAmount: initialData.DiscountAmount || 0,
          IsActive: initialData.IsActive,
          UpdatedBy: "Admin"
        });
        setImagePreview(initialData.ProductImage ? `${API_IMAGE_BASE}/uploads/ComboMaster/${initialData.ProductImage}` : null);
        fetchComboDetails(initialData);
      } else {
        setFormData({
          ComboName: "",
          Description: "",
          FinalPrice: 0,
          OriginalPrice: 0,
          DiscountAmount: 0,
          IsActive: true,
          CreatedBy: "Admin"
        });
        setSelectedItems([]);
        setImagePreview(null);
      }
      setSelectedImage(null);
    }
  }, [isOpen, initialData]);

  // Fetch all menu items for the dropdown selection
  const fetchMenuItems = async () => {
    try {
      const data = await menuItemsService.getMenuItems("", 1, 100);
      if (Array.isArray(data)) {
        setMenuItems(data);
      }
    } catch (error) {
      console.error("Failed to fetch menu items", error);
    }
  };

  // Fetch details if editing
  const fetchComboDetails = async (combo: ComboMasterResponse) => {
    try {
      setLoading(true);
      // Fetch details using search query (filtering by combo name)
      const data = await comboDetailService.getComboDetail(combo.ComboName, 1, 100);
      if (Array.isArray(data)) {
        // Filter strictly by ComboId
        const filtered = data.filter(d => d.ComboId === combo.ComboId);
        setSelectedItems(
          filtered.map(d => ({
            ItemId: d.ItemId,
            ItemName: d.ItemName || "Unknown Item",
            Price: 0, // Fallback if price is not returned, we will resolve it below
            Quantity: d.Quantity,
            PublicId: d.PublicId
          }))
        );
      }
    } catch (error) {
      console.error("Failed to fetch combo details", error);
    } finally {
      setLoading(false);
    }
  };

  // Keep Prices updated from menuItems list if they were missing or when menuItems list loads
  useEffect(() => {
    if (menuItems.length > 0 && selectedItems.length > 0) {
      const updated = selectedItems.map(item => {
        if (item.Price === 0) {
          const match = menuItems.find(m => m.ItemId === item.ItemId);
          if (match) {
            return { ...item, Price: match.Price };
          }
        }
        return item;
      });
      // Avoid infinite loop by checking if anything changed
      if (JSON.stringify(updated) !== JSON.stringify(selectedItems)) {
        setSelectedItems(updated);
      }
    }
  }, [menuItems, selectedItems]);

  // Recalculate original price when selected items change
  useEffect(() => {
    const original = selectedItems.reduce((sum, item) => sum + (item.Price * item.Quantity), 0);
    const finalPrice = formData.FinalPrice || 0;
    const discount = Math.max(0, original - finalPrice);

    setFormData(prev => ({
      ...prev,
      OriginalPrice: original,
      DiscountAmount: Number(discount.toFixed(2))
    }));
  }, [selectedItems, formData.FinalPrice]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddItem = (item: MenuItemsResponse) => {
    if (!item.ItemId) return;
    const exists = selectedItems.find(i => i.ItemId === item.ItemId);
    if (exists) {
      handleQuantityChange(item.ItemId, exists.Quantity + 1);
    } else {
      setSelectedItems(prev => [
        ...prev,
        {
          ItemId: item.ItemId!,
          ItemName: item.ItemName,
          Price: item.Price,
          Quantity: 1
        }
      ]);
    }
    setSearchItemText("");
    setShowItemDropdown(false);
  };

  const handleQuantityChange = (itemId: number, qty: number) => {
    if (qty <= 0) return;
    setSelectedItems(prev =>
      prev.map(item => (item.ItemId === itemId ? { ...item, Quantity: qty } : item))
    );
  };

  const handleRemoveItem = (itemId: number) => {
    setSelectedItems(prev => prev.filter(item => item.ItemId !== itemId));
  };

  const handleSave = async () => {
    if (!formData.ComboName) {
      alert("Please enter a combo name");
      return;
    }
    if (selectedItems.length === 0) {
      alert("Please add at least one menu item to the combo");
      return;
    }

    let fileItems: any[] = [];
    if (selectedImage && imagePreview) {
      fileItems.push({
        FileName: selectedImage.name,
        FileUrl: imagePreview,
        FileSizeBytes: selectedImage.size,
        MimeType: selectedImage.type,
        SortOrder: 0,
        IsActive: true
      });
    }

    onSave(formData, selectedItems, fileItems);
  };

  const filteredMenuItems = menuItems.filter(item =>
    item.ItemName.toLowerCase().includes(searchItemText.toLowerCase())
  );

  return (
    <>
      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={cn(
          "fixed right-0 top-0 h-screen w-full max-w-[600px] bg-[#1a1a1c] z-[70] shadow-2xl transition-transform duration-500 ease-out p-8 flex flex-col gap-6 rounded-l-[40px]",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-100">
            {initialData ? "Edit Combo Offer" : "Add New Combo Offer"}
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6 pr-2 scrollbar-hide">
          {/* Image Upload */}
          <div className="flex flex-col items-center gap-3">
            <label className="cursor-pointer group">
              <div className="w-40 h-40 rounded-[32px] bg-[#262626] border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-2 group-hover:border-[#F4B5D1]/30 transition-colors overflow-hidden">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <ImageIcon className="w-8 h-8 text-gray-500" />
                    <span className="text-xs text-gray-500 font-medium text-center px-4">Upload Combo Image</span>
                  </>
                )}
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageChange}
              />
            </label>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Combo Name</label>
              <input
                type="text"
                placeholder="e.g. Burger & Fries Meal"
                value={formData.ComboName}
                onChange={(e) => setFormData({ ...formData, ComboName: e.target.value })}
                className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Original Price ($)</label>
                <input
                  type="number"
                  readOnly
                  disabled
                  value={formData.OriginalPrice || 0}
                  className="w-full bg-[#262626]/50 border border-white/5 rounded-2xl px-5 py-3.5 text-gray-400 cursor-not-allowed focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#F4B5D1] uppercase tracking-wider">Final Combo Price ($)</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={formData.FinalPrice || ""}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setFormData({ ...formData, FinalPrice: isNaN(val) ? 0 : val });
                  }}
                  className="w-full bg-[#262626] border border-[#F4B5D1]/20 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/60 transition-colors font-semibold"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Discount ($)</label>
                <input
                  type="number"
                  readOnly
                  disabled
                  value={formData.DiscountAmount || 0}
                  className="w-full bg-[#262626]/50 border border-white/5 rounded-2xl px-5 py-3.5 text-gray-400 cursor-not-allowed focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Description</label>
              <textarea
                placeholder="Combo offering description..."
                rows={2}
                value={formData.Description}
                onChange={(e) => setFormData({ ...formData, Description: e.target.value })}
                className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors resize-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.IsActive}
                onChange={(e) => setFormData({ ...formData, IsActive: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-[#F4B5D1] focus:ring-[#F4B5D1]"
              />
              <label htmlFor="isActive" className="text-sm text-gray-300 font-semibold cursor-pointer">
                Active Offer
              </label>
            </div>

            {/* Menu Items Selection */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wider">Select Menu Items</h3>
              
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search Menu Items to add..."
                  value={searchItemText}
                  onChange={(e) => {
                    setSearchItemText(e.target.value);
                    setShowItemDropdown(true);
                  }}
                  onFocus={() => setShowItemDropdown(true)}
                  className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors"
                />
                
                {showItemDropdown && searchItemText && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-[#222224] border border-white/10 rounded-2xl max-h-60 overflow-y-auto z-50 shadow-xl scrollbar-hide">
                    {filteredMenuItems.length === 0 ? (
                      <div className="p-4 text-center text-gray-500 text-sm">No items found</div>
                    ) : (
                      filteredMenuItems.map(item => (
                        <button
                          key={item.PublicId}
                          type="button"
                          onClick={() => handleAddItem(item)}
                          className="w-full text-left px-5 py-3 hover:bg-white/5 text-gray-200 text-sm flex items-center justify-between border-b border-white/5 last:border-b-0"
                        >
                          <span>{item.ItemName}</span>
                          <span className="text-[#F4B5D1] font-semibold">${item.Price.toFixed(2)}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Selected Items Table */}
              {selectedItems.length > 0 && (
                <div className="bg-[#222224] rounded-2xl border border-white/5 overflow-hidden">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/5 bg-white/5">
                        <th className="p-4 text-xs font-bold text-gray-400 uppercase">Item Name</th>
                        <th className="p-4 text-xs font-bold text-gray-400 uppercase text-center w-24">Price</th>
                        <th className="p-4 text-xs font-bold text-gray-400 uppercase text-center w-28">Qty</th>
                        <th className="p-4 text-xs font-bold text-gray-400 uppercase text-right w-16"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedItems.map(item => (
                        <tr key={item.ItemId} className="border-b border-white/5 last:border-b-0">
                          <td className="p-4 text-sm font-semibold text-gray-200">{item.ItemName}</td>
                          <td className="p-4 text-sm font-bold text-gray-300 text-center">${item.Price.toFixed(2)}</td>
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleQuantityChange(item.ItemId, item.Quantity - 1)}
                                className="w-6 h-6 rounded-full bg-white/5 text-gray-300 flex items-center justify-center hover:bg-white/10 font-bold"
                              >
                                -
                              </button>
                              <span className="text-sm font-bold w-6 text-center text-gray-200">{item.Quantity}</span>
                              <button
                                type="button"
                                onClick={() => handleQuantityChange(item.ItemId, item.Quantity + 1)}
                                className="w-6 h-6 rounded-full bg-white/5 text-gray-300 flex items-center justify-center hover:bg-white/10 font-bold"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.ItemId)}
                              className="text-red-400 hover:text-red-500 transition-colors p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4 pt-2 border-t border-white/5">
          <button
            onClick={onClose}
            className="text-gray-400 font-bold hover:text-white transition-colors text-sm"
          >
            Cancel
          </button>
          <Button
            onClick={handleSave}
            className="bg-[#F4B5D1] text-black rounded-2xl font-bold px-8 py-3.5 hover:opacity-90 min-w-[140px]"
          >
            {initialData ? "Save Changes" : "Create Combo"}
          </Button>
        </div>
      </div>
    </>
  );
}
