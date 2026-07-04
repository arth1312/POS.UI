"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { CategoryCard } from "@/components/menu/CategoryCard";
import { RawMaterialsTable } from "@/components/rawmaterials/RawMaterialsTable";
import { AddRawMaterialPanel } from "@/components/rawmaterials/AddRawMaterialPanel";
import { categoryService } from "@/services/category-service";
import { rawMaterialService } from "@/services/raw-material-service";
import { menusService } from "@/services/menus-service";
import { unitsService } from "@/services/units-service";
import { CategoryResponse, RawMaterialResponse, RawMaterialRequest, MenusResponse, UnitsResponse } from "@/types/api";
import { Plus, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ManageUnitsPanel } from "@/components/rawmaterials/ManageUnitsPanel";
import { AddRecipePanel } from "@/components/menu/AddRecipePanel";

export default function RawMaterialPage() {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [menus, setMenus] = useState<MenusResponse[]>([]);
  const [units, setUnits] = useState<UnitsResponse[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterialResponse[]>([]);
  
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeMenuTab, setActiveMenuTab] = useState<string>("All");
  const [isAddPanelOpen, setIsAddPanelOpen] = useState(false);
  const [isManageUnitsOpen, setIsManageUnitsOpen] = useState(false);
  const [isRecipePanelOpen, setIsRecipePanelOpen] = useState(false);
  const [editingRawMaterial, setEditingRawMaterial] = useState<RawMaterialResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // ─── Fetch functions ───────────────────────────────────────────
  const fetchCategories = async () => {
    try {
      const data = await categoryService.getCategory();
      if (Array.isArray(data)) setCategories(data);
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  };

  const fetchMenus = async () => {
    try {
      const data = await menusService.getMenus();
      if (Array.isArray(data)) setMenus(data);
    } catch (error) {
      console.error("Failed to fetch menus", error);
    }
  };

  const fetchUnits = async () => {
    try {
      const data = await unitsService.getUnits();
      if (Array.isArray(data)) setUnits(data);
    } catch (error) {
      console.error("Failed to fetch units", error);
    }
  };

  const fetchRawMaterials = async () => {
    try {
      const data = await rawMaterialService.getRawMaterials("", 1, 100);
      if (Array.isArray(data)) setRawMaterials(data);
    } catch (error) {
      console.error("Failed to fetch raw materials", error);
    }
  };

  // ─── Handlers ──────────────────────────────────────────────────
  const handleBulkDelete = async () => {
    if (confirm(`Are you sure you want to delete ${selectedIds.length} item(s)?`)) {
      try {
        for (const id of selectedIds) {
          await rawMaterialService.deleteRawMaterial(id);
        }
        setSelectedIds([]);
        fetchRawMaterials();
        alert("Raw materials deleted successfully");
      } catch (error) {
        alert("Failed to delete selected items");
      }
    }
  };

  const handleSaveRawMaterial = async (data: Partial<RawMaterialRequest>, fileItems?: any[]) => {
    try {
      if (editingRawMaterial) {
        await rawMaterialService.editRawMaterial({ 
          PublicId: editingRawMaterial.PublicId, 
          RawMaterial: data, 
          FileItems: fileItems 
        });
        alert("Raw material updated successfully");
      } else {
        await rawMaterialService.addRawMaterial({ 
          RawMaterial: { ...data, PublicId: "00000000-0000-0000-0000-000000000000" }, 
          FileItems: fileItems 
        });
        alert("Raw material added successfully");
      }
      setIsAddPanelOpen(false);
      fetchRawMaterials();
    } catch (error: any) {
      console.error(error);
      alert(`Failed to save raw material: ${error.message || error}`);
    }
  };

  const handleDeleteRawMaterial = async (item: RawMaterialResponse) => {
    if (confirm(`Are you sure you want to delete "${item.RawMaterialName}"?`)) {
      try {
        await rawMaterialService.deleteRawMaterial(item.PublicId);
        fetchRawMaterials();
        alert("Raw material deleted successfully");
      } catch (error) {
        alert("Failed to delete raw material");
      }
    }
  };

  // ─── Effects ───────────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchCategories(), fetchMenus(), fetchUnits(), fetchRawMaterials()]);
      setLoading(false);
    };
    init();
  }, []);

  // Filter products based on selected Category and Menu Tab
  const filteredItems = rawMaterials.filter(item => {
    if (selectedCategory !== "All") {
      const cat = categories.find(c => c.CategoryName === selectedCategory);
      if (cat && item.CategoryId !== cat.CategoryId) return false;
    }
    if (activeMenuTab !== "All") {
      const menu = menus.find(m => m.MenuName === activeMenuTab);
      if (menu && item.MenuId !== menu.MenuId) return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#121212]">
      <Header title="Raw Materials" />

      <div className="p-6 space-y-10">
        
        {/* ════════════ CATEGORIES ════════════ */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-100">Categories</h2>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            <CategoryCard
              name="All"
              count={rawMaterials.length}
              icon="All"
              active={selectedCategory === "All"}
              onClick={() => setSelectedCategory("All")}
            />
            {categories.map((cat) => (
              <CategoryCard
                key={cat.PublicId}
                name={cat.CategoryName}
                count={rawMaterials.filter(i => i.CategoryId === cat.CategoryId).length}
                icon={cat.CategoryIcon || cat.CategoryName}
                active={selectedCategory === cat.CategoryName}
                onClick={() => setSelectedCategory(cat.CategoryName)}
              />
            ))}
          </div>
        </section>

        {/* ════════════ RAW MATERIALS LIST ════════════ */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-100">Master Raw Materials</h2>
            <div className="flex items-center gap-4">
              {selectedIds.length > 0 && (
                <Button
                  className="bg-red-500/20 text-red-500 hover:bg-red-500/30 px-5 py-2 rounded-xl font-bold text-base transition-colors"
                  onClick={handleBulkDelete}
                >
                  Delete Selected ({selectedIds.length})
                </Button>
              )}
              <Button
                onClick={() => setIsManageUnitsOpen(true)}
                className="bg-white/5 text-gray-300 rounded-xl font-bold px-5 py-2 flex items-center gap-2 hover:bg-white/10 transition-colors"
              >
                <Settings2 className="w-4 h-4" />
                Manage Units
              </Button>
              <Button
                onClick={() => { setEditingRawMaterial(null); setIsAddPanelOpen(true); }}
                className="bg-[#F4B5D1] text-black rounded-xl font-bold px-5 py-2 flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                <Plus className="w-4 h-4" />
                Add Raw Material
              </Button>
            </div>
          </div>

          {/* Menu tab filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setActiveMenuTab("All")}
              className={cn(
                "px-5 py-2 rounded-full font-bold text-xs transition-all duration-300 whitespace-nowrap",
                activeMenuTab === "All"
                  ? "bg-[#F4B5D1] text-black shadow-lg shadow-[#F4B5D1]/10"
                  : "text-gray-400 hover:text-gray-100"
              )}
            >
              All Menus
            </button>
            {menus.map((menu) => (
              <button
                key={menu.PublicId}
                onClick={() => setActiveMenuTab(menu.MenuName)}
                className={cn(
                  "px-5 py-2 rounded-full font-bold text-xs transition-all duration-300 whitespace-nowrap",
                  activeMenuTab === menu.MenuName
                    ? "bg-[#F4B5D1] text-black shadow-lg shadow-[#F4B5D1]/10"
                    : "text-gray-400 hover:text-gray-100"
                )}
              >
                {menu.MenuName}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#F4B5D1]" />
            </div>
          ) : (
            <RawMaterialsTable
              items={filteredItems}
              units={units}
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
              onEdit={(item) => { setEditingRawMaterial(item); setIsAddPanelOpen(true); }}
              onDelete={handleDeleteRawMaterial}
            />
          )}
        </section>
      </div>

      <AddRawMaterialPanel
        isOpen={isAddPanelOpen}
        onClose={() => { setIsAddPanelOpen(false); setEditingRawMaterial(null); }}
        onSave={handleSaveRawMaterial}
        initialData={editingRawMaterial || undefined}
      />

      <ManageUnitsPanel
        isOpen={isManageUnitsOpen}
        onClose={() => setIsManageUnitsOpen(false)}
        onUpdate={fetchUnits}
      />

      <AddRecipePanel
        isOpen={isRecipePanelOpen}
        onClose={() => setIsRecipePanelOpen(false)}
        onSave={() => { setIsRecipePanelOpen(false); }}
      />
    </div>
  );
}
