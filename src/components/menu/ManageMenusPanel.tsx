"use client";

import { useState, useEffect } from "react";
import { X, Plus, Edit2, Trash2, Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { menusService } from "@/services/menus-service";
import { MenusResponse } from "@/types/api";
import { cn } from "@/lib/utils";

interface ManageMenusPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void; // Triggered when a menu is added/edited/deleted
}

export function ManageMenusPanel({ isOpen, onClose, onUpdate }: ManageMenusPanelProps) {
  const [menus, setMenus] = useState<MenusResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [newMenuName, setNewMenuName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const fetchMenus = async () => {
    setLoading(true);
    try {
      const data = await menusService.getMenus();
      if (Array.isArray(data)) setMenus(data);
    } catch (error) {
      console.error("Failed to fetch menus", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMenus();
      setNewMenuName("");
      setEditingId(null);
    }
  }, [isOpen]);

  const handleAddMenu = async () => {
    if (!newMenuName.trim()) return;

    try {
      await menusService.addMenus({
        Menus: {
          MenuName: newMenuName.trim(),
          Description: "Default menu", // ✅ REQUIRED (fix)
          CreatedBy: "Admin",
          UpdatedBy: "Admin" // ✅ REQUIRED (fix)
        }
      });

      setNewMenuName("");
      onUpdate();
      fetchMenus();
    } catch (error) {
      console.error("Failed to add menu", error);
      alert("Failed to add menu");
    }
  };

  const handleSaveEdit = async (menu: MenusResponse) => {
    if (!editingName.trim()) return;
    try {
      await menusService.editMenus({
        PublicId: menu.PublicId,
        Menus: {
          MenuName: editingName.trim(),
          UpdatedBy: "Admin"
        }
      });
      setEditingId(null);
      onUpdate();
      fetchMenus();
    } catch (error) {
      console.error("Failed to update menu", error);
      alert("Failed to update menu");
    }
  };

  const handleDelete = async (menu: MenusResponse) => {
    if (confirm(`Are you sure you want to delete '${menu.MenuName}'?`)) {
      try {
        await menusService.deleteMenus(menu.PublicId);
        onUpdate();
        fetchMenus();
      } catch (error) {
        console.error("Failed to delete menu", error);
        alert("Failed to delete menu");
      }
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
        onClick={onClose}
      />

      {/* Side Panel */}
      <div className="fixed right-0 top-0 h-screen w-[480px] bg-[#1E1E1E] z-[60] shadow-2xl border-l border-white/5 flex flex-col rounded-l-[48px] animate-in slide-in-from-right duration-300">

        {/* Header */}
        <div className="px-10 pt-10 pb-6 flex items-center justify-between border-b border-white/5">
          <h2 className="text-[28px] font-bold text-white tracking-tight">
            Manage Menus
          </h2>
          <button
            onClick={onClose}
            className="h-10 w-10 bg-[#2D2D2D] rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-all shadow-lg"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-10 space-y-6 custom-scrollbar py-6">

          {/* Add New Menu Row */}
          <div className="bg-[#2D2D2D] rounded-[20px] p-2 pr-2 pl-2 flex items-center gap-2 focus-within:ring-1 focus-within:ring-[#F4B5D1]/50 border border-white/5">
            <input
              type="text"
              placeholder="Enter new menu name..."
              className="flex-1 bg-transparent border-none px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none"
              value={newMenuName}
              onChange={(e) => setNewMenuName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddMenu()}
            />
            <Button
              onClick={handleAddMenu}
              disabled={!newMenuName.trim()}
              className="bg-[#F4B5D1] text-black rounded-[16px] font-bold px-6 py-3 flex items-center gap-2 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-5 h-5" />
              Add
            </Button>
          </div>

          <div className="h-px bg-white/5 w-full my-4" />

          {/* Menus List */}
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F4B5D1]"></div>
            </div>
          ) : menus.length === 0 ? (
            <div className="text-center text-gray-500 py-10">No menus found.</div>
          ) : (
            <div className="space-y-3">
              {menus.map((menu) => (
                <div
                  key={menu.PublicId}
                  className="bg-[#252525] border border-white/5 rounded-[16px] p-4 flex items-center justify-between group hover:border-white/10 transition-all"
                >
                  {editingId === menu.PublicId ? (
                    <div className="flex flex-1 items-center gap-3">
                      <input
                        type="text"
                        autoFocus
                        className="flex-1 bg-[#1A1A1A] border-none rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#F4B5D1]"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit(menu);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                      />
                      <button
                        onClick={() => handleSaveEdit(menu)}
                        className="p-2 text-green-400 hover:bg-green-400/10 rounded-lg transition-colors"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-2 text-gray-400 hover:bg-white/5 rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-white font-medium">{menu.MenuName}</span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setEditingId(menu.PublicId);
                            setEditingName(menu.MenuName);
                          }}
                          className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(menu)}
                          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
