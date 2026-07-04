"use client";

import { useState, useEffect } from "react";
import { ChevronRight, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { categoryService } from "@/services/category-service";
import { unitsService } from "@/services/units-service";
import { menuItemsService } from "@/services/menu-items-service";
import { productRecipeService } from "@/services/product-recipe-service";
import { rawMaterialService } from "@/services/raw-material-service";
import { productMasterService } from "@/services/product-master-service";
import { ManageUnitsPanel } from "@/components/inventory/ManageUnitsPanel";
import { CategoryResponse, InventoryResponse, UnitsResponse, MenuItemsResponse } from "@/types/api";
import { cn } from "@/lib/utils";

interface RecipeRow {
  RawMaterialID: string;
  Quantity: string;
  UnitID: string;
}

interface RawMaterialOption {
  Id: number;
  Name: string;
  PublicId: string;
}

interface InventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: FormData) => Promise<void>;
  item?: InventoryResponse | null;
}

function StyledSelect({
  value, onChange, children, className,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="relative">
      <select
        className={cn(
          "w-full bg-[#2D2D2D] border-none rounded-[20px] px-6 py-4 text-white appearance-none focus:ring-1 focus:ring-[#F4B5D1]/50 text-sm",
          className
        )}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {children}
      </select>
      <ChevronRight className="h-5 w-5 text-gray-600 absolute right-6 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
    </div>
  );
}

