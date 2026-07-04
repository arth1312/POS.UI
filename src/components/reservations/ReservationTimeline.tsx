"use client";

import React from "react";
import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { TableMasterResponse } from "@/types/api";

interface ReservationTimelineProps {
  loading: boolean;
  filteredTables: TableMasterResponse[];
  activeFloorId: number | null;
  activeReservations: any[];
  timelineHours: number[];
  onSelectReservation: (res: any) => void;
}

export default function ReservationTimeline({
  loading,
  filteredTables,
  activeFloorId,
  activeReservations,
  timelineHours,
  onSelectReservation
}: ReservationTimelineProps) {
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000); // refresh every 1 seconds
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-[#111113] rounded-[40px] border border-zinc-800/80 overflow-hidden shadow-2xl">
      {loading ? (
        <div className="py-32 flex flex-col items-center justify-center gap-4">
          <div className="w-10 h-10 border-4 border-[#f4c2d7] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-zinc-400">Loading tables and floor map...</span>
        </div>
      ) : filteredTables.length === 0 ? (
        <div className="py-32 text-center space-y-4">
          <Users className="h-12 w-12 text-zinc-650 mx-auto" />
          <h3 className="font-bold text-lg text-white">No Tables Set Up</h3>
          <p className="text-sm text-zinc-500 max-w-xs mx-auto">
            No active tables were found on this floor master. Populate tables via Table settings.
          </p>
        </div>
      ) : (
        <div className="min-w-[1000px] overflow-x-auto">
          
          {/* Header Row */}
          <div className="flex border-b border-zinc-850/80 bg-zinc-900/10">
            <div className="w-32 shrink-0 border-r border-zinc-850/80 flex items-center justify-center font-bold text-zinc-500 text-[10px] uppercase tracking-wider py-4 select-none">
              Table
            </div>
            
            <div className="flex-1 flex text-xs font-bold text-zinc-450 uppercase py-4">
              {timelineHours.map((hour) => (
                <div key={hour} className="flex-1 text-center select-none border-r border-zinc-850/30 last:border-r-0">
                  {hour}:00
                </div>
              ))}
            </div>
          </div>

          {/* Grid Body */}
          <div className="divide-y divide-zinc-850">
            {filteredTables.map((table) => {
              const tableReservations = activeReservations.filter(res => res.TableId === table.TableId);

              return (
                <div key={table.TableId} className="flex min-h-[95px] items-stretch">
                  {/* Left Cell: Table Number */}
                  <div className="w-32 shrink-0 border-r border-zinc-850/85 bg-zinc-900/10 flex flex-col items-center justify-center gap-1">
                    <span className="font-bold text-sm text-gray-250 tracking-wider">
                      {table.TableNumber}
                    </span>
                    <span className="text-[10px] text-zinc-550 font-semibold">
                      Cap: {table.Capacity || 4}
                    </span>
                  </div>

                  {/* Right Timeline Grid Row */}
                  <div className="flex-1 relative bg-[#111113] min-h-[95px]">
                    
                    <div className="absolute inset-0 flex pointer-events-none">
                      {Array.from({ length: timelineHours.length }).map((_, i) => (
                        <div key={i} className="flex-1 border-r border-zinc-850/40 last:border-r-0 h-full" />
                      ))}
                    </div>

                    {/* Positioned reservation cards (Image 2!) */}
                    {tableReservations.map((res) => {
                      const startDecimal = res.startHour;
                      const durationDecimal = res.duration;
                      
                      const startPct = ((startDecimal - 10) / 11) * 100;
                      const widthPct = (durationDecimal / 11) * 100;

                      const left = Math.max(0, Math.min(100, startPct));
                      const width = Math.max(8, Math.min(100 - left, widthPct));

                      const yyyy = currentTime.getFullYear();
                      const mm = String(currentTime.getMonth() + 1).padStart(2, "0");
                      const dd = String(currentTime.getDate()).padStart(2, "0");
                      const todayStr = `${yyyy}-${mm}-${dd}`;
                      
                      const isToday = res.resDateStr === todayStr;
                      const currentDecimalHour = currentTime.getHours() + currentTime.getMinutes() / 60;
                      const isCurrentlyInSlot = isToday && 
                        currentDecimalHour >= res.startHour && 
                        currentDecimalHour <= (res.startHour + res.duration);

                      const statusLower = res.Status?.toLowerCase() || "";
                      const isCompleted = statusLower === "completed";
                      const isActiveStyle = statusLower === "active" || statusLower === "seated" || isCurrentlyInSlot;
                      
                      return (
                        <div
                          key={res.PublicId}
                          onClick={() => onSelectReservation(res)} /* 🚀 Triggers details on click! */
                          style={{ 
                            left: `${left}%`, 
                            width: `${width}%` 
                          }}
                          className={cn(
                            "absolute top-2.5 bottom-2.5 rounded-2xl p-4 flex flex-col justify-between cursor-pointer transition-all duration-300 border border-black/10 shadow-lg hover:-translate-y-0.5 hover:shadow-2xl z-10 overflow-hidden",
                            isCompleted
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : isActiveStyle
                                ? "bg-[#f4c2d7] text-zinc-950 font-bold"
                                : "bg-[#252528] text-white hover:bg-zinc-700/90"
                          )}
                        >
                          <div className="font-bold text-xs truncate leading-tight select-none">
                            {res.customerName}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-bold opacity-80 mt-1 select-none">
                            <Users className="h-3.5 w-3.5" />
                            <span>{res.PaxCount ? res.PaxCount.toString().padStart(2, '0') : "01"}</span>
                          </div>
                        </div>
                      );
                    })}

                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}
    </div>
  );
}
