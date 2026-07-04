"use client";

import { useEffect, useState } from "react";
import { X, ChevronRight, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { menusService } from "@/services/menus-service";
import { MenusResponse, CategoryRequest } from "@/types/api";

interface AddCategoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<CategoryRequest>, fileItems?: any[]) => void;
  initialData?: Partial<CategoryRequest>;
}

export function AddCategoryPanel({ isOpen, onClose, onSave, initialData }: AddCategoryPanelProps) {
  const [menus, setMenus] = useState<MenusResponse[]>([]);
  const [formData, setFormData] = useState<Partial<CategoryRequest>>({
    CategoryName: "",
    Description: "",
    CategoryIcon: "",
    CreatedBy: "Admin"
  });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchMenus();
      if (initialData) {
        setFormData({
          ...initialData,
          UpdatedBy: "Admin"
        });
      } else {
        setFormData({ 
          CategoryName: "", 
          Description: "", 
          CategoryIcon: "",
          CreatedBy: "Admin"
        });
      }
      setSelectedImage(null);
      setImagePreview(initialData?.CategoryIcon ? `${API_IMAGE_BASE}/uploads/Category/${initialData.CategoryIcon}` : null);
    }
  }, [isOpen, initialData]);

  const fetchMenus = async () => {
    try {
      const data = await menusService.getMenus();
      if (Array.isArray(data)) setMenus(data);
    } catch (error) {
      console.error("Failed to fetch menus", error);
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
          "fixed right-0 top-0 h-screen w-full max-w-[450px] bg-[#1a1a1c] z-[70] shadow-2xl transition-transform duration-500 ease-out p-8 flex flex-col gap-8 rounded-l-[40px]",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-100">
            {initialData ? "Edit New Category" : "Add New Category"}
          </h2>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-8 pr-2 scrollbar-hide">
          <div className="flex flex-col items-center gap-4">
            <label className="cursor-pointer group">
              <div className="w-48 h-48 rounded-[32px] bg-[#262626] border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-4 group-hover:border-[#F4B5D1]/30 transition-colors overflow-hidden relative">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center">
                      <ImageIcon className="w-10 h-10 text-gray-500" />
                    </div>
                    <span className="text-sm text-gray-500 font-medium">Select icon here</span>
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
            <button 
              onClick={() => document.querySelector<HTMLInputElement>('input[type="file"]')?.click()}
              className="text-[#F4B5D1] text-sm font-bold hover:underline underline-offset-4"
            >
              {imagePreview ? "Change Icon" : "Upload Icon"}
            </button>
          </div>

          {/* Form Fields */}
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-100">Category Name</label>
              <input 
                type="text"
                placeholder="Enter Category name"
                value={formData.CategoryName}
                onChange={(e) => setFormData({...formData, CategoryName: e.target.value})}
                className="w-full bg-[#262626] border border-white/5 rounded-2xl px-6 py-4 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-100">Select Menu</label>
              <select 
                className="w-full bg-[#262626] border border-white/5 rounded-2xl px-6 py-4 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors appearance-none"
              >
                <option value="">Select menu</option>
                {menus.map(m => (
                  <option key={m.PublicId} value={m.PublicId}>{m.MenuName}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-100">Description</label>
              <textarea 
                placeholder="write your category description here"
                rows={5}
                value={formData.Description}
                onChange={(e) => setFormData({...formData, Description: e.target.value})}
                className="w-full bg-[#262626] border border-white/5 rounded-2xl px-6 py-4 text-gray-100 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors resize-none"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-6 pt-4">
          <button 
            onClick={onClose}
            className="text-gray-100 font-bold hover:text-white transition-colors"
          >
            Cancel
          </button>
          <Button 
            onClick={handleSave}
            className="bg-[#F4B5D1] text-black rounded-2xl font-bold px-10 py-4 hover:opacity-90 min-w-[140px]"
          >
            Save
          </Button>
        </div>
      </div>
    </>
  );
}