export function InventoryModal({ isOpen, onClose, onSave, item }: InventoryModalProps) {

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [units, setUnits] = useState<UnitsResponse[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemsResponse[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterialOption[]>([]);
  const [finishedProducts, setFinishedProducts] = useState<RawMaterialOption[]>([]);
  const [selectedRawMaterialId, setSelectedRawMaterialId] = useState<string>("");
  const [selectedFinishProductId, setSelectedFinishProductId] = useState<string>("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isManageUnitsOpen, setIsManageUnitsOpen] = useState(false);
  const [isLoadingRawMaterials, setIsLoadingRawMaterials] = useState(false);

  const [recipeRows, setRecipeRows] = useState<RecipeRow[]>([
    { RawMaterialID: "", Quantity: "", UnitID: "" },
  ]);

  const [formData, setFormData] = useState({
    ProductName: "",
    CategoryId: "",
    UnitID: "",
    Quantity: "1",        // ✅ default "1" so never empty
    StockStatus: "instock",
    ProductStatus: "Active",
    Price: "",
    IsPerishable: false,
    Description: "",
    MenuItemId: "",
    ProductType: "RawMaterial",
  });

  const isFinishProduct = formData.ProductType === "FinishProduct";

  const fetchUnits = async () => {
    try {
      const unitData = await unitsService.getUnits();
      if (Array.isArray(unitData)) setUnits(unitData);
    } catch (err) {
      console.error("Failed to fetch units", err);
    }
  };

  const fetchRawMaterials = async () => {
    setIsLoadingRawMaterials(true);
    try {
      const data = await productRecipeService.getProductDropdown("RawMaterial");
      if (Array.isArray(data)) {
        setRawMaterials(
          data.map((d: any) => ({
            Id: d.Id ?? d.ProductID ?? d.id,
            Name: d.Name ?? d.ProductName ?? d.name,
            PublicId: d.PublicId ?? d.PublicID ?? d.publicId,
          }))
        );
      }
    } catch (err) {
      console.error("Failed to fetch raw materials", err);
    } finally {
      setIsLoadingRawMaterials(false);
    }
  };

  const fetchFinishedProducts = async () => {
    try {
      const data = await productRecipeService.getProductDropdown("FinishProduct");
      if (Array.isArray(data)) {
        setFinishedProducts(
          data.map((d: any) => ({
            Id: d.Id ?? d.ProductID ?? d.id,
            Name: d.Name ?? d.ProductName ?? d.name,
            PublicId: d.PublicId ?? d.PublicID ?? d.publicId,
          }))
        );
      }
    } catch (err) {
      console.error("Failed to fetch finished products", err);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    Promise.all([
      categoryService.getCategory(),
      fetchUnits(),
      menuItemsService.getMenuItems("", 1, 100, "All", "All"),
      fetchRawMaterials(),
      fetchFinishedProducts(),
    ]).then(([catData, , menuData]) => {
      if (Array.isArray(catData)) setCategories(catData);
      if (Array.isArray(menuData)) setMenuItems(menuData);
    });

    if (item) {
      const productType = (item as any).ProductType ?? "RawMaterial";
      setFormData({
        ProductName: item.ProductName ?? "",
        CategoryId: item.CategoryId?.toString() ?? "",
        UnitID: item.UnitID?.toString() ?? "",
        Quantity: item.Quantity?.toString() || "1",
        StockStatus: item.StockStatus ?? "instock",
        ProductStatus: item.ProductStatus ?? "Active",
        Price: item.Price?.toString() ?? "",
        IsPerishable: item.IsPerishable ?? false,
        Description: item.Description ?? "",
        MenuItemId: item.MenuItemId?.toString() ?? "",
        ProductType: productType,
      });
      setImagePreview(
        item.ProductImage
          ? item.ProductImage.startsWith("data:")
            ? item.ProductImage
            : `http://localhost:5281/uploads/Inventory/${item.ProductImage}`
          : null
      );
      // Recipe data fetch omitted as recipes are managed separately at master level
    } else {
      setFormData({
        ProductName: "", CategoryId: "", UnitID: "", Quantity: "1",
        StockStatus: "instock", ProductStatus: "Active", Price: "",
        IsPerishable: false, Description: "", MenuItemId: "", ProductType: "RawMaterial",
      });
      setSelectedRawMaterialId("");
      setSelectedFinishProductId("");
      setImagePreview(null);
      setImageFile(null);
      setRecipeRows([{ RawMaterialID: "", Quantity: "", UnitID: "" }]);
    }
  }, [isOpen, item]);

  // Sync selected raw material when master list is fetched
  useEffect(() => {
    if (item && formData.ProductType === "RawMaterial" && rawMaterials.length > 0) {
      const matched = rawMaterials.find(rm => rm.Name === item.ProductName);
      if (matched) {
        setSelectedRawMaterialId(matched.Id.toString());
      }
    }
  }, [rawMaterials, item, formData.ProductType]);

  // Sync selected finished product when master list is fetched
  useEffect(() => {
    if (item && formData.ProductType === "FinishProduct" && finishedProducts.length > 0) {
      const matched = finishedProducts.find(fp => fp.Name === item.ProductName);
      if (matched) {
        setSelectedFinishProductId(matched.Id.toString());
      }
    }
  }, [finishedProducts, item, formData.ProductType]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleRawMaterialChange = async (val: string) => {
    setSelectedRawMaterialId(val);
    if (!val) {
      patch({
        ProductName: "",
        CategoryId: "",
        UnitID: "",
        Price: "",
        MenuItemId: "",
      });
      return;
    }
    const rm = rawMaterials.find(x => x.Id.toString() === val);
    if (rm && rm.PublicId) {
      try {
        const fullRm = await rawMaterialService.getRawMaterialById(rm.PublicId);
        if (fullRm) {
          patch({
            ProductName: fullRm.RawMaterialName || "",
            CategoryId: fullRm.CategoryId?.toString() || "",
            UnitID: fullRm.UnitId?.toString() || "",
            Price: fullRm.Price?.toString() || "0",
            MenuItemId: fullRm.MenuId?.toString() || "",
          });
        }
      } catch (err) {
        console.error("Failed to load raw material details", err);
      }
    }
  };

  const handleFinishProductChange = async (val: string) => {
    setSelectedFinishProductId(val);
    if (!val) {
      patch({
        ProductName: "",
        CategoryId: "",
        UnitID: "",
        Price: "",
        MenuItemId: "",
      });
      return;
    }
    const fp = finishedProducts.find(x => x.Id.toString() === val);
    if (fp && fp.PublicId) {
      try {
        const fullProd = await productMasterService.getProductById(fp.PublicId);
        if (fullProd) {
          patch({
            ProductName: fullProd.ProductName || "",
            CategoryId: fullProd.CategoryId?.toString() || "",
            UnitID: fullProd.UnitId?.toString() || "",
            Price: fullProd.Price?.toString() || "0",
            MenuItemId: fullProd.MenuId?.toString() || "",
          });
        }
      } catch (err) {
        console.error("Failed to load finished product details", err);
      }
    }
  };

  const addRecipeRow = () =>
    setRecipeRows((prev) => [...prev, { RawMaterialID: "", Quantity: "", UnitID: "" }]);

  const removeRecipeRow = (index: number) =>
    setRecipeRows((prev) => prev.filter((_, i) => i !== index));

  const updateRecipeRow = (index: number, field: keyof RecipeRow, value: string) =>
    setRecipeRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );

  const patch = (updates: Partial<typeof formData>) =>
    setFormData((prev) => ({ ...prev, ...updates }));

  const handleSubmit = async () => {
    if (!formData.ProductName.trim()) {
      alert("Please select or enter a product name.");
      return;
    }

    setIsSaving(true);
    try {
      const fd = new FormData();
      const currentPublicID = item?.PublicId ?? "00000000-0000-0000-0000-000000000000";

      fd.append("Inventory.PublicID", currentPublicID);
      fd.append("Inventory.ProductName", formData.ProductName);
      fd.append("Inventory.ProductType", formData.ProductType);
      fd.append("Inventory.Quantity", formData.Quantity || "1");
      fd.append("Inventory.StockStatus", formData.StockStatus);
      fd.append("Inventory.ProductStatus", formData.ProductStatus);
      fd.append("Inventory.Price", formData.Price || "0");
      fd.append("Inventory.IsPerishable", String(formData.IsPerishable));
      fd.append("Inventory.Description", formData.Description || "");
      fd.append("Inventory.CreatedBy", "Admin");
      fd.append("Inventory.UpdatedBy", "Admin");

      // ✅ UnitID — always append (required)
      fd.append("Inventory.UnitID", formData.UnitID);

      if (formData.CategoryId) fd.append("Inventory.CategoryId", formData.CategoryId);
      if (formData.MenuItemId) fd.append("Inventory.MenuItemId", formData.MenuItemId);
      if (item) fd.append("PublicID", currentPublicID);

      if (imageFile) {
        fd.append("files", imageFile);
      } else if (item?.ProductImage) {
        fd.append("Inventory.ProductImage", item.ProductImage);
      }

      await onSave(fd);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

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

        {/* Header */}
        <div className="px-10 pt-10 pb-6 flex items-center justify-between shrink-0">
          <h2 className="text-[28px] font-bold text-white tracking-tight">
            {item ? "Edit Inventory" : "Add New Inventory"}
          </h2>
          <button onClick={onClose}
            className="h-10 w-10 bg-[#2D2D2D] rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-all shadow-lg">
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-10 pb-6 space-y-6 custom-scrollbar">

          {/* Image Upload */}
          <div className="flex flex-col items-center gap-3">
            <div
              className="h-40 w-40 bg-[#2D2D2D] rounded-[32px] flex items-center justify-center overflow-hidden border border-white/5 cursor-pointer"
              onClick={() => document.getElementById("imageInput")?.click()}
            >
              {imagePreview
                ? <img src={imagePreview} className="h-full w-full object-cover" alt="Preview" />
                : <ImageIcon className="h-14 w-14 text-[#3D3D3D]" />
              }
              <input id="imageInput" type="file" hidden accept="image/*" onChange={handleImageChange} />
            </div>
            <button onClick={() => document.getElementById("imageInput")?.click()}
              className="text-[#F4B5D1] text-xs font-bold hover:underline">
              Change Profile Picture
            </button>
          </div>

          {/* Product Type */}
          <div className="space-y-2">
            <label className="text-white font-bold text-sm ml-1">Product Type</label>
            <div className="flex items-center gap-4 bg-[#2D2D2D] rounded-[20px] px-6 py-4">
              {[
                { value: "RawMaterial", label: "Raw Material", desc: "Ingredients used in recipes (e.g. Wheat, Tomato)" },
                { value: "FinishProduct", label: "Finish Product", desc: "Ready-made items (e.g. Pizza, Cold Drink)" },
              ].map((opt) => (
                <label key={opt.value} className="flex items-center gap-3 cursor-pointer flex-1">
                  <div className={cn(
                    "h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all shrink-0",
                    formData.ProductType === opt.value ? "border-[#F4B5D1]" : "border-gray-700"
                  )}>
                    {formData.ProductType === opt.value && <div className="h-2.5 w-2.5 bg-[#F4B5D1] rounded-full" />}
                  </div>
                  <input type="radio" className="hidden" checked={formData.ProductType === opt.value}
                    onChange={() => patch({ ProductType: opt.value, UnitID: "" })} />
                  <div>
                    <span className="text-sm font-bold text-white block">{opt.label}</span>
                    <span className="text-xs text-gray-500">{opt.desc}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* ══ RAW MATERIAL FIELDS ══ */}
          {!isFinishProduct && (
            <div className="grid grid-cols-2 gap-x-8 gap-y-5">

              <div className="space-y-2 col-span-2">
                <label className="text-white font-bold text-sm ml-1">Raw Material</label>
                <StyledSelect value={selectedRawMaterialId} onChange={handleRawMaterialChange}>
                  <option value="">Select Raw Material</option>
                  {rawMaterials.map((rm) => (
                    <option key={rm.Id} value={rm.Id.toString()}>{rm.Name}</option>
                  ))}
                </StyledSelect>
              </div>

              {/* ✅ Quantity */}
              <div className="space-y-2">
                <label className="text-white font-bold text-sm ml-1">Quantity</label>
                <input
                  type="number"
                  placeholder="Enter quantity"
                  min="1"
                  className="w-full bg-[#2D2D2D] border-none rounded-[20px] px-6 py-4 text-white text-sm placeholder:text-gray-700 focus:ring-1 focus:ring-[#F4B5D1]/50"
                  value={formData.Quantity}
                  onChange={(e) => patch({ Quantity: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-white font-bold text-sm ml-1">Stock</label>
                <StyledSelect value={formData.StockStatus} onChange={(v) => patch({ StockStatus: v })}>
                  <option value="instock">In Stock</option>
                  <option value="outofstock">Out of Stock</option>
                </StyledSelect>
              </div>

              <div className="space-y-2">
                <label className="text-white font-bold text-sm ml-1">Status</label>
                <StyledSelect value={formData.ProductStatus} onChange={(v) => patch({ ProductStatus: v })}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Draft">Draft</option>
                </StyledSelect>
              </div>

            </div>
          )}

          {/* ══ FINISH PRODUCT FIELDS ══ */}
          {isFinishProduct && (
            <div className="grid grid-cols-2 gap-x-8 gap-y-5">

              <div className="space-y-2 col-span-2">
                <label className="text-white font-bold text-sm ml-1">Finish Product</label>
                <StyledSelect value={selectedFinishProductId} onChange={handleFinishProductChange}>
                  <option value="">Select Finish Product</option>
                  {finishedProducts.map((fp) => (
                    <option key={fp.Id} value={fp.Id.toString()}>{fp.Name}</option>
                  ))}
                </StyledSelect>
              </div>

              {/* Quantity */}
              <div className="space-y-2">
                <label className="text-white font-bold text-sm ml-1">Quantity</label>
                <input
                  type="number"
                  placeholder="Enter quantity"
                  min="1"
                  className="w-full bg-[#2D2D2D] border-none rounded-[20px] px-6 py-4 text-white text-sm placeholder:text-gray-700 focus:ring-1 focus:ring-[#F4B5D1]/50"
                  value={formData.Quantity}
                  onChange={(e) => patch({ Quantity: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-white font-bold text-sm ml-1">Stock</label>
                <StyledSelect value={formData.StockStatus} onChange={(v) => patch({ StockStatus: v })}>
                  <option value="instock">In Stock</option>
                  <option value="outofstock">Out of Stock</option>
                </StyledSelect>
              </div>

              <div className="space-y-2">
                <label className="text-white font-bold text-sm ml-1">Status</label>
                <StyledSelect value={formData.ProductStatus} onChange={(v) => patch({ ProductStatus: v })}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Draft">Draft</option>
                </StyledSelect>
              </div>

            </div>
          )}

          {/* Perishable */}
          <div className="flex items-center gap-8 py-1">
            <span className="text-white font-bold text-sm">Perishable</span>
            <div className="flex items-center gap-9">
              {([true, false] as const).map((val) => (
                <label key={String(val)} className="flex items-center gap-2.5 cursor-pointer">
                  <div className={cn(
                    "h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all",
                    formData.IsPerishable === val ? "border-[#F4B5D1]" : "border-gray-700"
                  )}>
                    {formData.IsPerishable === val && <div className="h-2.5 w-2.5 bg-[#F4B5D1] rounded-full" />}
                  </div>
                  <input type="radio" className="hidden" checked={formData.IsPerishable === val}
                    onChange={() => patch({ IsPerishable: val })} />
                  <span className="text-sm font-bold text-gray-500">{val ? "Yes" : "No"}</span>
                </label>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-10 py-8 flex items-center justify-end gap-9 shrink-0 border-t border-white/5">
          <button onClick={onClose} className="text-white font-bold hover:underline">Cancel</button>
          <Button onClick={handleSubmit} disabled={isSaving}
            className="bg-[#F4B5D1] text-black px-12 py-4 rounded-[22px] font-bold hover:opacity-90 min-w-[150px] shadow-lg shadow-[#F4B5D1]/10 text-lg">
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <ManageUnitsPanel
        isOpen={isManageUnitsOpen}
        onClose={() => setIsManageUnitsOpen(false)}
        onUpdate={fetchUnits}
      />
    </>
  );
}