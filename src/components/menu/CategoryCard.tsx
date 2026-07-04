"use client";

import { useState, useRef, useEffect } from "react";
import { LucideIcon, LayoutGrid, Pizza, Sandwich, Utensils, Croissant, Coffee, Waves, Edit2, Trash2, MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { API_IMAGE_BASE } from "@/lib/api-client";

interface CategoryCardProps {
  name: string;
  count: number;
  icon: string;
  active?: boolean;
  onClick?: () => void;
  onEdit?: (e: React.MouseEvent) => void;
  onDelete?: (e: React.MouseEvent) => void;
}

const iconMap: Record<string, any> = {
  "All": LayoutGrid,
  "Pizza": Pizza,
  "Burger": Sandwich,
  "Chicken": Utensils,
  "Bakery": Croissant,
  "Beverage": Coffee,
  "Seafood": Waves,
};

export function CategoryCard({ name, count, icon, active, onClick, onEdit, onDelete }: CategoryCardProps) {
  const Icon = iconMap[name] || LayoutGrid;
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showMenu]);

  return (
    <div 
      onClick={onClick}
      className={cn(
        "min-w-[120px] p-4 rounded-3xl cursor-pointer transition-all duration-300 flex flex-col gap-4 border border-transparent relative group",
        active 
          ? "bg-[#F4B5D1] text-black shadow-lg shadow-[#F4B5D1]/20 scale-105" 
          : "bg-[#1E1E1E] text-gray-400 hover:bg-[#262626] hover:border-gray-800"
      )}
    >
      <div className={cn(
        "w-10 h-10 rounded-[16px] flex items-center justify-center overflow-hidden",
        active ? "bg-white/30" : "bg-[#262626]"
      )}>
        {icon && (icon.includes('.') || icon.startsWith('Category_')) ? (
          <img 
            src={`${API_IMAGE_BASE}/uploads/Category/${icon}`} 
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Icon className={cn("w-5 h-5", active ? "text-black" : "text-[#F4B5D1]")} />
        )}
      </div>

      {name !== "All" && (
        <div 
          ref={menuRef}
          className={cn(
            "absolute top-4 right-4 z-10 transition-opacity",
            showMenu ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          )}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className={cn(
              "p-1.5 rounded-lg transition-colors",
              active ? "bg-black/10 hover:bg-black/20 text-black" : "bg-white/5 hover:bg-white/10 text-gray-400"
            )}
            title="More Options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-8 bg-[#262626] border border-white/10 rounded-xl shadow-xl overflow-hidden w-32 flex flex-col">
              {onEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    onEdit(e);
                  }}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-200 hover:bg-white/5 transition-colors text-left w-full"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    onDelete(e);
                  }}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors text-left w-full border-t border-white/5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      )}
      <div>
        <h3 className={cn("font-bold text-sm", active ? "text-black" : "text-gray-100")}>{name}</h3>
        <p className="text-[11px] font-medium opacity-80">{count} items</p>
      </div>
    </div>
  );
}
