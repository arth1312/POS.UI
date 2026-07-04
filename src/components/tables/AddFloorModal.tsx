"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { reservationService } from "@/services/reservation-service";
import { FloorMasterResponse } from "@/types/api";

interface AddFloorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  floorToEdit?: FloorMasterResponse | null;
}

export function AddFloorModal({ isOpen, onClose, onSuccess, floorToEdit }: AddFloorModalProps) {
  const [floorName, setFloorName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (floorToEdit) {
        setFloorName(floorToEdit.FloorName || "");
      } else {
        setFloorName("");
      }
    }
  }, [isOpen, floorToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!floorName) return;

    setIsSubmitting(true);
    try {
      const floorData = {
        FloorName: floorName,
      };

      if (floorToEdit) {
        await reservationService.updateFloor(floorToEdit.PublicId, floorData);
      } else {
        await reservationService.addFloor(floorData);
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving floor:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-[#1a1a1c] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <h2 className="text-xl font-bold">{floorToEdit ? "Edit Floor" : "Add New Floor"}</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Floor Name</label>
            <input
              type="text"
              required
              value={floorName}
              onChange={(e) => setFloorName(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary text-white"
              placeholder="e.g., Main Hall, Terrace, First Floor"
            />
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
              {isSubmitting ? "Saving..." : "Save Floor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
