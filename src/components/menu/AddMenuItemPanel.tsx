"use client";

import { useEffect, useState } from "react";
import { X, Upload, ChevronDown, ChevronRight, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { categoryService } from "@/services/category-service";
import { menusService } from "@/services/menus-service";
import { CategoryResponse, MenusResponse, MenuItemsRequest } from "@/types/api";

interface AddMenuItemPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<MenuItemsRequest>, fileItems?: any[]) => void;
  initialData?: Partial<MenuItemsRequest>;
}

export function AddMenuItemPanel({ isOpen, onClose, onSave, initialData }: AddMenuItemPanelProps) {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [menus, setMenus] = useState<MenusResponse[]>([]);
  const [formData, setFormData] = useState<Partial<MenuItemsRequest>>({
    ItemName: "",
    ItemDescription: "",
    Price: 0,
    Stock: 0,
    CategoryId: 0,
    MenuId: 0,
    ItemCode: "",
    AvailabilityStatus: "In Stock",
    CreatedBy: "Admin" // Defaulting for now
  });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchData();
      if (initialData) {
        setFormData({
          ...initialData,
          UpdatedBy: "Admin"
        });
      } else {
        setFormData({ 
          ItemName: "", ItemDescription: "", Price: 0, Stock: 0, 
          CategoryId: 0, MenuId: 0, ItemCode: "", AvailabilityStatus: "In Stock",
          CreatedBy: "Admin"
        });
      }
      setSelectedImage(null);
      setImagePreview(initialData?.ProductImage ? `${API_IMAGE_BASE}/uploads/ProductMaster/${initialData.ProductImage}` : null);
    }
  }, [isOpen, initialData]);

  const fetchData = async () => {
    try {
      const [cats, mns] = await Promise.all([
        categoryService.getCategory(),
        menusService.getMenus()
      ]);
      if (Array.isArray(cats)) setCategories(cats);
      if (Array.isArray(mns)) setMenus(mns);
    } catch (error) {
      console.error("Failed to fetch data", error);
    }
  };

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

  const handleSave = async () => {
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
    onSave(formData, fileItems);
  };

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
          "fixed right-0 top-0 h-screen w-full max-w-[500px] bg-[#1a1a1c] z-[70] shadow-2xl transition-transform duration-500 ease-out p-8 flex flex-col gap-6 rounded-l-[40px]",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-100">
            {initialData ? "Edit Menu Item" : "Add Menu Item"}
          </h2>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6 pr-2 scrollbar-hide">
          <div className="flex flex-col items-center gap-3">
            <label className="cursor-pointer group">
              <div className="w-40 h-40 rounded-[32px] bg-[#262626] border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-2 group-hover:border-[#F4B5D1]/30 transition-colors overflow-hidden">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <ImageIcon className="w-8 h-8 text-gray-500" />
                    <span className="text-xs text-gray-500 font-medium text-center px-4">Upload Image</span>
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
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Item Name</label>
                <input 
                  type="text"
                  placeholder="Pizza Name"
                  value={formData.ItemName}
                  onChange={(e) => setFormData({...formData, ItemName: e.target.value})}
                  className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Item Code</label>
                <input 
                  type="text"
                  placeholder="PZ-001"
                  value={formData.ItemCode}
                  onChange={(e) => setFormData({...formData, ItemCode: e.target.value})}
                  className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Price ($)</label>
                <input 
                  type="number"
                  placeholder="0.00"
                  value={formData.Price || 0}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setFormData({...formData, Price: isNaN(val) ? 0 : val});
                  }}
                  className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Stock</label>
                <input 
                  type="number"
                  placeholder="0"
                  value={formData.Stock || 0}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setFormData({...formData, Stock: isNaN(val) ? 0 : val});
                  }}
                  className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Category</label>
                <div className="relative">
                  <select 
                    value={formData.CategoryId}
                    onChange={(e) => setFormData({...formData, CategoryId: parseInt(e.target.value)})}
                    className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value={0}>Select</option>
                    {categories.map(c => <option key={c.PublicId} value={c.CategoryId}>{c.CategoryName}</option>)}
                  </select>
                  <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Menu Type</label>
                <div className="relative">
                  <select 
                    value={formData.MenuId}
                    onChange={(e) => setFormData({...formData, MenuId: parseInt(e.target.value)})}
                    className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value={0}>Select</option>
                    {menus.map(m => <option key={m.PublicId} value={m.MenuId}>{m.MenuName}</option>)}
                  </select>
                  <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Availability Status</label>
              <div className="relative">
                <select 
                  value={formData.AvailabilityStatus}
                  onChange={(e) => setFormData({...formData, AvailabilityStatus: e.target.value})}
                  className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none appearance-none cursor-pointer"
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                  <option value="Coming Soon">Coming Soon</option>
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Description</label>
              <textarea 
                placeholder="Write item description here..."
                rows={3}
                value={formData.ItemDescription}
                onChange={(e) => setFormData({...formData, ItemDescription: e.target.value})}
                className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors resize-none"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4 pt-2">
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
            Save Item
          </Button>
        </div>
      </div>
    </>
  );
}
