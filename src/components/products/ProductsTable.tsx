"use client";

import { Edit2, Trash2, Eye, ChefHat } from "lucide-react";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { ProductMasterResponse } from "@/types/api";

interface ProductsTableProps {
  items: ProductMasterResponse[];
  onEdit?: (item: ProductMasterResponse) => void;
  onDelete?: (item: ProductMasterResponse) => void;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onViewRecipe?: (item: ProductMasterResponse) => void;
  onEditRecipe?: (item: ProductMasterResponse) => void;
}

export function ProductsTable({ 
  items, 
  onEdit, 
  onDelete, 
  selectedIds = [], 
  onSelectionChange,
  onViewRecipe,
  onEditRecipe
}: ProductsTableProps) {
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      onSelectionChange?.(items.map(item => item.PublicId));
    } else {
      onSelectionChange?.([]);
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange?.(selectedIds.filter(x => x !== id));
    } else {
      onSelectionChange?.([...selectedIds, id]);
    }
  };

  const allSelected = items.length > 0 && selectedIds.length === items.length;

  return (
    <div className="w-full overflow-x-auto rounded-2xl bg-[#1E1E1E]/50 border border-white/5">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/5 text-gray-500 text-xs uppercase tracking-wider">
            <th className="p-4 font-medium">
              <input 
                type="checkbox" 
                checked={allSelected}
                onChange={handleSelectAll}
                className="rounded bg-transparent border-gray-600" 
              />
            </th>
            <th className="p-4 font-medium">Product</th>
            <th className="p-4 font-medium">Product Name</th>
            <th className="p-4 font-medium">Type</th>
            <th className="p-4 font-medium">Product Code</th>
            <th className="p-4 font-medium">Stock</th>
            <th className="p-4 font-medium">Category</th>
            <th className="p-4 font-medium">Price</th>
            <th className="p-4 font-medium">Availability</th>
            <th className="p-4 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {items.map((item) => (
            <tr key={`${item.PublicId}-${item.ProductId}`} className="hover:bg-white/5 transition-colors group">
              <td className="p-4">
                <input 
                  type="checkbox" 
                  checked={selectedIds.includes(item.PublicId)}
                  onChange={() => handleSelectOne(item.PublicId)}
                  className="rounded bg-transparent border-gray-600" 
                />
              </td>
              <td className="p-4">
                <div className="w-10 h-10 rounded-lg bg-[#262626] overflow-hidden">
                  <img 
                    src={item.ProductImage ? `${API_IMAGE_BASE}/uploads/ProductMaster/${item.ProductImage}` : "/placeholder-food.png"} 
                    alt={item.ProductName}
                    className="w-full h-full object-cover"
                  />
                </div>
              </td>
              <td className="p-4">
                <div className="flex flex-col">
                  <span className="font-bold text-gray-100">{item.ProductName}</span>
                  <span className="text-[11px] text-gray-500 line-clamp-1">{item.ProductDescription}</span>
                </div>
              </td>
              <td className="p-4">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  item.ProductType === "FinishProduct" 
                    ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" 
                    : "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                }`}>
                  {item.ProductType === "FinishProduct" ? "Finish" : "Raw"}
                </span>
              </td>
              <td className="p-4 text-gray-400 font-mono text-xs">{item.ProductCode || "-"}</td>
              <td className="p-4 text-gray-400 text-xs">{item.Stock} items</td>
              <td className="p-4">
                <span className="bg-white/5 text-gray-300 px-3 py-1 rounded-full text-xs font-medium border border-white/5 whitespace-nowrap">
                  {item.CategoryName || `Category ${item.CategoryId}`}
                </span>
              </td>
              <td className="p-4 font-bold text-[#F4B5D1]">${item.Price}</td>
              <td className="p-4">
                <span className="text-[#F4B5D1] text-xs font-bold uppercase tracking-widest">{item.AvailabilityStatus || "In Stock"}</span>
              </td>
              <td className="p-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  {item.ProductType === "FinishProduct" && (
                    <>
                      <button 
                        onClick={() => onViewRecipe?.(item)}
                        title="View Recipe"
                        className="p-2 hover:bg-purple-500/10 rounded-lg text-purple-400 hover:text-purple-300 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => onEditRecipe?.(item)}
                        title="Configure Recipe"
                        className="p-2 hover:bg-pink-500/10 rounded-lg text-pink-400 hover:text-pink-300 transition-colors"
                      >
                        <ChefHat className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <button 
                    onClick={() => onEdit?.(item)}
                    className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => onDelete?.(item)}
                    className="p-2 hover:bg-white/10 rounded-lg text-red-400/50 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr>
              <td colSpan={10} className="p-8 text-center text-gray-500 text-sm">
                No products found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
