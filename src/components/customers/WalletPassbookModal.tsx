"use client";

import { useState, useEffect } from "react";
import { X, ChevronRight, ArrowDownLeft, ArrowUpRight, Clock, Download } from "lucide-react";
import { CustomerMasterResponse, WalletTransactionResponse, CustomerWalletBalanceResponse } from "@/types/api";
import { cn } from "@/lib/utils";
import { walletService } from "@/services/wallet-service";
import { BASE_URL } from "@/lib/api-client";

interface WalletPassbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: CustomerMasterResponse | null;
}

export function WalletPassbookModal({ isOpen, onClose, customer }: WalletPassbookModalProps) {
  const [balanceInfo, setBalanceInfo] = useState<CustomerWalletBalanceResponse | null>(null);
  const [transactions, setTransactions] = useState<WalletTransactionResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 25;

  useEffect(() => {
    if (isOpen && customer) {
      const fetchWalletData = async () => {
        setIsLoading(true);
        try {
          const response = await walletService.getBalance(customer.PublicId!, pageNumber, pageSize);
          if (response.Success) {
            setBalanceInfo(response.Data.BalanceInfo);
            setTransactions(response.Data.Transactions || []);
            setTotalCount(response.Data.TotalCount || 0);
          } else {
            setBalanceInfo({ Balance: 0 } as any);
            setTransactions([]);
            setTotalCount(0);
          }
        } catch (error: any) {
          if (error?.message === "Customer wallet not found") {
            // Expected for customers without a wallet
            setBalanceInfo({ Balance: 0 } as any);
            setTransactions([]);
            setTotalCount(0);
          } else {
            console.error("Failed to fetch wallet data:", error?.message || error);
            setBalanceInfo({ Balance: 0 } as any);
            setTransactions([]);
            setTotalCount(0);
          }
        } finally {
          setIsLoading(false);
        }
      };
      fetchWalletData();
    }
  }, [isOpen, customer, pageNumber]);

  const exportToCSV = () => {
    if (transactions.length === 0) return;
    
    const headers = ["Date", "Type", "Source", "Amount", "Notes"];
    const csvContent = [
      headers.join(","),
      ...transactions.map(tx => [
        `"${new Date(tx.CreatedAt).toLocaleString()}"`,
        `"${tx.TransactionType}"`,
        `"${tx.Source}"`,
        `"${tx.Amount.toFixed(2)}"`,
        `"${tx.Notes || ""}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `wallet_transactions_${customer?.FirstName}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <div className={cn(
        "fixed right-0 top-0 h-screen w-[600px] bg-[#1E1E1E] z-[60] shadow-2xl border-l border-white/5 flex flex-col transition-transform duration-500 ease-out",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}>
        <div className="px-10 pt-10 pb-6 flex items-center justify-between border-b border-white/5">
          <h2 className="text-[28px] font-bold text-white tracking-tight">Wallet Passbook</h2>
          <button 
            onClick={onClose}
            className="h-10 w-10 bg-[#2D2D2D] rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-all shadow-lg"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-10 pt-8 space-y-8 custom-scrollbar">
          {/* Header Card */}
          <div className="bg-gradient-to-br from-[#2A2A2A] to-[#1A1A1A] p-6 rounded-3xl border border-white/5 relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-[#F4B5D1]/10 rounded-full blur-3xl"></div>
            
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-[#1A1A1A] flex items-center justify-center text-[#F4B5D1] font-bold text-xl border border-white/10">
                  {customer?.FirstName?.[0]}{customer?.LastName?.[0]}
                </div>
                <div>
                  <p className="text-gray-400 text-sm font-medium">Customer</p>
                  <p className="text-white font-bold text-xl">{customer?.FirstName} {customer?.LastName}</p>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-gray-400 text-sm font-medium">Current Balance</p>
                <p className="text-[#F4B5D1] font-bold text-3xl">
                  ${isLoading ? "..." : (balanceInfo?.Balance?.toFixed(2) || "0.00")}
                </p>
              </div>
            </div>
          </div>

          {/* Transactions List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-bold text-lg flex items-center gap-2">
                <Clock className="w-5 h-5 text-gray-400" /> Recent Transactions
              </h3>
              {transactions.length > 0 && (
                <button
                  onClick={() => window.open(`${BASE_URL}/WalletApi/Export/${customer?.PublicId}?format=pdf&customerName=${encodeURIComponent((customer?.FirstName || '') + ' ' + (customer?.LastName || '')).trim()}`, '_blank')}
                  className="flex items-center gap-2 px-3 py-1.5 bg-[#2D2D2D] hover:bg-[#333333] text-gray-300 hover:text-white rounded-lg text-xs font-medium transition-colors border border-white/5"
                >
                  <Download className="w-3.5 h-3.5" /> Export PDF
                </button>
              )}
            </div>
            
            {isLoading ? (
              <div className="text-center py-10 text-gray-500">Loading history...</div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-10 text-gray-500 bg-[#2D2D2D]/30 rounded-2xl border border-white/5">
                No transactions found for this wallet.
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <div key={tx.TransactionId} className="bg-[#2D2D2D] p-4 rounded-2xl flex items-center justify-between group hover:bg-[#333333] transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center",
                        tx.TransactionType === 'Credit' ? "bg-green-500/20 text-green-500" : "bg-red-500/20 text-red-500"
                      )}>
                        {tx.TransactionType === 'Credit' ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                      </div>
                      <div>
                        <p className="text-white font-semibold">{tx.Source}</p>
                        <p className="text-gray-400 text-xs mt-1">{new Date(tx.CreatedAt).toLocaleString()}</p>
                        {tx.Notes && <p className="text-gray-500 text-xs italic mt-1">{tx.Notes}</p>}
                      </div>
                    </div>
                    <div className={cn(
                      "font-bold text-lg",
                      tx.TransactionType === 'Credit' ? "text-green-500" : "text-white"
                    )}>
                      {tx.TransactionType === 'Credit' ? '+' : '-'}${tx.Amount.toFixed(2)}
                    </div>
                  </div>
                ))}

                {/* Pagination Controls */}
                {totalCount > pageSize && (
                  <div className="flex justify-between items-center pt-4">
                    <p className="text-xs text-gray-500">
                      Showing {(pageNumber - 1) * pageSize + 1} to {Math.min(pageNumber * pageSize, totalCount)} of {totalCount}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        disabled={pageNumber === 1}
                        onClick={() => setPageNumber(prev => Math.max(1, prev - 1))}
                        className="px-3 py-1 bg-[#2D2D2D] text-white rounded-lg text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#333333] transition-colors"
                      >
                        Prev
                      </button>
                      <button
                        disabled={pageNumber * pageSize >= totalCount}
                        onClick={() => setPageNumber(prev => prev + 1)}
                        className="px-3 py-1 bg-[#2D2D2D] text-white rounded-lg text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#333333] transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
