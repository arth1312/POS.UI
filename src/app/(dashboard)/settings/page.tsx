"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { settingsService, SettingsMaster } from "@/services/settings-service";
import toast from "react-hot-toast";
import { Save, Loader2, Settings } from "lucide-react";

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // States for specific settings
  const [taxRate, setTaxRate] = useState<string>("0");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await settingsService.getSettings();
      if (res.Success && res.Data) {
        setSettings(res.Data);
        
        // Find Tax Rate
        const taxSetting = res.Data.find(s => s.SettingKey === "GlobalTaxRate");
        if (taxSetting) {
          setTaxRate(taxSetting.SettingValue);
        }
      }
    } catch (error) {
      console.error("Error loading settings", error);
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTax = async () => {
    if (isNaN(parseFloat(taxRate)) || parseFloat(taxRate) < 0) {
      toast.error("Please enter a valid tax percentage");
      return;
    }

    try {
      setSaving(true);
      const res = await settingsService.updateSetting({
        SettingKey: "GlobalTaxRate",
        SettingValue: taxRate,
        UpdatedBy: "Admin"
      });
      
      if (res.Success) {
        toast.success("Tax setting updated successfully!");
        loadSettings(); // Reload to reflect changes
      } else {
        toast.error(res.Message || "Failed to update setting");
      }
    } catch (error) {
      console.error("Error saving setting", error);
      toast.error("Error saving setting");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-background overflow-hidden relative">
      <Header title="System Settings" subtitle="Manage global POS settings" />
      
      <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center h-64 text-gray-400 gap-3">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="font-medium">Loading settings...</span>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            
            {/* Tax Settings Section */}
            <div className="bg-secondary/40 border border-border/60 rounded-3xl p-6 md:p-8 backdrop-blur-sm shadow-xl shadow-black/20">
              <div className="flex items-start gap-4 mb-8 border-b border-border/40 pb-6">
                <div className="p-3 bg-primary/20 rounded-2xl text-primary mt-1">
                  <Settings className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-100">Financial Settings</h2>
                  <p className="text-sm text-gray-400 mt-1">Configure tax rates and currency preferences</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Global Tax Rate */}
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-300">
                    Global Tax Rate (%)
                  </label>
                  <p className="text-xs text-gray-500 mb-2">This percentage will be applied to the subtotal on all orders.</p>
                  
                  <div className="flex items-center gap-4">
                    <div className="relative flex-1">
                      <input
                        type="number"
                        value={taxRate}
                        onChange={(e) => setTaxRate(e.target.value)}
                        className="w-full bg-black/40 border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-medium text-lg"
                        placeholder="e.g. 5"
                        min="0"
                        step="0.01"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">
                        %
                      </div>
                    </div>
                    
                    <button
                      onClick={handleSaveTax}
                      disabled={saving}
                      className="bg-primary text-background font-bold px-6 py-3.5 rounded-xl hover:bg-primary/90 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 disabled:active:scale-100 shadow-lg shadow-primary/20"
                    >
                      {saving ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Save className="w-5 h-5" />
                      )}
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Future Settings Sections can go here */}
            
          </div>
        )}
      </div>
    </div>
  );
}
