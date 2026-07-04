"use client";

import { useEffect, useState } from "react";
import { stockService } from "@/services/stock-service";
import { AlertCircle, CheckCircle2, RefreshCw, XCircle, Search, HelpCircle, Layers } from "lucide-react";

interface StockDiagnostics {
  NameMatches: Array<{
    ItemId: number;
    MenuItem_Name: string;
    ProductId: number | null;
    ProductMaster_Name: string | null;
    ProductMaster_Stock: number | null;
    Match_Status: string;
  }>;
  ProductStocks: Array<{
    ProductId: number;
    ProductName: string;
    Current_Stock: number;
    Stock_Status: string;
  }>;
  MenuItemStocks: Array<{
    ItemId: number;
    ItemName: string;
    MenuItem_Stock: number;
    AvailabilityStatus: string;
  }>;
  RecipeChecks: Array<{
    ProductId: number;
    ProductName: string;
    Product_Stock: number;
    Recipe_Items_Count: number;
    Recipe_Status: string;
  }>;
  RecipeDetails: Array<{
    Finish_Product: string;
    RawMaterialName: string;
    Required_Per_Unit: number;
    Available_Stock: number;
    Raw_Material_Status: string;
  }>;
  InventorySyncs: Array<{
    ProductName: string;
    ProductMaster_Stock: number;
    Inventory_Quantity: number | null;
    Sync_Status: string;
  }>;
}

