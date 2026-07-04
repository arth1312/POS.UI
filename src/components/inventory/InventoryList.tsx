"use client";

import { InventoryResponse } from "@/types/api";
import { Pencil, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";

interface InventoryListProps {
  items: InventoryResponse[];
  loading: boolean;
  onEdit?: (item: InventoryResponse) => void;
  onDelete?: (item: InventoryResponse) => void;
}

export function InventoryList({ items, loading, onEdit, onDelete }: InventoryListProps) {
  if (loading) {
    return <div className="text-gray-400 p-6 text-center">Loading products...</div>;
  }

  if (items.length === 0) {
    return <div className="text-gray-400 p-6 text-center bg-[#1A1A1A] rounded-3xl border border-dashed border-white/10">No products found.</div>;
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div 
          key={`${item.PublicId}-${index}`} 
          className="bg-[#1A1A1A] hover:bg-[#222222] transition-all rounded-2xl p-3 flex items-center gap-3 border border-white/5 group"
        >
          {/* Left Side: Image and Name */}
          <div className="flex items-center gap-5 w-[40%] flex-shrink-0">
            {/* Product Image */}
            <div className="h-[60px] w-[60px] rounded-2xl overflow-hidden bg-[#262626] flex-shrink-0 border border-white/10 shadow-xl">
              {item.ProductImage ? (
                <img 
                  src={item.ProductImage.startsWith('data:') ? item.ProductImage : `http://localhost:5281/uploads/Inventory/${item.ProductImage}`} 
                  alt={item.ProductName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-gray-500 font-bold text-xl">
                  {item.ProductName?.substring(0, 1)}
                </div>
              )}
            </div>

            {/* Product Basic Info */}
            <div className="space-y-0.5">
              <h4 className="text-gray-100 font-semibold text-base leading-tight">{item.ProductName}</h4>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-gray-500 text-[11px] font-medium uppercase tracking-wider">Stocked Product :</span>
                <span className="text-[#A5A5A5] text-[11px] font-bold">{item.Quantity} {item.UnitName || ''} In Stock</span>
              </div>
            </div>
          </div>

          {/* Right Side: Info Columns */}
          <div className="flex-1 flex items-center justify-between pr-4">
            <div className="flex items-center gap-8 text-sm">
              <div className="space-y-1 w-20">
                <p className="text-[#666666] text-[10px] uppercase font-bold tracking-widest">Status</p>
                <p className="text-gray-100 font-semibold">{item.ProductStatus || 'Active'}</p>
              </div>
              
              <div className="space-y-1 w-24">
                <p className="text-[#666666] text-[10px] uppercase font-bold tracking-widest">Category</p>
                <p className="text-gray-100 font-semibold">{item.CategoryName || '-'}</p>
              </div>

              <div className="space-y-1 w-28">
                <p className="text-[#666666] text-[10px] uppercase font-bold tracking-widest">Retail Price</p>
                <p className="text-gray-100 font-bold text-sm">${item.Price?.toFixed(2)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => onEdit?.(item)}
                className="text-gray-500 hover:text-white transition-colors p-2 rounded-xl hover:bg-white/5"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button 
                onClick={() => onDelete?.(item)}
                className="text-gray-500 hover:text-red-500 transition-colors p-2 rounded-xl hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
