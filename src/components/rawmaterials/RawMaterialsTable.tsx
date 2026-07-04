"use client";

import { Edit2, Trash2 } from "lucide-react";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { RawMaterialResponse, UnitsResponse } from "@/types/api";

interface RawMaterialsTableProps {
  items: RawMaterialResponse[];
  units: UnitsResponse[];
  onEdit?: (item: RawMaterialResponse) => void;
  onDelete?: (item: RawMaterialResponse) => void;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
}

export function RawMaterialsTable({ 
  items, 
  units,
  onEdit, 
  onDelete, 
  selectedIds = [], 
  onSelectionChange 
}: RawMaterialsTableProps) {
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

  const getUnitName = (unitId: number | null | undefined) => {
    if (!unitId) return "-";
    const u = units.find(unit => unit.UnitID === unitId);
    return u ? u.UnitName : `Unit ${unitId}`;
  };

  return (
    <div className="w-full overflow-x-auto rounded-2xl bg-[#1E1E1E]/50 border border-white/5">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/5 text-gray-500 text-xs uppercase tracking-wider">
            <th className="p-4 font-medium w-12">
              <input 
                type="checkbox" 
                checked={allSelected}
                onChange={handleSelectAll}
                className="rounded bg-transparent border-gray-600 focus:ring-0 text-[#F4B5D1]" 
              />
            </th>
            <th className="p-4 font-medium w-16">Image</th>
            <th className="p-4 font-medium">Raw Material</th>
            <th className="p-4 font-medium">Code</th>
            <th className="p-4 font-medium">Category</th>
            <th className="p-4 font-medium">Menu Tab</th>
            <th className="p-4 font-medium">Price</th>
            <th className="p-4 font-medium">Stock / Unit</th>
            <th className="p-4 font-medium">Availability</th>
            <th className="p-4 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {items.map((item) => (
            <tr key={item.PublicId} className="hover:bg-white/5 transition-colors group">
              <td className="p-4">
                <input 
                  type="checkbox" 
                  checked={selectedIds.includes(item.PublicId)}
                  onChange={() => handleSelectOne(item.PublicId)}
                  className="rounded bg-transparent border-gray-600 focus:ring-0 text-[#F4B5D1]" 
                />
              </td>
              <td className="p-4">
                <div className="w-10 h-10 rounded-lg bg-[#262626] overflow-hidden flex items-center justify-center">
                  <img 
                    src={item.ProductImage ? `${API_IMAGE_BASE}/uploads/RawMaterial/${item.ProductImage}` : "/placeholder-food.png"} 
                    alt={item.RawMaterialName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/placeholder-food.png";
                    }}
                  />
                </div>
              </td>
              <td className="p-4">
                <div className="flex flex-col">
                  <span className="font-bold text-gray-100">{item.RawMaterialName}</span>
                  {item.RawMaterialDescription && (
                    <span className="text-[11px] text-gray-500 line-clamp-1">{item.RawMaterialDescription}</span>
                  )}
                </div>
              </td>
              <td className="p-4 text-gray-400 font-mono text-xs">{item.RawMaterialCode || "-"}</td>
              <td className="p-4">
                <span className="bg-white/5 text-gray-300 px-3 py-1 rounded-full text-xs font-medium border border-white/5 whitespace-nowrap">
                  {item.CategoryName || `Category ${item.CategoryId}`}
                </span>
              </td>
              <td className="p-4">
                <span className="text-gray-400 text-xs">{item.MenuName || `Menu ${item.MenuId}`}</span>
              </td>
              <td className="p-4 font-bold text-[#F4B5D1]">${item.Price?.toFixed(2)}</td>
              <td className="p-4 text-gray-400 text-xs font-medium">
                {item.Stock} <span className="text-gray-500 text-[10px] uppercase font-bold">/ {getUnitName(item.UnitId)}</span>
              </td>
              <td className="p-4">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  item.AvailabilityStatus === "In Stock" || !item.AvailabilityStatus
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                    : "bg-red-500/20 text-red-400 border border-red-500/30"
                }`}>
                  {item.AvailabilityStatus || "In Stock"}
                </span>
              </td>
              <td className="p-4 text-right">
                <div className="flex items-center justify-end gap-2">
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
                No raw materials found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
