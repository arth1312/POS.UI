"use client";

import { useEffect, useState } from "react";
import { X, ChefHat } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { productRecipeService } from "@/services/product-recipe-service";
import { ProductRecipeResponse } from "@/types/api";

interface RecipeViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  finishProductPublicId: string;
  productName: string;
  onAddRecipeClick?: () => void;
}

export function RecipeViewerModal({
  isOpen,
  onClose,
  finishProductPublicId,
  productName,
  onAddRecipeClick,
}: RecipeViewerModalProps) {
  const [recipeItems, setRecipeItems] = useState<ProductRecipeResponse[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && finishProductPublicId) {
      loadRecipe();
    }
  }, [isOpen, finishProductPublicId]);

  const loadRecipe = async () => {
    try {
      setLoading(true);
      const data = await productRecipeService.getRecipe(finishProductPublicId);
      if (Array.isArray(data)) {
        setRecipeItems(data);
      } else {
        setRecipeItems([]);
      }
    } catch (error) {
      console.error("Error loading recipe:", error);
      setRecipeItems([]);
    } finally {
      setLoading(false);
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

      {/* Modal */}
      <div
        className={cn(
          "fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-[#1a1a1c] z-[70] shadow-2xl transition-all duration-300 p-6 rounded-[28px] border border-white/5 flex flex-col gap-6",
          isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-100">{productName}</h2>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Recipe / Bill of Materials</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="h-48 flex justify-center items-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#F4B5D1]" />
          </div>
        ) : recipeItems.length > 0 ? (
          <div className="overflow-hidden rounded-xl border border-white/5 bg-[#262626]/30">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                  <th className="p-3">Raw Material</th>
                  <th className="p-3 text-right">Quantity</th>
                  <th className="p-3">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {recipeItems.map((item) => (
                  <tr key={item.RecipeID} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 font-semibold text-gray-200">{item.RawMaterialName}</td>
                    <td className="p-3 text-right font-mono text-gray-100 font-bold">{item.Quantity}</td>
                    <td className="p-3 text-gray-400 font-medium">{item.UnitName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-48 flex flex-col justify-center items-center gap-4 border border-dashed border-white/10 rounded-2xl p-6 bg-[#262626]/10">
            <p className="text-gray-500 text-sm font-medium">No recipe configured for this product.</p>
            {onAddRecipeClick && (
              <Button
                onClick={() => {
                  onClose();
                  onAddRecipeClick();
                }}
                className="bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 rounded-xl font-bold py-2.5 px-5"
              >
                Add Recipe Now
              </Button>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/5">
          <Button
            onClick={onClose}
            className="bg-white/5 text-gray-300 rounded-xl font-bold px-6 py-2.5 hover:bg-white/10"
          >
            Close
          </Button>
        </div>
      </div>
    </>
  );
}
