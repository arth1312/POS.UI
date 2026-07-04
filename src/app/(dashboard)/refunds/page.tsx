"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { orderRefundService } from "@/services/order-refund-service";
import { Search, RotateCcw, Filter, Coins, CreditCard, Wallet, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function RefundsPage() {
  const [refunds, setRefunds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 15;

  // Debounce search text
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText);
      setPageNumber(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchText]);

  const loadRefunds = async () => {
    try {
      setLoading(true);
      const res = await orderRefundService.getRefundList({
        searchText: debouncedSearch,
        pageNumber,
        pageSize
      });
      if (res.Success && res.Data) {
        setRefunds(res.Data);
        if (res.Data.length > 0) {
          const totalRecords = res.Data[0].TotalRecords || 0;
          setTotalPages(Math.ceil(totalRecords / pageSize) || 1);
        } else {
          setTotalPages(1);
        }
      } else {
        setRefunds([]);
        setTotalPages(1);
      }
    } catch (e) {
      console.error(e);
      setRefunds([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRefunds();
    
    // Auto refresh when tab gets focus
    const handleFocus = () => {
      loadRefunds();
    };
    
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [debouncedSearch, pageNumber]);

  return (
    <div className="flex flex-col min-h-screen bg-[#0c0c0e] text-foreground font-sans selection:bg-primary/30">
      <Header title="Refund Management" />
      
      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
        
        {/* Top Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-red-500/10 p-3 rounded-2xl border border-red-500/20">
              <RotateCcw className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-gray-100">Order Refunds</h1>
              <p className="text-sm text-gray-500 font-medium mt-0.5">Track and manage all issued refunds</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search order, reason, or staff..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="w-full bg-secondary/50 border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
            <button className="bg-secondary/50 border border-border p-2.5 rounded-xl hover:bg-white/5 transition-colors text-gray-400">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-secondary/40 border border-border rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/50 bg-black/20">
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap pl-6">Refund ID</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">Order Info</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">Amount</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">Method</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap min-w-[200px]">Reason</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">Approved By</th>
                  <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap pr-6 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-500 text-sm">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                        Loading refunds...
                      </div>
                    </td>
                  </tr>
                ) : refunds.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-gray-500 text-sm">
                      <RotateCcw className="w-12 h-12 text-gray-700 mx-auto mb-3" />
                      No refunds found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  refunds.map((refund, idx) => (
                    <tr key={refund.RefundId} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="p-4 pl-6 text-sm font-bold text-gray-400">
                        #{refund.RefundId}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-primary">{refund.OrderNumber}</span>
                          <span className="text-[10px] text-gray-500 font-medium">{refund.CustomerName}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-black text-red-400 bg-red-500/10 px-2 py-1 rounded-lg border border-red-500/20">
                            -${(refund.RefundAmount || 0).toFixed(2)}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {refund.PaymentMethodName?.toLowerCase().includes("cash") ? (
                            <Coins className="w-4 h-4 text-emerald-400" />
                          ) : refund.PaymentMethodName?.toLowerCase().includes("upi") ? (
                            <Wallet className="w-4 h-4 text-blue-400" />
                          ) : (
                            <CreditCard className="w-4 h-4 text-purple-400" />
                          )}
                          <span className="text-xs font-bold text-gray-300">{refund.PaymentMethodName || "Unknown"}</span>
                        </div>
                      </td>
                      <td className="p-4 text-xs text-gray-400 max-w-xs truncate">
                        {refund.Reason || "-"}
                      </td>
                      <td className="p-4 text-xs font-medium text-gray-300">
                        {refund.ApprovedBy || "System"}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-xs font-bold text-gray-300">
                            {format(new Date(refund.CreatedAt), "MMM dd, yyyy")}
                          </span>
                          <span className="text-[10px] text-gray-500 font-medium flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {format(new Date(refund.CreatedAt), "hh:mm a")}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {!loading && refunds.length > 0 && (
            <div className="p-4 border-t border-border/50 bg-black/20 flex items-center justify-between">
              <span className="text-xs text-gray-500 font-medium">
                Showing page <strong className="text-gray-300">{pageNumber}</strong> of <strong className="text-gray-300">{totalPages}</strong>
              </span>
              <div className="flex gap-2">
                <button 
                  disabled={pageNumber === 1}
                  onClick={() => setPageNumber(p => p - 1)}
                  className="px-4 py-2 bg-secondary border border-border rounded-xl text-xs font-bold text-gray-300 hover:text-white disabled:opacity-50 disabled:pointer-events-none transition-all"
                >
                  Previous
                </button>
                <button 
                  disabled={pageNumber === totalPages}
                  onClick={() => setPageNumber(p => p + 1)}
                  className="px-4 py-2 bg-secondary border border-border rounded-xl text-xs font-bold text-gray-300 hover:text-white disabled:opacity-50 disabled:pointer-events-none transition-all"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