export function StockDiagnosticsView() {
  const [data, setData] = useState<StockDiagnostics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<"mismatches" | "recipes" | "sync" | "all-stocks">("mismatches");
  const [searchQuery, setSearchQuery] = useState("");

  const loadDiagnostics = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await stockService.getStockCheck();
      if (response.Success) {
        setData(response.Data);
      } else {
        setError(response.Message || "Failed to load stock diagnostics");
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred while fetching diagnostics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDiagnostics();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
        <RefreshCw className="h-8 w-8 animate-spin text-[#F4B5D1]" />
        <span className="text-sm font-medium">Running stock audit and diagnostics...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <XCircle className="h-12 w-12 text-red-500 mb-3" />
        <h3 className="text-lg font-bold text-white mb-1">Failed to Run Diagnostics</h3>
        <p className="text-gray-400 text-sm max-w-md mb-6">{error}</p>
        <button
          onClick={loadDiagnostics}
          className="bg-white/10 hover:bg-white/15 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!data) return null;

  // Filter lists based on search
  const filteredMatches = data.NameMatches.filter(
    (m) =>
      m.MenuItem_Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.ProductMaster_Name?.toLowerCase() || "").includes(searchQuery.toLowerCase())
  );

  const filteredRecipes = data.RecipeDetails.filter(
    (r) =>
      r.Finish_Product.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.RawMaterialName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSyncs = data.InventorySyncs.filter((s) =>
    s.ProductName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unmatchedCount = data.NameMatches.filter((m) => !m.ProductId).length;
  const outOfSyncCount = data.InventorySyncs.filter((s) => s.Sync_Status.includes("OUT OF SYNC")).length;
  const insufficientCount = data.RecipeDetails.filter((r) => r.Raw_Material_Status.includes("INSUFFICIENT")).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#18181B] border border-white/5 rounded-2xl p-5 flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Name Mismatches</span>
            <span className="text-2xl font-bold text-white">{unmatchedCount}</span>
            <span className="text-gray-500 text-xs">Menu items not linked to Product Master</span>
          </div>
          <div className={`p-3 rounded-2xl ${unmatchedCount > 0 ? "bg-red-500/10 text-red-400" : "bg-green-500/10 text-green-400"}`}>
            {unmatchedCount > 0 ? <AlertCircle className="h-6 w-6" /> : <CheckCircle2 className="h-6 w-6" />}
          </div>
        </div>

        <div className="bg-[#18181B] border border-white/5 rounded-2xl p-5 flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Insufficient Materials</span>
            <span className="text-2xl font-bold text-white">{insufficientCount}</span>
            <span className="text-gray-500 text-xs">Recipe materials with low stock</span>
          </div>
          <div className={`p-3 rounded-2xl ${insufficientCount > 0 ? "bg-amber-500/10 text-amber-400" : "bg-green-500/10 text-green-400"}`}>
            <Layers className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-[#18181B] border border-white/5 rounded-2xl p-5 flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Out of Sync Stocks</span>
            <span className="text-2xl font-bold text-white">{outOfSyncCount}</span>
            <span className="text-gray-500 text-xs">Product Master vs Inventory table mismatches</span>
          </div>
          <div className={`p-3 rounded-2xl ${outOfSyncCount > 0 ? "bg-red-500/10 text-red-400" : "bg-green-500/10 text-green-400"}`}>
            <AlertCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Controls & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div className="flex gap-2 p-1 bg-white/5 rounded-xl self-start">
          <button
            onClick={() => setActiveSubTab("mismatches")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === "mismatches" ? "bg-[#F4B5D1] text-black" : "text-gray-400 hover:text-white"
            }`}
          >
            Name Mismatches ({unmatchedCount})
          </button>
          <button
            onClick={() => setActiveSubTab("recipes")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === "recipes" ? "bg-[#F4B5D1] text-black" : "text-gray-400 hover:text-white"
            }`}
          >
            Recipes & Stock
          </button>
          <button
            onClick={() => setActiveSubTab("sync")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === "sync" ? "bg-[#F4B5D1] text-black" : "text-gray-400 hover:text-white"
            }`}
          >
            Inventory Sync ({outOfSyncCount})
          </button>
          <button
            onClick={() => setActiveSubTab("all-stocks")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === "all-stocks" ? "bg-[#F4B5D1] text-black" : "text-gray-400 hover:text-white"
            }`}
          >
            All Stocks
          </button>
        </div>

        <div className="relative w-full sm:w-[300px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#F4B5D1]/50 transition-all"
          />
        </div>
      </div>

      {/* Main Table view */}
      <div className="bg-[#121214] border border-white/5 rounded-2xl overflow-hidden">
        {activeSubTab === "mismatches" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-400 text-xs font-semibold uppercase bg-white/2">
                  <th className="py-4 px-6">Menu Item Name (POS Page)</th>
                  <th className="py-4 px-6">Product Master Name (Inventory)</th>
                  <th className="py-4 px-6">Stock Status</th>
                  <th className="py-4 px-6">Diagnostics</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredMatches.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500 text-sm">
                      No matching menu items found.
                    </td>
                  </tr>
                ) : (
                  filteredMatches.map((item) => (
                    <tr key={item.ItemId} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-6 font-semibold text-white">{item.MenuItem_Name}</td>
                      <td className="py-4 px-6 text-gray-400">
                        {item.ProductMaster_Name || <span className="text-red-500 italic">Not Found</span>}
                      </td>
                      <td className="py-4 px-6 text-gray-300">
                        {item.ProductMaster_Stock !== null ? `${item.ProductMaster_Stock} in stock` : "-"}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                            item.ProductId
                              ? "bg-green-500/10 text-green-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {item.ProductId ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              OK (Auto-Deducts)
                            </>
                          ) : (
                            <>
                              <AlertCircle className="h-3.5 w-3.5" />
                              Mismatch (No Deduction)
                            </>
                          )}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <div className="p-4 bg-white/2 border-t border-white/5 flex gap-2.5 items-start text-xs text-gray-400">
              <HelpCircle className="h-4 w-4 text-[#F4B5D1] shrink-0 mt-0.5" />
              <div>
                <strong>How to fix Name Mismatches:</strong> Jab customer checkout pe order complete karta hai, tab system Menu Item Name ke hisaab se Product Master mein product dhoondta hai. Agar exact match nahi mila (case-sensitive or spacing errors), to database us product ka stock deduct nahi kar payega. Database mein ja kar **Product Master** ke product ka naam exactly **Menu Item Name** jaisa rename karein.
              </div>
            </div>
          </div>
        )}

        {activeSubTab === "recipes" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-400 text-xs font-semibold uppercase bg-white/2">
                  <th className="py-4 px-6">Finish Product</th>
                  <th className="py-4 px-6">Raw Material Required</th>
                  <th className="py-4 px-6">Qty per Order</th>
                  <th className="py-4 px-6">Available Stock</th>
                  <th className="py-4 px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredRecipes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-500 text-sm">
                      No recipe details found.
                    </td>
                  </tr>
                ) : (
                  filteredRecipes.map((recipe, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-6 font-semibold text-white">{recipe.Finish_Product}</td>
                      <td className="py-4 px-6 text-gray-300">{recipe.RawMaterialName}</td>
                      <td className="py-4 px-6 text-gray-400">{recipe.Required_Per_Unit}</td>
                      <td className="py-4 px-6 text-gray-400">{recipe.Available_Stock}</td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                            recipe.Raw_Material_Status.includes("INSUFFICIENT")
                              ? "bg-red-500/10 text-red-400"
                              : "bg-green-500/10 text-green-400"
                          }`}
                        >
                          {recipe.Raw_Material_Status.includes("INSUFFICIENT") ? (
                            <>
                              <XCircle className="h-3.5 w-3.5" />
                              Insufficient Stock
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Sufficient
                            </>
                          )}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeSubTab === "sync" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-400 text-xs font-semibold uppercase bg-white/2">
                  <th className="py-4 px-6">Product Name</th>
                  <th className="py-4 px-6">Product Master Stock</th>
                  <th className="py-4 px-6">Inventory Stock</th>
                  <th className="py-4 px-6">Sync Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredSyncs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500 text-sm">
                      No inventory records found.
                    </td>
                  </tr>
                ) : (
                  filteredSyncs.map((sync, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-6 font-semibold text-white">{sync.ProductName}</td>
                      <td className="py-4 px-6 text-gray-300">{sync.ProductMaster_Stock}</td>
                      <td className="py-4 px-6 text-gray-400">
                        {sync.Inventory_Quantity !== null ? sync.Inventory_Quantity : "Not in inventory"}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                            sync.Sync_Status === "IN SYNC"
                              ? "bg-green-500/10 text-green-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {sync.Sync_Status === "IN SYNC" ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              In Sync
                            </>
                          ) : (
                            <>
                              <AlertCircle className="h-3.5 w-3.5" />
                              {sync.Sync_Status}
                            </>
                          )}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeSubTab === "all-stocks" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5">
            {/* Left side: Product Master Stocks */}
            <div className="bg-[#121214] p-6">
              <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider text-gray-400">
                Product Master Stocks
              </h3>
              <div className="flex flex-col gap-2.5 max-h-[400px] overflow-y-auto pr-2">
                {data.ProductStocks.map((p) => (
                  <div
                    key={p.ProductId}
                    className="flex justify-between items-center p-3 bg-white/2 rounded-xl border border-white/5"
                  >
                    <span className="text-white text-sm font-semibold">{p.ProductName}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-400 text-xs font-medium">{p.Current_Stock} units</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.Stock_Status === "OUT OF STOCK"
                            ? "bg-red-500/10 text-red-400"
                            : p.Stock_Status === "LOW STOCK"
                            ? "bg-amber-500/10 text-amber-400"
                            : "bg-green-500/10 text-green-400"
                        }`}
                      >
                        {p.Stock_Status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right side: Menu Item Stocks */}
            <div className="bg-[#121214] p-6">
              <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider text-gray-400">
                Menu Item Stocks (POS Catalog)
              </h3>
              <div className="flex flex-col gap-2.5 max-h-[400px] overflow-y-auto pr-2">
                {data.MenuItemStocks.map((m) => (
                  <div
                    key={m.ItemId}
                    className="flex justify-between items-center p-3 bg-white/2 rounded-xl border border-white/5"
                  >
                    <span className="text-white text-sm font-semibold">{m.ItemName}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-400 text-xs font-medium">{m.MenuItem_Stock} units</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          m.AvailabilityStatus === "Available"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {m.AvailabilityStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
