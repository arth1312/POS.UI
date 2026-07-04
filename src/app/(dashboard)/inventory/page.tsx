"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { InventoryFilter } from "@/components/inventory/InventoryFilter";
import { InventoryList } from "@/components/inventory/InventoryList";
import { InventoryModal } from "@/components/inventory/InventoryModal";
import { Header } from "@/components/layout/Header";
import { inventoryService, InventoryFilters } from "@/services/inventory-service";
import { InventoryResponse } from "@/types/api";
import { WasteManagementView } from "@/components/inventory/WasteManagementView";
import { StockDiagnosticsView } from "@/components/inventory/StockDiagnosticsView";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "inventory", label: "Inventory" },
  { id: "waste", label: "Waste Management" },
  { id: "diagnostics", label: "Stock Diagnostics" }
] as const;

type TabId = typeof TABS[number]["id"];

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [statusCounts, setStatusCounts] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryResponse | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("inventory");
  
  const [activeFilters, setActiveFilters] = useState<InventoryFilters>({
    status: "All",
    categoryId: "",
    stockStatus: "",
    unitId: "",
    minQuantity: "",
    minPrice: "",
    maxPrice: "",
    pageNumber: 1,
    pageSize: 20
  });

  const fetchInventory = async (filters: InventoryFilters) => {
    setLoading(true);
    try {
      const response = await inventoryService.getInventory(filters);
      if (response.Success) {
        const data = response.Data || [];
        setItems(data);
        setTotalCount(response.TotalRecords || data.length);
        setStatusCounts(response.Summary);
      }
    } catch (error) {
      console.error("Error fetching inventory:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory(activeFilters);
  }, [activeFilters]);

  const handleFilterChange = (newFilters: any) => {
    setActiveFilters(prev => ({ ...prev, ...newFilters, pageNumber: 1 }));
  };

  const handleAdd = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item: InventoryResponse) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleSave = async (formData: FormData) => {
    try {
      if (editingItem) {
        await inventoryService.updateInventory(formData);
      } else {
        await inventoryService.addInventory(formData);
      }
      setIsModalOpen(false);
      fetchInventory(activeFilters);
    } catch (error) {
      console.error("Error saving inventory:", error);
    }
  };

  const handleDelete = async (item: InventoryResponse) => {
    if (confirm(`Are you sure you want to delete ${item.ProductName}?`)) {
      try {
        await inventoryService.deleteInventory(item.PublicId);
        fetchInventory(activeFilters);
      } catch (error) {
        console.error("Error deleting inventory:", error);
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0F0F0F]">
      <Header title="Inventory" />

      <div className="px-6 mt-2">
        <div className="flex items-center gap-5 border-b border-white/5">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabId)}
              className={cn(
                "pb-4 text-[15px] font-medium transition-all relative",
                activeTab === tab.id
                  ? "text-white"
                  : "text-gray-500 hover:text-gray-300"
              )}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full shadow-[0_-2px_8px_rgba(244,181,209,0.5)]" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 flex flex-col gap-6">
        {activeTab === "inventory" ? (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{totalCount}</span>
                <span className="text-gray-500 font-medium text-sm">total products</span>
              </div>
              
              <Button 
                onClick={handleAdd}
                className="bg-[#F4B5D1] text-black px-5 py-2.5 rounded-2xl font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-[#F4B5D1]/10 h-[44px] text-sm"
              >
                <Plus className="h-5 w-5" />
                Add New Inventory
              </Button>
            </div>

            <div className="flex gap-6">
              <div className="w-[280px] flex-shrink-0">
                <InventoryFilter 
                  onFilterChange={handleFilterChange} 
                  totalProducts={totalCount}
                  statusCounts={statusCounts}
                />
              </div>

              <div className="flex-1">
                <InventoryList 
                  items={items} 
                  loading={loading} 
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </div>
            </div>

            <InventoryModal 
              isOpen={isModalOpen} 
              onClose={() => setIsModalOpen(false)}
              onSave={handleSave}
              item={editingItem}
            />
          </>
        ) : activeTab === "waste" ? (
          <WasteManagementView />
        ) : (
          <StockDiagnosticsView />
        )}
      </div>
    </div>
  );
}
