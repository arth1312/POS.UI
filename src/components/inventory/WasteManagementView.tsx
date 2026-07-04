"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { wasteManagementService, WasteManagementResponse } from "@/services/waste-management-service";
import { WasteModal } from "./WasteModal";

export function WasteManagementView() {
  const [wasteItems, setWasteItems] = useState<WasteManagementResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchWaste = async () => {
    setLoading(true);
    try {
      const response = await wasteManagementService.getWasteReport();
      if (response.Success) {
        setWasteItems(response.Data || []);
      }
    } catch (error) {
      console.error("Error fetching waste report:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWaste();
  }, []);

  const handleSave = async (data: any) => {
    try {
      await wasteManagementService.manageWaste(data);
      setIsModalOpen(false);
      fetchWaste();
    } catch (error) {
      console.error("Error saving waste:", error);
    }
  };

  const fmtDate = (iso: string | null | undefined) => {
    if (!iso) return "—";
    try {
      const d = new Date(iso);
      return `${d.getDate().toString().padStart(2,"0")}.${(d.getMonth()+1).toString().padStart(2,"0")}.${d.getFullYear()}`;
    } catch { return iso; }
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <span className="text-[28px] font-bold text-white">{wasteItems.length}</span>
          <span className="text-gray-500 font-medium">waste records</span>
        </div>
        
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#F4B5D1] text-black px-8 py-4 rounded-[20px] font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-[#F4B5D1]/10 h-[56px] text-lg"
        >
          <Plus className="h-6 w-6" />
          Add Waste
        </Button>
      </div>

      <div className="bg-[#1a1a1c] border border-white/5 rounded-[32px] p-6 shadow-xl w-full">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full min-w-[800px] text-left">
            <thead>
              <tr className="border-b border-white/10 text-gray-500 text-sm">
                <th className="py-4 px-4 font-medium">Date</th>
                <th className="py-4 px-4 font-medium">Item Name</th>
                <th className="py-4 px-4 font-medium">Type</th>
                <th className="py-4 px-4 font-medium text-center">Quantity</th>
                <th className="py-4 px-4 font-medium">Reason</th>
                <th className="py-4 px-4 font-medium">Logged By</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">Loading...</td>
                </tr>
              ) : wasteItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">No waste records found</td>
                </tr>
              ) : (
                wasteItems.map((w, idx) => (
                  <tr key={w.PublicId || idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-4 px-4 text-gray-300">{fmtDate(w.WasteDate)}</td>
                    <td className="py-4 px-4 font-medium text-white">{w.ProductName || w.ItemName || "—"}</td>
                    <td className="py-4 px-4 text-gray-400">
                      <span className="px-3 py-1 bg-white/5 rounded-full text-xs">
                        {w.ProductName ? "Inventory" : "Menu Item"}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center font-bold text-red-400">{w.WasteQuantity}</td>
                    <td className="py-4 px-4 text-gray-300">{w.WasteReason}</td>
                    <td className="py-4 px-4 text-gray-400">{w.CreatedBy}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <WasteModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
}
