"use client";

import { useState, useEffect } from "react";
import { X, Plus, Edit2, Trash2, Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { unitsService } from "@/services/units-service";
import { UnitsResponse } from "@/types/api";
import { cn } from "@/lib/utils";

interface ManageUnitsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void; // Triggered when a unit is added/edited/deleted
}

export function ManageUnitsPanel({ isOpen, onClose, onUpdate }: ManageUnitsPanelProps) {
  const [units, setUnits] = useState<UnitsResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [newUnitName, setNewUnitName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const fetchUnits = async () => {
    setLoading(true);
    try {
      const data = await unitsService.getUnits();
      if (Array.isArray(data)) setUnits(data);
    } catch (error) {
      console.error("Failed to fetch units", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchUnits();
      setNewUnitName("");
      setEditingId(null);
    }
  }, [isOpen]);

  const handleAddUnit = async () => {
    if (!newUnitName.trim()) return;
    try {
      await unitsService.addUnits({
        Units: {
          UnitName: newUnitName.trim(),
          CreatedBy: "Admin",
          UpdatedBy: "Admin"
        }
      });
      setNewUnitName("");
      onUpdate();
      fetchUnits();
    } catch (error) {
      console.error("Failed to add unit", error);
      alert("Failed to add unit");
    }
  };

  const handleSaveEdit = async (unit: UnitsResponse) => {
    if (!editingName.trim()) return;
    try {
      await unitsService.editUnits({
        PublicId: unit.PublicId,
        Units: {
          UnitName: editingName.trim(),
          UpdatedBy: "Admin"
        }
      });
      setEditingId(null);
      onUpdate();
      fetchUnits();
    } catch (error) {
      console.error("Failed to update unit", error);
      alert("Failed to update unit");
    }
  };

  const handleDelete = async (unit: UnitsResponse) => {
    if (confirm(`Are you sure you want to delete '${unit.UnitName}'?`)) {
      try {
        await unitsService.deleteUnits(unit.PublicId);
        onUpdate();
        fetchUnits();
      } catch (error) {
        console.error("Failed to delete unit", error);
        alert("Failed to delete unit");
      }
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop with higher z-index to overlay InventoryModal */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] transition-opacity"
        onClick={onClose}
      />

      {/* Side Panel */}
      <div className="fixed right-0 top-0 h-screen w-[400px] bg-[#1E1E1E] z-[80] shadow-2xl border-l border-white/5 flex flex-col rounded-l-[48px] animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="px-10 pt-10 pb-6 flex items-center justify-between border-b border-white/5">
          <h2 className="text-[28px] font-bold text-white tracking-tight">
            Manage Units
          </h2>
          <button 
            onClick={onClose}
            className="h-10 w-10 bg-[#2D2D2D] rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-all shadow-lg"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-10 space-y-6 custom-scrollbar py-6">
          
          {/* Add New Unit Row */}
          <div className="bg-[#2D2D2D] rounded-[20px] p-1.5 pl-4 flex items-center gap-2 focus-within:ring-1 focus-within:ring-[#F4B5D1]/50 border border-white/5">
            <input 
              type="text" 
              placeholder="e.g. Kg, Liter, Piece..."
              className="flex-1 bg-transparent border-none py-2 text-white placeholder:text-gray-500 focus:outline-none min-w-0"
              value={newUnitName}
              onChange={(e) => setNewUnitName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddUnit()}
            />
            <Button 
              onClick={handleAddUnit}
              disabled={!newUnitName.trim()}
              className="bg-[#F4B5D1] text-black rounded-[14px] font-bold px-5 py-2.5 flex items-center gap-2 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>

          <div className="h-px bg-white/5 w-full my-4" />

          {/* Units List */}
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F4B5D1]"></div>
            </div>
          ) : units.length === 0 ? (
            <div className="text-center text-gray-500 py-10">No units found.</div>
          ) : (
            <div className="space-y-3">
              {units.map((unit, index) => (
                <div 
                  key={`${unit.UnitID || unit.PublicId || index}`} 
                  className="bg-[#252525] border border-white/5 rounded-[16px] p-4 flex items-center justify-between group hover:border-white/10 transition-all"
                >
                  {editingId === unit.PublicId ? (
                    <div className="flex flex-1 items-center gap-3">
                      <input 
                        type="text"
                        autoFocus
                        className="flex-1 bg-[#1A1A1A] border-none rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#F4B5D1]"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit(unit);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                      />
                      <button 
                        onClick={() => handleSaveEdit(unit)}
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
                      <span className="text-white font-medium">{unit.UnitName}</span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingId(unit.PublicId);
                            setEditingName(unit.UnitName);
                          }}
                          className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(unit)}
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
