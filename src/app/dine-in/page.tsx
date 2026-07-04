"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { reservationService } from "@/services/reservation-service";
import { TableMasterResponse } from "@/types/api";
import { Users, Armchair, ArrowRight, Utensils } from "lucide-react";

export default function TableSelectionPage() {
  const router = useRouter();
  const [tables, setTables] = useState<TableMasterResponse[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isInitialLoad = true;
    
    async function loadTables() {
      try {
        if (isInitialLoad) setLoading(true);
        const data = await reservationService.getTables();
        const today = new Date().toISOString().split("T")[0];
        const resData = await reservationService.getReservations("", today);
        setTables(data || []);
        setReservations(resData || []);
      } catch (err) {
        console.error("Failed to load tables", err);
      } finally {
        if (isInitialLoad) {
          setLoading(false);
          isInitialLoad = false;
        }
      }
    }
    
    // Initial load
    loadTables();
    
    // Auto refresh every 5 seconds for instant updates
    const intervalId = setInterval(loadTables, 5000);
    
    return () => clearInterval(intervalId);
  }, []);

  const handleSelectTable = (publicId: string) => {
    router.push(`/dine-in/table/${publicId}`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <p className="text-gray-400">Loading Tables...</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-background shadow-2xl relative pb-32 border-x border-border/50">
      {/* Header */}
      <div className="bg-secondary p-6 rounded-b-3xl shadow-lg mb-8 sticky top-0 z-10 border-b border-border/50">
        <div className="flex justify-between items-center mb-2">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">
              Dine-In Orders
            </h1>
            <p className="text-sm text-gray-400 font-medium mt-1">Select a table to continue</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
            <Utensils className="w-6 h-6 text-primary" />
          </div>
        </div>
      </div>

      {/* Tables List */}
      <div className="px-4">
        <div className="grid grid-cols-2 gap-4">
          {tables.map((table) => {
            const now = new Date();
            const currentHour = now.getHours();
            const currentMinute = now.getMinutes();
            const currentTimeInMinutes = currentHour * 60 + currentMinute;
            
            const hasActiveReservation = reservations.some(r => {
              if (r.TableId !== table.TableId || r.Status === "Cancelled" || r.Status === "Completed") return false;
              if (!r.ReservationTime) return false;
              
              // Parse time carefully handling "12 : 00 PM" or "14:30" formats
              const timeStr = r.ReservationTime.toString().trim();
              const match = timeStr.match(/(\d+)\s*:\s*(\d+)\s*(AM|PM)?/i);
              if (!match) return false;
              
              let resHour = parseInt(match[1], 10);
              const resMinute = parseInt(match[2], 10);
              const ampm = match[3] ? match[3].toUpperCase() : null;
              
              if (ampm === 'PM' && resHour < 12) resHour += 12;
              if (ampm === 'AM' && resHour === 12) resHour = 0;
              
              const resTimeInMinutes = resHour * 60 + resMinute;
              const startTime = resTimeInMinutes; // Show as reserved exactly at the reservation time
              const endTime = resTimeInMinutes + 120; // Lasts for 2 hours
              
              return currentTimeInMinutes >= startTime && currentTimeInMinutes <= endTime;
            });

            const isOccupied = table.Status === "Occupied";
            const isReserved = table.Status === "Reserved" || hasActiveReservation;
            const isAvailable = !isOccupied && !isReserved;
            
            let statusColor = "bg-green-500/10 text-green-500";
            let statusText = table.Status || 'Available';
            
            if (isOccupied) {
              statusColor = "bg-red-500/10 text-red-500";
              statusText = "Occupied";
            } else if (isReserved) {
              statusColor = "bg-orange-500/10 text-orange-500";
              statusText = "Reserved";
            }
            
            return (
              <button
                key={table.TableId}
                onClick={() => handleSelectTable(table.PublicId)}
                className={`relative flex flex-col p-4 rounded-3xl border transition-all text-left hover:scale-[1.02] ${
                  isAvailable 
                    ? "bg-secondary border-border hover:border-primary/50" 
                    : isReserved ? "bg-orange-950/20 border-orange-900/30" : "bg-red-950/20 border-red-900/30 opacity-75"
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className={`p-2 rounded-xl ${isAvailable ? 'bg-primary/20 text-primary' : isReserved ? 'bg-orange-500/20 text-orange-500' : 'bg-red-500/20 text-red-500'}`}>
                    <Armchair className="w-5 h-5" />
                  </div>
                  <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full ${statusColor}`}>
                    {statusText}
                  </span>
                </div>
                
                <h3 className="text-xl font-bold text-white mb-1">
                  Table {table.TableNumber}
                </h3>
                
                <div className="flex items-center gap-1 text-gray-400 text-sm mt-auto">
                  <Users className="w-4 h-4" />
                  <span>Capacity: {table.Capacity || 4}</span>
                </div>

                {isAvailable && (
                  <div className="absolute bottom-4 right-4 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {tables.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-500">No tables found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
