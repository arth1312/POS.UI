"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { AddComboPanel } from "@/components/combos/AddComboPanel";
import { comboMasterService } from "@/services/combo-master-service";
import { comboDetailService } from "@/services/combo-detail-service";
import { ComboMasterResponse, ComboMasterRequest } from "@/types/api";
import { Plus, Search, Trash2, Edit2, ToggleLeft, ToggleRight, AlertCircle, ShoppingBag, Image as ImageIcon } from "lucide-react";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { cn } from "@/lib/utils";

export default function CombosPage() {
  const [combos, setCombos] = useState<ComboMasterResponse[]>([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [isAddPanelOpen, setIsAddPanelOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState<ComboMasterResponse | null>(null);

  const fetchCombos = async () => {
    try {
      setLoading(true);
      const data = await comboMasterService.getComboMaster(searchText, 1, 100);
      if (Array.isArray(data)) {
        setCombos(data);
      }
    } catch (error) {
      console.error("Failed to fetch combos", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCombos();
  }, [searchText]);

  const handleToggleActive = async (combo: ComboMasterResponse) => {
    try {
      const updatedModel: Partial<ComboMasterRequest> = {
        ComboName: combo.ComboName,
        FinalPrice: combo.FinalPrice,
        IsActive: !combo.IsActive
      };

      await comboMasterService.editComboMaster({
        PublicId: combo.PublicId,
        ComboMaster: updatedModel
      });
      fetchCombos();
    } catch (error) {
      console.error("Failed to toggle active status", error);
      alert("Failed to update status");
    }
  };

  const handleDeleteCombo = async (combo: ComboMasterResponse) => {
    if (confirm(`Are you sure you want to delete the "${combo.ComboName}" combo offer?`)) {
      try {
        await comboMasterService.deleteComboMaster(combo.PublicId);
        fetchCombos();
      } catch (error) {
        console.error("Failed to delete combo", error);
        alert("Failed to delete combo");
      }
    }
  };

  const handleSaveCombo = async (
    comboMaster: Partial<ComboMasterRequest>,
    details: { ItemId: number; ItemName: string; Price: number; Quantity: number; PublicId?: string }[],
    fileItems?: any[]
  ) => {
    try {
      setLoading(true);
      if (editingCombo) {
        // 1. Update ComboMaster
        await comboMasterService.editComboMaster({
          PublicId: editingCombo.PublicId,
          ComboMaster: comboMaster,
          FileItems: fileItems
        });

        // 2. Resolve differences in ComboDetails
        // Fetch current details for this combo
        const currentDetailsResponse = await comboDetailService.getComboDetail(editingCombo.ComboName, 1, 100);
        const currentDetails = Array.isArray(currentDetailsResponse)
          ? currentDetailsResponse.filter(d => d.ComboId === editingCombo.ComboId)
          : [];

        // Check deletes: items in currentDetails but not in details
        const detailsToDelete = currentDetails.filter(
          cd => !details.some(d => d.ItemId === cd.ItemId)
        );
        for (const item of detailsToDelete) {
          await comboDetailService.deleteComboDetail(item.PublicId);
        }

        // Check inserts & updates
        for (const item of details) {
          const matched = currentDetails.find(cd => cd.ItemId === item.ItemId);
          if (matched) {
            // Update quantity if changed
            if (matched.Quantity !== item.Quantity) {
              await comboDetailService.editComboDetail({
                PublicId: matched.PublicId,
                ComboDetail: {
                  ComboId: editingCombo.ComboId,
                  ItemId: item.ItemId,
                  Quantity: item.Quantity
                }
              });
            }
          } else {
            // Insert new detail
            await comboDetailService.addComboDetail({
              ComboDetail: {
                ComboId: editingCombo.ComboId,
                ItemId: item.ItemId,
                Quantity: item.Quantity
              }
            });
          }
        }

        alert("Combo offer updated successfully");
      } else {
        // 1. Insert new ComboMaster
        const newCombo = await comboMasterService.addComboMaster({
          ComboMaster: comboMaster,
          FileItems: fileItems
        });

        if (newCombo && newCombo.ComboId) {
          // 2. Insert new ComboDetails
          for (const item of details) {
            await comboDetailService.addComboDetail({
              ComboDetail: {
                ComboId: newCombo.ComboId,
                ItemId: item.ItemId,
                Quantity: item.Quantity
              }
            });
          }
        }
        alert("Combo offer created successfully");
      }

      setIsAddPanelOpen(false);
      fetchCombos();
    } catch (error) {
      console.error("Error saving combo offer", error);
      alert("Failed to save combo offer");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#121212]">
      <Header title="Combo Offer Management" />

      <div className="p-6 space-y-6">
        {/* Controls Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#1a1a1c] p-4 rounded-3xl border border-white/5 shadow-md">
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Search combos..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full bg-[#262626] border border-white/5 rounded-2xl pl-12 pr-5 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-[#F4B5D1]/50 transition-colors"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          </div>

          <Button
            onClick={() => {
              setEditingCombo(null);
              setIsAddPanelOpen(true);
            }}
            className="w-full md:w-auto bg-[#F4B5D1] text-black rounded-2xl font-bold px-6 py-3 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shrink-0"
          >
            <Plus className="w-5 h-5" />
            Add Combo Offer
          </Button>
        </div>

        {/* Content Section */}
        {loading && combos.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#F4B5D1]"></div>
          </div>
        ) : combos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <ShoppingBag className="w-16 h-16 text-gray-600" />
            <h3 className="text-lg font-bold text-gray-300">No Combo Offers Found</h3>
            <p className="text-gray-500 max-w-sm">Create high-value combos to attract more customers and increase your average order value.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {combos.map((combo) => (
              <div
                key={combo.PublicId}
                className={cn(
                  "relative bg-[#1a1a1c] border rounded-[32px] overflow-hidden flex flex-col justify-between group transition-all duration-300 hover:shadow-xl hover:shadow-black/40",
                  combo.IsActive ? "border-white/5" : "border-red-500/10 opacity-70"
                )}
              >
                {/* Image Section */}
                <div className="relative h-48 w-full bg-[#262626] flex items-center justify-center overflow-hidden">
                  {combo.ProductImage ? (
                    <img
                      src={`${API_IMAGE_BASE}/uploads/ComboMaster/${combo.ProductImage}`}
                      alt={combo.ComboName}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 text-gray-600">
                      <ImageIcon className="w-12 h-12" />
                      <span className="text-xs">No Image</span>
                    </div>
                  )}

                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {combo.DiscountAmount && combo.DiscountAmount > 0 ? (
                      <span className="bg-[#F4B5D1] text-black font-bold text-xs px-3 py-1 rounded-full shadow-md">
                        Save ${combo.DiscountAmount.toFixed(2)}
                      </span>
                    ) : null}
                    {!combo.IsActive && (
                      <span className="bg-red-500/80 text-white font-bold text-xs px-3 py-1 rounded-full shadow-md">
                        Inactive
                      </span>
                    )}
                  </div>
                </div>

                {/* Info Section */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-gray-100 group-hover:text-[#F4B5D1] transition-colors line-clamp-1">
                      {combo.ComboName}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-2 h-8">
                      {combo.Description || "No description provided."}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-[#F4B5D1]">${combo.FinalPrice.toFixed(2)}</span>
                    {combo.OriginalPrice && combo.OriginalPrice > combo.FinalPrice ? (
                      <span className="text-sm text-gray-500 line-through">${combo.OriginalPrice.toFixed(2)}</span>
                    ) : null}
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="px-6 pb-6 pt-2 border-t border-white/5 flex items-center justify-between gap-4">
                  <button
                    onClick={() => handleToggleActive(combo)}
                    className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition-colors"
                  >
                    {combo.IsActive ? (
                      <>
                        <ToggleRight className="w-6 h-6 text-[#F4B5D1]" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-6 h-6 text-gray-600" />
                        <span>Inactive</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingCombo(combo);
                        setIsAddPanelOpen(true);
                      }}
                      className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                      title="Edit Combo"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCombo(combo)}
                      className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:text-white hover:bg-red-500/80 transition-all"
                      title="Delete Combo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AddComboPanel
        isOpen={isAddPanelOpen}
        onClose={() => {
          setIsAddPanelOpen(false);
          setEditingCombo(null);
        }}
        onSave={handleSaveCombo}
        initialData={editingCombo}
      />
    </div>
  );
}
