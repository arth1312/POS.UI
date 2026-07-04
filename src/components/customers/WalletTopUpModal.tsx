"use client";

import { useState } from "react";
import { ChevronRight, Wallet } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CustomerMasterResponse } from "@/types/api";
import { cn } from "@/lib/utils";

interface WalletTopUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (amount: number, source: string, notes: string) => Promise<void>;
  customer: CustomerMasterResponse | null;
}

const QUICK_AMOUNTS = [100, 250, 500, 1000, 2000, 5000];

const PAYMENT_SOURCES = [
  { id: "Cash", label: "Cash", icon: "💵" },
  { id: "UPI", label: "UPI", icon: "📱" },
  { id: "Card", label: "Card", icon: "💳" },
  { id: "NetBanking", label: "Net Banking", icon: "🏦" },
  { id: "Bonus", label: "Bonus / Gift", icon: "🎁" },
];

export function WalletTopUpModal({ isOpen, onClose, onSave, customer }: WalletTopUpModalProps) {
  const [selectedQuick, setSelectedQuick] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [source, setSource] = useState("Cash");
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const finalAmount = selectedQuick ?? (customAmount ? Number(customAmount) : 0);

  const handleQuickSelect = (val: number) => {
    setSelectedQuick(val);
    setCustomAmount("");
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedQuick(null);
    setCustomAmount(e.target.value);
  };

  const handleSubmit = async () => {
    if (!finalAmount || isNaN(finalAmount) || finalAmount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }
    setIsSaving(true);
    try {
      await onSave(finalAmount, source, notes);
      // reset
      setSelectedQuick(null);
      setCustomAmount("");
      setSource("Cash");
      setNotes("");
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setSelectedQuick(null);
    setCustomAmount("");
    setSource("Cash");
    setNotes("");
    onClose();
  };

  if (!isOpen && !isSaving) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={handleClose}
      />

      {/* Panel */}
      <div className={cn(
        "fixed right-0 top-0 h-screen w-[500px] bg-[#1E1E1E] z-[60] shadow-2xl border-l border-white/5 flex flex-col rounded-l-[48px] transition-transform duration-500 ease-out",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}>

        {/* Header */}
        <div className="px-10 pt-10 pb-6 flex items-center justify-between shrink-0">
          <h2 className="text-[28px] font-bold text-white tracking-tight">Top Up Wallet</h2>
          <button
            onClick={handleClose}
            className="h-10 w-10 bg-[#2D2D2D] rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-all shadow-lg"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-10 pb-6 space-y-6 custom-scrollbar">

          {/* Customer Card */}
          <div className="bg-[#2D2D2D] p-5 rounded-2xl flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-[#1A1A1A] flex items-center justify-center text-[#F4B5D1] font-bold text-lg shrink-0">
              {customer?.FirstName?.[0]}{customer?.LastName?.[0]}
            </div>
            <div className="flex-1">
              <p className="text-gray-400 text-xs">Customer</p>
              <p className="text-white font-bold text-base">
                {customer?.FirstName} {customer?.LastName}
              </p>
            </div>
            {/* Current balance — pass WalletBalance from customer if available */}
            {(customer as any)?.WalletBalance !== undefined && (
              <div className="text-right">
                <p className="text-gray-500 text-xs">Balance</p>
                <p className="text-[#F4B5D1] font-bold text-base">
                  ₹{Number((customer as any).WalletBalance).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </p>
              </div>
            )}
          </div>

          {/* Quick Amount Buttons */}
          <div className="space-y-3">
            <label className="text-white font-bold text-sm ml-1">Select Amount</label>
            <div className="grid grid-cols-3 gap-3">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  onClick={() => handleQuickSelect(val)}
                  className={cn(
                    "rounded-[16px] py-3.5 text-sm font-bold transition-all border",
                    selectedQuick === val
                      ? "bg-[#F4B5D1]/15 border-[#F4B5D1] text-[#F4B5D1]"
                      : "bg-[#2D2D2D] border-white/5 text-white hover:border-[#F4B5D1]/40"
                  )}
                >
                  ₹{val.toLocaleString("en-IN")}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Amount */}
          <div className="space-y-2">
            <label className="text-white font-bold text-sm ml-1">Or Enter Custom Amount</label>
            <div className="relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-base">₹</span>
              <input
                type="number"
                placeholder="0.00"
                className={cn(
                  "w-full bg-[#2D2D2D] border rounded-[20px] pl-10 pr-6 py-4 text-white text-base placeholder:text-gray-700 focus:outline-none transition-all",
                  !selectedQuick && customAmount
                    ? "border-[#F4B5D1]/60 ring-1 ring-[#F4B5D1]/30"
                    : "border-white/5 focus:border-[#F4B5D1]/40"
                )}
                value={customAmount}
                onChange={handleCustomChange}
              />
            </div>
          </div>

          {/* Payment Source */}
          <div className="space-y-3">
            <label className="text-white font-bold text-sm ml-1">Payment Source</label>
            <div className="grid grid-cols-2 gap-3">
              {PAYMENT_SOURCES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSource(s.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-[16px] px-4 py-3.5 text-sm font-semibold transition-all border text-left",
                    source === s.id
                      ? "bg-[#F4B5D1]/10 border-[#F4B5D1] text-white"
                      : "bg-[#2D2D2D] border-white/5 text-gray-400 hover:border-[#F4B5D1]/30 hover:text-white"
                  )}
                >
                  <span className="text-lg">{s.icon}</span>
                  <span>{s.label}</span>
                  {source === s.id && (
                    <div className="ml-auto h-4 w-4 rounded-full bg-[#F4B5D1] flex items-center justify-center shrink-0">
                      <div className="h-1.5 w-1.5 rounded-full bg-black" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="text-white font-bold text-sm ml-1">Notes <span className="text-gray-600 font-normal">(Optional)</span></label>
            <textarea
              placeholder="Add any notes..."
              rows={3}
              className="w-full bg-[#2D2D2D] border border-white/5 rounded-[20px] px-6 py-4 text-white text-sm placeholder:text-gray-700 focus:outline-none focus:border-[#F4B5D1]/40 resize-none"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Summary */}
          {finalAmount > 0 && (
            <div className="bg-[#2D2D2D] rounded-[20px] px-6 py-4 space-y-3">
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Summary</p>
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Top-up amount</span>
                <span className="text-white font-bold">
                  ₹{finalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Processing fee</span>
                <span className="text-gray-400 text-sm">₹0.00</span>
              </div>
              <div className="h-px bg-white/5" />
              <div className="flex justify-between items-center">
                <span className="text-white font-bold text-sm">Total</span>
                <span className="text-[#F4B5D1] font-bold text-base">
                  ₹{finalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-10 py-8 flex items-center justify-end gap-9 shrink-0 border-t border-white/5">
          <button onClick={handleClose} className="text-white font-bold hover:underline">
            Cancel
          </button>
          <Button
            onClick={handleSubmit}
            disabled={isSaving || finalAmount <= 0}
            className="bg-[#F4B5D1] text-black px-12 py-4 rounded-[22px] font-bold hover:opacity-90 shadow-lg min-w-[150px] text-lg disabled:opacity-40"
          >
            {isSaving ? "Processing..." : "Add Funds"}
          </Button>
        </div>
      </div>
    </>
  );
}