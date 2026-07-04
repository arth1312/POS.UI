"use client";

import { useEffect, useState } from "react";
import { X, ChevronRight, Plus, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { productRecipeService } from "@/services/product-recipe-service";
import { unitsService } from "@/services/units-service";
import { 
  ProductDropdownResponse, 
  ProductRecipeItem, 
  UnitsResponse 
} from "@/types/api";

interface AddRecipePanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  defaultFinishProductPublicId?: string;
}

export function AddRecipePanel({ isOpen, onClose, onSave, defaultFinishProductPublicId }: AddRecipePanelProps) {
  const [finishProducts, setFinishProducts] = useState<ProductDropdownResponse[]>([]);
  const [rawMaterialsList, setRawMaterialsList] = useState<ProductDropdownResponse[]>([]);
  const [units, setUnits] = useState<UnitsResponse[]>([]);

  const [selectedFinishProduct, setSelectedFinishProduct] = useState<string>("");
  const [rawMaterials, setRawMaterials] = useState<ProductRecipeItem[]>([
    { RawMaterialID: 0, Quantity: 0, UnitID: 0 }
  ]);
  const [hasExistingRecipe, setHasExistingRecipe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [innerLoading, setInnerLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchData();
      if (defaultFinishProductPublicId) {
        setSelectedFinishProduct(defaultFinishProductPublicId);
      } else {
        setSelectedFinishProduct("");
        setRawMaterials([{ RawMaterialID: 0, Quantity: 0, UnitID: 0 }]);
        setHasExistingRecipe(false);
      }
    }
  }, [isOpen, defaultFinishProductPublicId]);

  useEffect(() => {
    if (selectedFinishProduct) {
      loadExistingRecipe(selectedFinishProduct);
    } else {
      setRawMaterials([{ RawMaterialID: 0, Quantity: 0, UnitID: 0 }]);
      setHasExistingRecipe(false);
    }
  }, [selectedFinishProduct]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [finishResponse, rawResponse, unitsResponse] = await Promise.all([
        productRecipeService.getProductDropdown("FinishProduct"),
        productRecipeService.getProductDropdown("RawMaterial"),
        unitsService.getUnits("", 1, 100)
      ]);
      if (Array.isArray(finishResponse)) setFinishProducts(finishResponse);
      if (Array.isArray(rawResponse)) setRawMaterialsList(rawResponse);
      if (Array.isArray(unitsResponse)) setUnits(unitsResponse);
    } catch (error) {
      console.error("Failed to fetch recipe dropdown data", error);
    } finally {
      setLoading(false);
    }
  };

  const loadExistingRecipe = async (finishProductPublicId: string) => {
    try {
      setInnerLoading(true);
      const recipeItems = await productRecipeService.getRecipe(finishProductPublicId);
      if (Array.isArray(recipeItems) && recipeItems.length > 0) {
        const mapped = recipeItems.map(item => ({
          RawMaterialID: item.RawMaterialID || 0,
          Quantity: item.Quantity,
          UnitID: item.UnitID || 0
        }));
        setRawMaterials(mapped);
        setHasExistingRecipe(true);
      } else {
        setRawMaterials([{ RawMaterialID: 0, Quantity: 0, UnitID: 0 }]);
        setHasExistingRecipe(false);
      }
    } catch (error) {
      console.error("Failed to load existing recipe", error);
      setRawMaterials([{ RawMaterialID: 0, Quantity: 0, UnitID: 0 }]);
      setHasExistingRecipe(false);
    } finally {
      setInnerLoading(false);
    }
  };

  const handleAddRow = () => {
    setRawMaterials([...rawMaterials, { RawMaterialID: 0, Quantity: 0, UnitID: 0 }]);
  };

  const handleRemoveRow = (index: number) => {
    const newMaterials = rawMaterials.filter((_, i) => i !== index);
    if (newMaterials.length === 0) {
        newMaterials.push({ RawMaterialID: 0, Quantity: 0, UnitID: 0 });
    }
    setRawMaterials(newMaterials);
  };

  const handleChangeRow = (index: number, field: keyof ProductRecipeItem, value: number) => {
    const newMaterials = [...rawMaterials];
    newMaterials[index] = { ...newMaterials[index], [field]: value };
    setRawMaterials(newMaterials);
  };

  const handleSave = async () => {
    if (!selectedFinishProduct) {
      alert("Please select a Finish Product");
      return;
    }

    // Filter out incomplete rows
    const validMaterials = rawMaterials.filter(
      m => m.RawMaterialID > 0 && m.Quantity > 0 && m.UnitID > 0
    );

    if (validMaterials.length === 0) {
      alert("Please add at least one valid raw material with quantity and unit.");
      return;
    }

    try {
      setInnerLoading(true);
      await productRecipeService.saveRecipe({
        FinishProductPublicId: selectedFinishProduct,
        RawMaterials: validMaterials
      });
      alert("Recipe saved successfully!");
      onSave();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to save recipe");
    } finally {
      setInnerLoading(false);
    }
  };

  const handleDeleteRecipe = async () => {
    if (!selectedFinishProduct) return;
    if (!confirm("Are you sure you want to delete this recipe completely?")) return;

    try {
      setInnerLoading(true);
      await productRecipeService.deleteRecipe(selectedFinishProduct);
      alert("Recipe deleted successfully!");
      setRawMaterials([{ RawMaterialID: 0, Quantity: 0, UnitID: 0 }]);
      setHasExistingRecipe(false);
      onSave();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to delete recipe");
    } finally {
      setInnerLoading(false);
    }
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Panel */}
      <div 
        className={cn(
          "fixed right-0 top-0 h-screen w-full max-w-[600px] bg-[#1a1a1c] z-[70] shadow-2xl transition-transform duration-500 ease-out p-8 flex flex-col gap-6 rounded-l-[40px]",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-100">Configure Product Recipe (BOM)</h2>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex justify-center items-center">
             <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-pink-500" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-8 pr-2 scrollbar-hide">
            
            {/* Step 1: Finish Product */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[#F4B5D1] uppercase tracking-wider">Step 1: Finish Product</h3>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Select Ready Product (e.g. Pizza)</label>
                <div className="relative">
                  <select 
                    value={selectedFinishProduct}
                    onChange={(e) => setSelectedFinishProduct(e.target.value)}
                    className="w-full bg-[#262626] border border-white/5 rounded-2xl px-5 py-3.5 text-gray-100 focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="">-- Select Finish Product --</option>
                    {finishProducts.map(p => (
                      <option key={p.Id} value={p.PublicId || p.Id.toString()}>
                        {p.Name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Step 2: Raw Materials */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-[#F4B5D1] uppercase tracking-wider">Step 2: Raw Materials</h3>
                {hasExistingRecipe && (
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                    Existing Recipe Loaded
                  </span>
                )}
              </div>
              
              {innerLoading ? (
                <div className="h-32 flex justify-center items-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#F4B5D1]" />
                </div>
              ) : (
                <div className="space-y-3">
                  {rawMaterials.map((material, index) => (
                    <div key={index} className="flex items-center gap-3 bg-[#262626]/50 p-3 rounded-2xl border border-white/5">
                      
                      <div className="flex-1 space-y-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase">Ingredient</label>
                        <select 
                          value={material.RawMaterialID}
                          onChange={(e) => handleChangeRow(index, 'RawMaterialID', parseInt(e.target.value))}
                          className="w-full bg-[#1a1a1c] border border-white/5 rounded-xl px-3 py-2 text-sm text-gray-100 focus:outline-none"
                        >
                          <option value={0}>Select...</option>
                          {rawMaterialsList.map(r => (
                             <option key={r.Id} value={r.Id}>{r.Name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="w-24 space-y-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase">Qty</label>
                        <input 
                          type="number"
                          value={material.Quantity || ''}
                          onChange={(e) => handleChangeRow(index, 'Quantity', parseFloat(e.target.value) || 0)}
                          className="w-full bg-[#1a1a1c] border border-white/5 rounded-xl px-3 py-2 text-sm text-gray-100 focus:outline-none"
                          placeholder="0"
                        />
                      </div>

                      <div className="w-32 space-y-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase">Unit</label>
                        <select 
                          value={material.UnitID}
                          onChange={(e) => handleChangeRow(index, 'UnitID', parseInt(e.target.value))}
                          className="w-full bg-[#1a1a1c] border border-white/5 rounded-xl px-3 py-2 text-sm text-gray-100 focus:outline-none"
                        >
                          <option value={0}>Select...</option>
                          {units.map(u => (
                             <option key={u.UnitID} value={u.UnitID}>{u.UnitName}</option>
                          ))}
                        </select>
                      </div>

                      <div className="pt-5">
                        <button 
                          onClick={() => handleRemoveRow(index)}
                          className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}

              <Button
                onClick={handleAddRow}
                disabled={innerLoading}
                className="w-full bg-white/5 text-gray-300 rounded-xl font-bold py-3 hover:bg-white/10 border border-dashed border-white/20 flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Another Raw Material
              </Button>
            </div>

          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-white/5">
          <div>
            {hasExistingRecipe && !loading && !innerLoading && (
              <button 
                onClick={handleDeleteRecipe}
                className="flex items-center gap-1.5 text-red-400 hover:text-red-500 font-bold text-sm bg-red-500/10 hover:bg-red-500/20 px-4 py-2.5 rounded-xl transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Recipe
              </button>
            )}
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={onClose}
              className="text-gray-400 font-bold hover:text-white transition-colors text-sm"
            >
              Cancel
            </button>
            <Button 
              onClick={handleSave}
              disabled={loading || innerLoading}
              className="bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-2xl font-bold px-8 py-3.5 hover:opacity-90 shadow-lg shadow-pink-500/20"
            >
              Save Recipe
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
