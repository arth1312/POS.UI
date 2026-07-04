"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { CategoryCard } from "@/components/menu/CategoryCard";
import { ProductsTable } from "@/components/products/ProductsTable";
import { AddCategoryPanel } from "@/components/menu/AddCategoryPanel";
import { AddProductPanel } from "@/components/products/AddProductPanel";
import { ManageMenusPanel } from "@/components/menu/ManageMenusPanel";
import { AddRecipePanel } from "@/components/menu/AddRecipePanel";
import { RecipeViewerModal } from "@/components/menu/RecipeViewerModal";
import { AddComboPanel } from "@/components/combos/AddComboPanel";
import { categoryService } from "@/services/category-service";
import { productMasterService } from "@/services/product-master-service";
import { menusService } from "@/services/menus-service";
import { comboMasterService } from "@/services/combo-master-service";
import { comboDetailService } from "@/services/combo-detail-service";
import {
  CategoryResponse, ProductMasterResponse, CategoryRequest,
  ProductMasterRequest, MenusResponse, ComboMasterResponse, ComboMasterRequest
} from "@/types/api";
import { Plus, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ProductPage() {
  // Menu Item state
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [products, setProducts] = useState<ProductMasterResponse[]>([]);
  const [menus, setMenus] = useState<MenusResponse[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeMenuTab, setActiveMenuTab] = useState<string>("All");
  const [isCategoryPanelOpen, setIsCategoryPanelOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryResponse | null>(null);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isManageMenusOpen, setIsManageMenusOpen] = useState(false);
  const [isRecipePanelOpen, setIsRecipePanelOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ProductMasterResponse | null>(null);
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

  const fetchProducts = async () => {
    try {
      const data = await productMasterService.getProducts("", 1, 100);
      if (Array.isArray(data)) setProducts(data);
    } catch (error) {
      console.error("Failed to fetch products", error);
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
    if (confirm(`Are you sure you want to delete ${selectedMenuIds.length} item(s)?`)) {
      try {
        for (const id of selectedMenuIds) {
          await productMasterService.deleteProduct(id);
        }
        setSelectedMenuIds([]);
        fetchProducts();
      } catch (error) {
        alert("Failed to delete selected items");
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

  const handleSaveProduct = async (data: Partial<ProductMasterRequest>, fileItems?: any[]) => {
    try {
      if (editingItem) {
        await productMasterService.editProduct({ PublicId: editingItem.PublicId, ProductMaster: data, FileItems: fileItems });
        alert("Product updated successfully");
      } else {
        await productMasterService.addProduct({ ProductMaster: { ...data, PublicId: "00000000-0000-0000-0000-000000000000" }, FileItems: fileItems });
        alert("Product added successfully");
      }
      setIsItemModalOpen(false);
      fetchProducts();
    } catch (error: any) {
      console.error(error);
      alert(`Failed to save product: ${error.message || error}`);
    }
  };

  // ─── Combo handlers ────────────────────────────────────────────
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
    fetchProducts();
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
      <Header title="Product" />

      <div className="p-6 space-y-10">

        {/* ════════════ CATEGORIES ════════════ */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-100">Categories</h2>
            <Button
              onClick={() => { setEditingCategory(null); setIsCategoryPanelOpen(true); }}
              className="bg-[#F4B5D1] text-black rounded-xl font-bold px-5 py-2 flex items-center gap-2 hover:opacity-90"
            >
              <Plus className="w-4 h-4" />
              Add New Category
            </Button>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            <CategoryCard
              name="All"
              count={products.length}
              icon="All"
              active={selectedCategory === "All"}
              onClick={() => setSelectedCategory("All")}
            />
            {categories.map((cat) => (
              <CategoryCard
                key={cat.PublicId}
                name={cat.CategoryName}
                count={products.filter(i => i.CategoryId === cat.CategoryId).length}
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
            <h2 className="text-xl font-bold text-gray-100">All Product</h2>
            <div className="flex items-center gap-4">
              {selectedMenuIds.length > 0 && (
                <Button
                  className="bg-red-500/20 text-red-500 hover:bg-red-500/30 px-5 py-2 rounded-xl font-bold text-base transition-colors"
                  onClick={handleBulkDelete}
                >
                  Delete Selected ({selectedMenuIds.length})
                </Button>
              )}
              <Button
                onClick={() => setIsManageMenusOpen(true)}
                className="bg-white/5 text-gray-300 rounded-xl font-bold px-5 py-2 flex items-center gap-2 hover:bg-white/10 transition-colors"
              >
                <Settings2 className="w-4 h-4" />
                Manage Products
              </Button>
              <Button
                onClick={() => { setRecipePreselectId(undefined); setIsRecipePanelOpen(true); }}
                className="bg-purple-500/20 text-purple-400 rounded-xl font-bold px-5 py-2 flex items-center gap-2 hover:bg-purple-500/30 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Recipe
              </Button>
              <Button
                onClick={() => { setEditingItem(null); setIsItemModalOpen(true); }}
                className="bg-[#F4B5D1] text-black rounded-xl font-bold px-5 py-2 flex items-center gap-2 hover:opacity-90"
              >
                <Plus className="w-4 h-4" />
                Add Product
              </Button>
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
            <ProductsTable
              items={products.filter(p => {
                if (selectedCategory !== "All") {
                  const cat = categories.find(c => c.CategoryName === selectedCategory);
                  if (cat && p.CategoryId !== cat.CategoryId) return false;
                }
                if (activeMenuTab !== "All") {
                  const menu = menus.find(m => m.MenuName === activeMenuTab);
                  if (menu && p.MenuId !== menu.MenuId) return false;
                }
                return true;
              })}
              selectedIds={selectedMenuIds}
              onSelectionChange={setSelectedMenuIds}
              onEdit={(item) => { setEditingItem(item); setIsItemModalOpen(true); }}
              onDelete={async (item) => {
                if (confirm("Delete this item?")) {
                  await productMasterService.deleteProduct(item.PublicId);
                  fetchProducts();
                }
              }}
              onViewRecipe={(item) => {
                setRecipeProductPublicId(item.PublicId);
                setRecipeProductName(item.ProductName || "");
                setIsRecipeViewerOpen(true);
              }}
              onEditRecipe={(item) => {
                setRecipePreselectId(item.PublicId);
                setIsRecipePanelOpen(true);
              }}
            />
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
      <AddProductPanel
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        onSave={handleSaveProduct}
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
        onSave={() => { setIsRecipePanelOpen(false); setRecipePreselectId(undefined); fetchProducts(); }}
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
