"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { CategoryCard } from "@/components/menu/CategoryCard";
import { MenuItemsTable } from "@/components/menu/MenuItemsTable";
import { AddCategoryPanel } from "@/components/menu/AddCategoryPanel";
import { AddMenuItemPanel } from "@/components/menu/AddMenuItemPanel";
import { ManageMenusPanel } from "@/components/menu/ManageMenusPanel";
import { AddRecipePanel } from "@/components/menu/AddRecipePanel";
import { RecipeViewerModal } from "@/components/menu/RecipeViewerModal";
import { AddComboPanel } from "@/components/combos/AddComboPanel";
import { categoryService } from "@/services/category-service";
import { menuItemsService } from "@/services/menu-items-service";
import { menusService } from "@/services/menus-service";
import { comboMasterService } from "@/services/combo-master-service";
import { comboDetailService } from "@/services/combo-detail-service";
import {
  CategoryResponse, MenuItemsResponse, CategoryRequest,
  MenuItemsRequest, MenusResponse, ComboMasterResponse, ComboMasterRequest
} from "@/types/api";
import { Plus, ShoppingBag, Trash2 } from "lucide-react";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { cn } from "@/lib/utils";

export default function MenuPage() {
  // Menu Item state
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemsResponse[]>([]);
  const [menus, setMenus] = useState<MenusResponse[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeMenuTab, setActiveMenuTab] = useState<string>("All");
  const [isCategoryPanelOpen, setIsCategoryPanelOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryResponse | null>(null);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isManageMenusOpen, setIsManageMenusOpen] = useState(false);
  const [isRecipePanelOpen, setIsRecipePanelOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItemsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMenuIds, setSelectedMenuIds] = useState<string[]>([]);

  // Recipe View State
  const [isRecipeViewerOpen, setIsRecipeViewerOpen] = useState(false);
  const [recipeProductPublicId, setRecipeProductPublicId] = useState("");
  const [recipeProductName, setRecipeProductName] = useState("");
  const [recipePreselectId, setRecipePreselectId] = useState<string | undefined>(undefined);

  // Combo state
  const [combos, setCombos] = useState<ComboMasterResponse[]>([]);
  const [isAddComboPanelOpen, setIsAddComboPanelOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState<ComboMasterResponse | null>(null);
  const [combosLoading, setCombosLoading] = useState(false);

  // ─── Fetch functions ───────────────────────────────────────────
  const fetchCategories = async () => {
    try {
      const data = await categoryService.getCategory();
      if (Array.isArray(data)) setCategories(data);
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const data = await menuItemsService.getMenuItems("", 1, 20, selectedCategory, activeMenuTab);
      if (Array.isArray(data)) setMenuItems(data);
    } catch (error) {
      console.error("Failed to fetch menu items", error);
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

  const fetchCombos = async () => {
    try {
      setCombosLoading(true);
      const data = await comboMasterService.getComboMaster("", 1, 100);
      if (Array.isArray(data)) setCombos(data);
    } catch (error) {
      console.error("Failed to fetch combos", error);
    } finally {
      setCombosLoading(false);
    }
  };

  // ─── Menu Item handlers ────────────────────────────────────────
  const handleBulkDelete = async () => {
    if (confirm(`Are you sure you want to delete ${selectedMenuIds.length} menu item(s)?`)) {
      try {
        await menuItemsService.bulkDeleteMenuItems(selectedMenuIds);
        setSelectedMenuIds([]);
        fetchMenuItems();
      } catch (error) {
        alert("Failed to delete selected menu items");
      }
    }
  };

  const handleSaveCategory = async (data: Partial<CategoryRequest>, fileItems?: any[]) => {
    try {
      if (editingCategory) {
        await categoryService.editCategory({ PublicId: editingCategory.PublicId, Category: data, FileItems: fileItems });
        alert("Category updated successfully");
      } else {
        await categoryService.addCategory({ Category: { ...data, PublicId: "00000000-0000-0000-0000-000000000000" }, FileItems: fileItems });
        alert("Category added successfully");
      }
      setIsCategoryPanelOpen(false);
      fetchCategories();
    } catch (error) {
      alert("Failed to save category");
    }
  };

  const handleSaveMenuItem = async (data: Partial<MenuItemsRequest>, fileItems?: any[]) => {
    try {
      if (editingItem) {
        await menuItemsService.editMenuItems({ PublicId: editingItem.PublicId, MenuItems: data, FileItems: fileItems });
        alert("Menu item updated successfully");
      } else {
        await menuItemsService.addMenuItems({ MenuItems: { ...data, PublicId: "00000000-0000-0000-0000-000000000000" }, FileItems: fileItems });
        alert("Menu item added successfully");
      }
      setIsItemModalOpen(false);
      fetchMenuItems();
    } catch (error) {
      alert("Failed to save menu item");
    }
  };

  // ─── Combo handlers ────────────────────────────────────────────
  const handleToggleComboActive = async (combo: ComboMasterResponse) => {
    try {
      await comboMasterService.editComboMaster({
        PublicId: combo.PublicId,
        ComboMaster: { ComboName: combo.ComboName, FinalPrice: combo.FinalPrice, IsActive: !combo.IsActive }
      });
      fetchCombos();
    } catch (error) {
      alert("Failed to update combo status");
    }
  };

  const handleDeleteCombo = async (combo: ComboMasterResponse) => {
    if (confirm(`Are you sure you want to delete "${combo.ComboName}"?`)) {
      try {
        await comboMasterService.deleteComboMaster(combo.PublicId);
        fetchCombos();
      } catch (error) {
        alert("Failed to delete combo");
      }
    }
  };

  const handleSaveCombo = async (
    comboMaster: Partial<ComboMasterRequest>,
    details: { ItemId: number; ItemName: string; Price: number; Quantity: number; PublicId?: string }[],
    fileItems?: any[]
  ) => {
    try {
      if (editingCombo) {
        await comboMasterService.editComboMaster({ PublicId: editingCombo.PublicId, ComboMaster: comboMaster, FileItems: fileItems });
        const currentDetailsRes = await comboDetailService.getComboDetail(editingCombo.ComboName, 1, 100);
        const currentDetails = Array.isArray(currentDetailsRes) ? currentDetailsRes.filter(d => d.ComboId === editingCombo.ComboId) : [];
        for (const cd of currentDetails.filter(cd => !details.some(d => d.ItemId === cd.ItemId))) {
          await comboDetailService.deleteComboDetail(cd.PublicId);
        }
        for (const item of details) {
          const matched = currentDetails.find(cd => cd.ItemId === item.ItemId);
          if (matched) {
            if (matched.Quantity !== item.Quantity) {
              await comboDetailService.editComboDetail({ PublicId: matched.PublicId, ComboDetail: { ComboId: editingCombo.ComboId, ItemId: item.ItemId, Quantity: item.Quantity } });
            }
          } else {
            await comboDetailService.addComboDetail({ ComboDetail: { ComboId: editingCombo.ComboId, ItemId: item.ItemId, Quantity: item.Quantity } });
          }
        }
        alert("Combo updated successfully");
      } else {
        const newCombo = await comboMasterService.addComboMaster({ ComboMaster: comboMaster, FileItems: fileItems });
        if (newCombo && newCombo.ComboId) {
          for (const item of details) {
            await comboDetailService.addComboDetail({ ComboDetail: { ComboId: newCombo.ComboId, ItemId: item.ItemId, Quantity: item.Quantity } });
          }
        }
        alert("Combo created successfully");
      }
      setIsAddComboPanelOpen(false);
      setEditingCombo(null);
      fetchCombos();
    } catch (error) {
      alert("Failed to save combo");
    }
  };

  // ─── Effects ───────────────────────────────────────────────────
  useEffect(() => {
    fetchMenuItems();
    setSelectedMenuIds([]);
  }, [selectedCategory, activeMenuTab, categories, menus]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchCategories(), fetchMenus(), fetchCombos()]);
      setLoading(false);
    };
    init();
  }, []);

  // ─── Render ────────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen bg-[#121212]">
      <Header title="Menu" />

      <div className="p-6 space-y-10">

        {/* ════════════ CATEGORIES ════════════ */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-100">Categories</h2>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            <CategoryCard
              name="All"
              count={menuItems.length}
              icon="All"
              active={selectedCategory === "All"}
              onClick={() => setSelectedCategory("All")}
            />
            {categories.map((cat) => (
              <CategoryCard
                key={cat.PublicId}
                name={cat.CategoryName}
                count={menuItems.filter(i => i.CategoryId === cat.CategoryId).length}
                icon={cat.CategoryIcon || cat.CategoryName}
                active={selectedCategory === cat.CategoryName}
                onClick={() => setSelectedCategory(cat.CategoryName)}
                onEdit={() => { setEditingCategory(cat); setIsCategoryPanelOpen(true); }}
                onDelete={async () => {
                  if (confirm(`Are you sure you want to delete the "${cat.CategoryName}" category?`)) {
                    try {
                      await categoryService.deleteCategory(cat.PublicId);
                      fetchCategories();
                      if (selectedCategory === cat.CategoryName) setSelectedCategory("All");
                    } catch (error) {
                      alert("Failed to delete category");
                    }
                  }
                }}
              />
            ))}
          </div>
        </section>

        {/* ════════════ MENU ITEMS ════════════ */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-100">Special menu all items</h2>
            <div className="flex items-center gap-4">
              {selectedMenuIds.length > 0 && (
                <Button
                  className="bg-red-500/20 text-red-500 hover:bg-red-500/30 px-5 py-2 rounded-xl font-bold text-base transition-colors"
                  onClick={handleBulkDelete}
                >
                  Delete Selected ({selectedMenuIds.length})
                </Button>
              )}
            </div>
          </div>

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
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#F4B5D1]" />
            </div>
          ) : (
            <MenuItemsTable
              items={menuItems}
              selectedIds={selectedMenuIds}
              onSelectionChange={setSelectedMenuIds}
              onEdit={(item) => { setEditingItem(item); setIsItemModalOpen(true); }}
              onDelete={async (item) => {
                if (confirm("Delete this item?")) {
                  await menuItemsService.deleteMenuItems(item.PublicId);
                  fetchMenuItems();
                }
              }}
            />
          )}
        </section>

        {/* ════════════ COMBO OFFERS ════════════ */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-gray-100">Combo Offers</h2>
              <span className="bg-purple-600/20 text-purple-400 text-xs font-bold px-3 py-1 rounded-full border border-purple-500/30">
                {combos.length} combos
              </span>
            </div>
            <Button
              onClick={() => { setEditingCombo(null); setIsAddComboPanelOpen(true); }}
              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold px-5 py-2 flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              Add Combo Offer
            </Button>
          </div>

          {combosLoading && combos.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-500" />
            </div>
          ) : combos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-3 border border-dashed border-white/10 rounded-3xl">
              <ShoppingBag className="w-14 h-14 text-gray-600" />
              <h3 className="text-base font-bold text-gray-400">No Combo Offers Yet</h3>
              <p className="text-sm text-gray-600 max-w-xs">Create combo offers to bundle items at a special price.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {combos.map((combo) => (
                <div
                  key={combo.PublicId}
                  className="bg-[#1E1E1E]/50 border border-white/5 rounded-3xl p-5 space-y-4 hover:border-purple-500/30 transition-all group relative overflow-hidden"
                >
                  <div className="flex justify-between items-start">
                    <div className="w-16 h-16 bg-[#262626] rounded-2xl overflow-hidden">
                      <img
                        src={combo.ProductImage ? `${API_IMAGE_BASE}/uploads/ComboMaster/${combo.ProductImage}` : "/placeholder-food.png"}
                        alt={combo.ComboName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <span className={cn(
                      "text-[10px] font-bold px-2.5 py-1 rounded-full border tracking-wider uppercase",
                      combo.IsActive
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-red-500/10 text-red-400 border-red-500/20"
                    )}>
                      {combo.IsActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-100 text-lg group-hover:text-purple-400 transition-colors">{combo.ComboName}</h3>
                    <p className="text-xs text-gray-500 line-clamp-2 mt-1">{combo.Description}</p>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <div>
                      <span className="text-xs text-gray-500 line-through">${combo.OriginalPrice}</span>
                      <div className="font-extrabold text-xl text-[#F4B5D1]">${combo.FinalPrice}</div>
                    </div>

                    <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setEditingCombo(combo); setIsAddComboPanelOpen(true); }}
                        className="p-2 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCombo(combo)}
                        className="p-2 hover:bg-red-500/10 rounded-xl text-red-400/50 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>

      {/* ─── Panels / Modals ─── */}
      <AddCategoryPanel
        isOpen={isCategoryPanelOpen}
        onClose={() => setIsCategoryPanelOpen(false)}
        onSave={handleSaveCategory}
        initialData={editingCategory ? {
          CategoryName: editingCategory.CategoryName,
          Description: editingCategory.Description,
          CategoryIcon: editingCategory.CategoryIcon
        } : undefined}
      />
      <AddMenuItemPanel
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        onSave={handleSaveMenuItem}
        initialData={editingItem || undefined}
      />
      <ManageMenusPanel
        isOpen={isManageMenusOpen}
        onClose={() => setIsManageMenusOpen(false)}
        onUpdate={fetchMenus}
      />
      <AddRecipePanel
        isOpen={isRecipePanelOpen}
        defaultFinishProductPublicId={recipePreselectId}
        onClose={() => { setIsRecipePanelOpen(false); setRecipePreselectId(undefined); }}
        onSave={() => { setIsRecipePanelOpen(false); setRecipePreselectId(undefined); fetchMenuItems(); }}
      />
      <RecipeViewerModal
        isOpen={isRecipeViewerOpen}
        onClose={() => setIsRecipeViewerOpen(false)}
        finishProductPublicId={recipeProductPublicId}
        productName={recipeProductName}
        onAddRecipeClick={() => {
          setRecipePreselectId(recipeProductPublicId);
          setIsRecipePanelOpen(true);
        }}
      />
      <AddComboPanel
        isOpen={isAddComboPanelOpen}
        onClose={() => { setIsAddComboPanelOpen(false); setEditingCombo(null); }}
        onSave={handleSaveCombo}
        initialData={editingCombo}
      />
    </div>
  );
}
