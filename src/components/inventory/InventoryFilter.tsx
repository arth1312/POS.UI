"use client";

import { useState, useEffect } from "react";
import { ChevronDown, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { categoryService } from "@/services/category-service";
import { unitsService } from "@/services/units-service";
import { CategoryResponse, UnitsResponse } from "@/types/api";

interface InventoryFilterProps {
  onFilterChange: (filters: any) => void;
  totalProducts: number;
  statusCounts?: {
    AllCount: number;
    ActiveCount: number;
    InactiveCount: number;
    DraftCount: number;
  };
}

export function InventoryFilter({ onFilterChange, totalProducts, statusCounts }: InventoryFilterProps) {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [units, setUnits] = useState<UnitsResponse[]>([]);
  
  const [filters, setFilters] = useState({
    status: "All",
    categoryId: "",
    stockStatus: "",
    unitId: "",
    minQuantity: "",
    minPrice: "",
    maxPrice: ""
  });

  useEffect(() => {
    Promise.all([
      categoryService.getCategory(),
      unitsService.getUnits()
    ]).then(([catData, unitData]) => {
      if (Array.isArray(catData)) setCategories(catData);
      if (Array.isArray(unitData)) setUnits(unitData);
    });
  }, []);

  const updateFilter = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const resetFilters = () => {
    const defaultFilters = {
      status: "All",
      categoryId: "",
      stockStatus: "",
      unitId: "",
      minQuantity: "",
      minPrice: "",
      maxPrice: ""
    };
    setFilters(defaultFilters);
    onFilterChange(defaultFilters);
  };

  const statusOptions = [
    { label: "All", count: statusCounts?.AllCount || totalProducts },
    { label: "Active", count: statusCounts?.ActiveCount || 0 },
    { label: "Inactive", count: statusCounts?.InactiveCount || 0 },
    { label: "Draft", count: statusCounts?.DraftCount || 0 },
  ];

  return (
    <div className="bg-[#1A1A1A] rounded-2xl p-5 space-y-5 border border-white/5 sticky top-8">
      {/* Product Status */}
      <div className="space-y-4">
        <h3 className="text-gray-100 font-semibold text-base">Product Status</h3>
        <div className="grid grid-cols-2 gap-2">
          {statusOptions.map((opt) => (
            <button
              key={opt.label}
              onClick={() => updateFilter('status', opt.label)}
              className={cn(
                "flex items-center justify-between px-4 py-2.5 rounded-lg text-xs transition-all border",
                filters.status === opt.label
                  ? "bg-[#2D2D2D] border-[#F4B5D1] text-gray-100 shadow-lg shadow-black/20"
                  : "bg-[#262626] border-white/5 text-gray-400 hover:border-white/10"
              )}
            >
              <span>{opt.label}</span>
              <span className={cn(
                "px-2 py-0.5 rounded-md text-[10px] font-bold",
                filters.status === opt.label ? "bg-[#F4B5D1] text-black" : "bg-[#2D2D2D] text-gray-500"
              )}>
                {opt.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div className="space-y-2">
        <h3 className="text-gray-400 text-[11px] font-bold uppercase tracking-widest">Category</h3>
        <div className="relative">
          <select 
            value={filters.categoryId}
            onChange={(e) => updateFilter('categoryId', e.target.value)}
            className="w-full bg-[#333333]/50 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-gray-100 appearance-none focus:border-[#F4B5D1]/50 transition-colors"
          >
            <option value="">All</option>
            {categories.map((cat, index) => (
              <option key={cat.CategoryId || index} value={cat.CategoryId}>{cat.CategoryName}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
        </div>
      </div>

      {/* Stock */}
      <div className="space-y-2">
        <h3 className="text-gray-400 text-[11px] font-bold uppercase tracking-widest">Stock</h3>
        <div className="relative">
          <select 
            value={filters.stockStatus}
            onChange={(e) => updateFilter('stockStatus', e.target.value)}
            className="w-full bg-[#333333]/50 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-gray-100 appearance-none focus:border-[#F4B5D1]/50"
          >
            <option value="">All</option>
            <option value="instock">InStock</option>
            <option value="outofstock">OutOfStock</option>
          </select>
          <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
        </div>
      </div>

      {/* Value */}
      <div className="space-y-2">
        <h3 className="text-gray-400 text-[11px] font-bold uppercase tracking-widest">Value</h3>
        <div className="relative">
          <select 
            value={filters.unitId}
            onChange={(e) => updateFilter('unitId', e.target.value)}
            className="w-full bg-[#333333]/50 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-gray-100 appearance-none focus:border-[#F4B5D1]/50"
          >
            <option value="">All</option>
            {units.map((u, index) => (
              <option key={u.UnitID || index} value={u.UnitID}>{u.UnitName}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
        </div>
      </div>

      {/* Piece / Item / Quantity */}
      <div className="space-y-2">
        <h3 className="text-gray-400 text-[11px] font-bold uppercase tracking-widest">Piece / Item / Quantity</h3>
        <input 
          type="number"
          placeholder="50"
          value={filters.minQuantity}
          onChange={(e) => updateFilter('minQuantity', e.target.value)}
          className="w-full bg-[#333333]/50 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-gray-100 placeholder:text-gray-700 focus:border-[#F4B5D1]/50"
        />
      </div>

      {/* Price */}
      <div className="space-y-2">
        <h3 className="text-gray-400 text-[11px] font-bold uppercase tracking-widest">Price</h3>
        <div className="space-y-3">
          <div className="relative">
            <input 
              type="number"
              placeholder="50"
              value={filters.minPrice}
              onChange={(e) => updateFilter('minPrice', e.target.value)}
              className="w-full bg-[#333333]/50 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-gray-100 placeholder:text-gray-700 focus:border-[#F4B5D1]/50"
            />
            <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-600 font-bold">$</span>
          </div>
          <div className="relative">
            <input 
              type="number"
              placeholder="120"
              value={filters.maxPrice}
              onChange={(e) => updateFilter('maxPrice', e.target.value)}
              className="w-full bg-[#333333]/50 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-gray-100 placeholder:text-gray-700 focus:border-[#F4B5D1]/50"
            />
            <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-600 font-bold">$</span>
          </div>
        </div>
      </div>

      {/* Reset Button */}
      <div className="pt-2">
        <button 
          onClick={resetFilters}
          className="w-full bg-[#F4B5D1] text-black font-bold py-2.5 rounded-xl text-sm transition-all hover:opacity-90 shadow-lg shadow-[#F4B5D1]/10"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
}
