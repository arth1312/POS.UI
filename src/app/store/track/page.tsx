"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Truck, Loader2 } from "lucide-react";
import { orderService } from "@/services/order-service";

export default function StoreTrackPage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingNumber.trim()) return;

    try {
      setLoading(true);
      setError("");

      const data = await orderService.getByTrackingNumber(trackingNumber.trim());
      if (data && data.OrderPublicId) {
        // Redirect to the actual live timeline page using the GUID
        router.push(`/track/${data.OrderPublicId}`);
      } else {
        setError("Invalid tracking number or order not found.");
      }
    } catch (err) {
      setError("We couldn't find an order with that tracking number. Please check and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#1a1a1a] border border-white/5 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        
        {/* Decorative Background Elements */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-orange-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-yellow-500/20 rounded-full blur-3xl" />

        <div className="relative z-10 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500/20 to-yellow-500/20 rounded-full mb-6 border border-orange-500/30">
            <Truck className="w-10 h-10 text-orange-400" />
          </div>
          
          <h1 className="text-3xl font-bold text-white mb-2">Track Your Order</h1>
          <p className="text-gray-400 mb-8">
            Enter your tracking number below to see live updates on your delivery.
          </p>

          <form onSubmit={handleTrack} className="space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type="text"
                placeholder="e.g. TRK-20260602-12345"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all text-lg font-medium"
                required
              />
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm animate-in fade-in">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !trackingNumber.trim()}
              className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 text-black font-bold py-4 rounded-2xl hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                "Track Package"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
