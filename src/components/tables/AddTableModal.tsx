"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { reservationService } from "@/services/reservation-service";
import { TableMasterResponse, FloorMasterResponse } from "@/types/api";

interface AddTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  tableToEdit?: TableMasterResponse | null;
}

export function AddTableModal({ isOpen, onClose, onSuccess, tableToEdit }: AddTableModalProps) {
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState("");
  const [floorId, setFloorId] = useState("");
  const [status, setStatus] = useState("Available");
  const [floors, setFloors] = useState<FloorMasterResponse[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadFloors();
      if (tableToEdit) {
        setTableNumber(tableToEdit.TableNumber || "");
        setCapacity(tableToEdit.Capacity?.toString() || "");
        setFloorId(tableToEdit.FloorId?.toString() || "");
        setStatus(tableToEdit.Status || "Available");
      } else {
        setTableNumber("");
        setCapacity("");
        setFloorId("");
        setStatus("Available");
      }
    }
  }, [isOpen, tableToEdit]);

  const loadFloors = async () => {
    try {
      const data = await reservationService.getFloors();
      setFloors(data);
      if (data.length > 0 && !tableToEdit) {
        setFloorId(data[0].FloorId?.toString() || "");
      }
    } catch (error) {
      console.error("Error loading floors:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableNumber || !capacity || !floorId) return;

    setIsSubmitting(true);
    try {
      const tableData = {
        TableNumber: tableNumber,
        Capacity: parseInt(capacity),
        FloorId: parseInt(floorId),
        Status: status,
      };

      if (tableToEdit) {
        await reservationService.updateTable(tableToEdit.PublicId, tableData);
      } else {
        await reservationService.addTable(tableData);
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving table:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-[#1a1a1c] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <h2 className="text-xl font-bold">{tableToEdit ? "Edit Table" : "Add New Table"}</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Table Number</label>
            <input
              type="text"
              required
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary text-white"
              placeholder="e.g., A1, T5"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Capacity (Persons)</label>
            <input
              type="number"
              required
              min="1"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary text-white"
              placeholder="e.g., 4"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Floor</label>
            <select
              required
              value={floorId}
              onChange={(e) => setFloorId(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary text-white"
            >
              {floors.map((floor) => (
                <option key={floor.FloorId} value={floor.FloorId} className="bg-[#1a1a1c]">
                  {floor.FloorName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Initial Status</label>
            <select
              required
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary text-white"
            >
              <option value="Available" className="bg-[#1a1a1c]">Available</option>
              <option value="Occupied" className="bg-[#1a1a1c]">Occupied</option>
              <option value="Reserved" className="bg-[#1a1a1c]">Reserved</option>
            </select>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-white/10 hover:bg-white/5 font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-primary text-black py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save Table"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
