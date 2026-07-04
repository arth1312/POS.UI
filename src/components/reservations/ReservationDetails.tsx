"use client";

import React from "react";
import { ChevronLeft, Bell, Users, Check } from "lucide-react";
import { CustomerMasterResponse, ReservationMasterResponse } from "@/types/api";
import { Header } from "@/components/layout/Header";

interface ReservationDetailsProps {
  reservation: any;
  customers: CustomerMasterResponse[];
  paymentMethods: any[];
  payment?: any;
  onClose: () => void;
  onEdit: (res: any) => void;
  onDelete: (res: any) => void;
  onComplete: (res: any) => void;
}

export default function ReservationDetails({
  reservation,
  customers,
  paymentMethods,
  payment,
  onClose,
  onEdit,
  onDelete,
  onComplete
}: ReservationDetailsProps) {
  
  // Format YYYY-MM-DD to DD. MM. YYYY for high fidelity mockup display
  const getFormattedDateStr = (dateStr: string) => {
    if (!dateStr) return "28. 03. 2024";
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      return `${parts[2]}. ${parts[1]}. ${parts[0]}`;
    }
    return dateStr;
  };

  // Format HH:MM to 12-hour AM/PM with spacing e.g., "03 : 18 PM"
  const getFormattedTimeStr = (tStr: string) => {
    if (!tStr) return "03 : 18 PM";
    const parts = tStr.split(":");
    let hour = parseInt(parts[0], 10) || 0;
    const min = parts[1] || "00";
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12;
    hour = hour ? hour : 12; // 0 becomes 12
    return `${hour.toString().padStart(2, '0')} : ${min.substring(0, 2)} ${ampm}`;
  };

  const detailCustomer = customers.find(c => c.CustomerId === reservation.CustomerId);
  
  const detailPaymentMethod = payment
    ? paymentMethods.find(pm => pm.PaymentMethodId === payment.PaymentMethodId)?.PaymentMethodName || "Visa Card"
    : "Visa Card";

  // Check if reservation has completed or is active
  const { isCompleted, isActive } = React.useMemo(() => {
    if (!reservation) return { isCompleted: false, isActive: false };
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const todayStr = `${yyyy}-${mm}-${dd}`;

    if (reservation.resDateStr < todayStr) {
      return { isCompleted: true, isActive: false };
    }
    if (reservation.resDateStr === todayStr) {
      const currentDecimalHour = today.getHours() + today.getMinutes() / 60;
      const startHour = reservation.startHour || 0;
      const endHour = startHour + (reservation.duration || 0);
      
      if (currentDecimalHour > endHour) {
        return { isCompleted: true, isActive: false };
      }
      if (currentDecimalHour >= startHour && currentDecimalHour <= endHour) {
        return { isCompleted: false, isActive: true };
      }
    }
    return { isCompleted: false, isActive: false };
  }, [reservation]);

  let displayedStatus = reservation.Status || "Confirmed";
  const statusLower = reservation.Status?.toLowerCase() || "";
  
  if (statusLower !== "cancelled" && statusLower !== "cancel") {
    if (isCompleted) {
      displayedStatus = "Completed";
    } else if (isActive || statusLower === "active" || statusLower === "seated") {
      displayedStatus = "Active";
    }
  }

  return (
    <div className="flex-1 flex flex-col animate-fade-in bg-[#0c0c0e]">
      
      {/* Header Title Bar */}
      <Header title="Reservation Details" onBack={onClose} />

      <div className="px-8 py-4 space-y-6 flex-1 flex flex-col">
        
        {/* Banner Restaurant Image with overlaid Table Badge */}
        <div className="relative w-full h-[280px] rounded-[30px] overflow-hidden border border-zinc-800/80 shadow-2xl shrink-0">
          <img 
            src="/placeholder-food.png" 
            alt="Table Banner" 
            className="w-full h-full object-cover brightness-[0.7]" 
          />
          <div className="absolute bottom-6 left-6 bg-black/70 backdrop-blur-md rounded-2xl px-6 py-3.5 border border-zinc-800/50 shadow-2xl">
            <span className="text-base font-bold text-white tracking-wide">
              Table # {reservation.tableNumber}
            </span>
          </div>
        </div>

        {/* Structured horizontal containers */}
        <div className="space-y-6 flex-1">
          
          {/* Box 1: Reservation Details */}
          <div className="space-y-3">
            <h3 className="text-sm uppercase font-bold text-zinc-400 tracking-wider ml-1">Reservation Details</h3>
            <div className="bg-[#1e1e20] rounded-[24px] border border-zinc-800/55 p-6 grid grid-cols-6 gap-6 shadow-xl">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#f4c2d7] tracking-wider block mb-1">Table Number</span>
                <span className="text-sm font-semibold text-white">{reservation.tableNumber}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Pax Number</span>
                <span className="text-sm font-semibold text-white">{reservation.PaxCount?.toString().padStart(2, '0')} persons</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Reservate Date</span>
                <span className="text-sm font-semibold text-white">{getFormattedDateStr(reservation.resDateStr)}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Reservation Time</span>
                <span className="text-sm font-semibold text-white">{getFormattedTimeStr(reservation.ReservationTime?.split(" - ")[0])}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Deposit Fee</span>
                <span className="text-sm font-semibold text-white">{(reservation.DepositAmount || 60).toString().padStart(2, '0')} . 00 $</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Status</span>
                <span className={`text-sm font-bold ${displayedStatus === "Completed" ? "text-emerald-400" : "text-[#f4c2d7]"}`}>
                  {displayedStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Box 2: Customer Details */}
          <div className="space-y-3">
            <h3 className="text-sm uppercase font-bold text-zinc-400 tracking-wider ml-1">Customer Details</h3>
            <div className="bg-[#1e1e20] rounded-[24px] border border-zinc-800/55 p-6 grid grid-cols-4 gap-6 shadow-xl">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#f4c2d7] tracking-wider block mb-1">Title</span>
                <span className="text-sm font-semibold text-white">{detailCustomer?.Title || "Mr"}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Full Name</span>
                <span className="text-sm font-semibold text-white">{detailCustomer?.LastName} {detailCustomer?.FirstName}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Phone number</span>
                <span className="text-sm font-semibold text-white">{detailCustomer?.PhoneNumber}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Email Address</span>
                <span className="text-sm font-semibold text-white">{detailCustomer?.Email || "N/A"}</span>
              </div>
            </div>
          </div>

          {/* Box 3: Additional Information */}
          <div className="space-y-3">
            <h3 className="text-sm uppercase font-bold text-zinc-400 tracking-wider ml-1">Additional Information</h3>
            <div className="bg-[#1e1e20] rounded-[24px] border border-zinc-800/55 p-6 grid grid-cols-4 gap-6 shadow-xl">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#f4c2d7] tracking-wider block mb-1">Customer ID</span>
                <span className="text-sm font-semibold text-white">#{reservation.CustomerId ? `1000${reservation.CustomerId}` : '12354564'}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Payment Method</span>
                <span className="text-sm font-semibold text-white">{detailPaymentMethod}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Name</span>
                <span className="text-sm font-semibold text-white">{payment?.CardHolderName || (detailCustomer ? `${detailCustomer.LastName} ${detailCustomer.FirstName}` : "N/A")}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Card Number</span>
                <span className="text-sm font-semibold text-white">{payment?.CardNumber || "N/A"}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons at the Bottom Right */}
          <div className="flex items-center justify-end gap-6 pt-6 mt-4">
            {reservation.Status?.toLowerCase() !== "completed" && (
              <button 
                type="button"
                onClick={() => onComplete(reservation)}
                className="text-sm font-bold text-emerald-400 hover:text-emerald-300 underline transition-all cursor-pointer"
              >
                Complete Reservation
              </button>
            )}
            <button 
              type="button"
              onClick={() => onDelete(reservation)}
              className="text-sm font-bold text-gray-400 hover:text-white underline transition-all cursor-pointer"
            >
              Cancel Reservation
            </button>
            <button 
              onClick={() => onEdit(reservation)}
              className="bg-[#f4c2d7] hover:bg-[#f4c2d7]/90 text-zinc-950 font-bold px-8 py-3.5 rounded-2xl shadow-lg transition-all text-sm active:scale-95 cursor-pointer"
            >
              Change Table
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
