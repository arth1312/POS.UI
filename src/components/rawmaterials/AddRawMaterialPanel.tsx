"use client";

import { useEffect, useState } from "react";
import { ChevronRight, Image as ImageIcon, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { categoryService } from "@/services/category-service";
import { menusService } from "@/services/menus-service";
import { unitsService } from "@/services/units-service";
import { productMasterService } from "@/services/product-master-service";
import { CategoryResponse, MenusResponse, UnitsResponse, ProductMasterResponse, RawMaterialRequest } from "@/types/api";

interface AddRawMaterialPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<RawMaterialRequest>, fileItems?: any[]) => void;
  initialData?: Partial<RawMaterialRequest>;
}

export function AddRawMaterialPanel({ isOpen, onClose, onSave, initialData }: AddRawMaterialPanelProps) {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [menus, setMenus] = useState<MenusResponse[]>([]);
  const [units, setUnits] = useState<UnitsResponse[]>([]);
  const [finishedProducts, setFinishedProducts] = useState<ProductMasterResponse[]>([]);
  const [formData, setFormData] = useState<Partial<RawMaterialRequest>>({
    RawMaterialName: "",
    RawMaterialDescription: "",
    Price: 0,
    Stock: 0,
    CategoryId: 0,
    MenuId: 0,
    RawMaterialCode: "",
    IsMenu: true,
    UnitId: 0,
    FinishProductId: undefined,
    AvailabilityStatus: "In Stock",
    CreatedBy: "Admin"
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
          RawMaterialName: "", RawMaterialDescription: "", Price: 0, Stock: 0, 
          CategoryId: 0, MenuId: 0, RawMaterialCode: "",
          IsMenu: true, UnitId: 0, FinishProductId: undefined, AvailabilityStatus: "In Stock",
          CreatedBy: "Admin"
        });
      }
      setSelectedImage(null);
      setImagePreview(initialData?.ProductImage ? `${API_IMAGE_BASE}/uploads/RawMaterial/${initialData.ProductImage}` : null);
    }
  }, [isOpen, initialData]);

  const fetchData = async () => {
    try {
      const [cats, mns, unts, prods] = await Promise.all([
        categoryService.getCategory(),
        menusService.getMenus(),
        unitsService.getUnits(),
        productMasterService.getProducts("", 1, 100)
      ]);
      if (Array.isArray(cats)) setCategories(cats);
      if (Array.isArray(mns)) setMenus(mns);
      if (Array.isArray(unts)) setUnits(unts);
      if (Array.isArray(prods)) {
        // Filter only Finished Products for linking raw materials
        const finishProds = prods.filter(p => p.ProductType === "FinishProduct");
        setFinishedProducts(finishProds);
      }
    } catch (error) {
      console.error("Failed to fetch dropdown data", error);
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
    // Clean up FinishProductId if 0
    const submitData = { ...formData };
    if (submitData.FinishProductId === 0) {
      submitData.FinishProductId = undefined;
    }
    if (submitData.UnitId === 0) {
      submitData.UnitId = undefined;
    }
    onSave(submitData, fileItems);
  };

  return (
    <>
      <div 
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <div 
        className={cn(
          "fixed right-0 top-0 h-screen w-full max-w-[500px] bg-[#1a1a1c] z-[70] shadow-2xl transition-transform duration-500 ease-out p-8 flex flex-col gap-6 rounded-l-[40px]",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-100">
            {initialData ? "Edit Raw Material" : "Add Raw Material"}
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

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Name</label>
                <input 
                  type="text"
                  placeholder="e.g. Flour / Onion"
                  value={formData.RawMaterialName || ""}
                  onChange={(e) => setFormData({...formData, RawMaterialName: e.target.value})}
                  className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Code</label>
                <input 
                  type="text"
                  placeholder="RM-001"
                  value={formData.RawMaterialCode || ""}
                  onChange={(e) => setFormData({...formData, RawMaterialCode: e.target.value})}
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
                    const val = parseFloat(e.target.value);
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
                    value={formData.CategoryId || 0}
                    onChange={(e) => setFormData({...formData, CategoryId: parseInt(e.target.value)})}
                    className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value={0}>Select Category</option>
                    {categories.map(c => <option key={c.PublicId} value={c.CategoryId}>{c.CategoryName}</option>)}
                  </select>
                  <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Menu Tab</label>
                <div className="relative">
                  <select 
                    value={formData.MenuId || 0}
                    onChange={(e) => setFormData({...formData, MenuId: parseInt(e.target.value)})}
                    className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value={0}>Select Menu</option>
                    {menus.map(m => <option key={m.PublicId} value={m.MenuId}>{m.MenuName}</option>)}
                  </select>
                  <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Unit</label>
                <div className="relative">
                  <select 
                    value={formData.UnitId || 0}
                    onChange={(e) => setFormData({...formData, UnitId: parseInt(e.target.value)})}
                    className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value={0}>Select Unit</option>
                    {units.map(u => <option key={u.UnitID} value={u.UnitID}>{u.UnitName}</option>)}
                  </select>
                  <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>
            </div>


            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Availability Status</label>
              <div className="relative">
                <select 
                  value={formData.AvailabilityStatus || "In Stock"}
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
                placeholder="Write description here..."
                rows={3}
                value={formData.RawMaterialDescription || ""}
                onChange={(e) => setFormData({...formData, RawMaterialDescription: e.target.value})}
                className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors resize-none"
              />
            </div>
          </div>
        </div>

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
            Save Raw Material
          </Button>
        </div>
      </div>
    </>
  );
}
