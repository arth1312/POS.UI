"use client";

import React, { useState } from "react";
import { ChevronRight, ChevronDown, Check, Trash2, UserRound, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";
import { TableMasterResponse, CustomerMasterResponse } from "@/types/api";
import { QRCodeSVG } from "qrcode.react";

interface ReservationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  editingReservation: any;
  tables: TableMasterResponse[];
  customers: CustomerMasterResponse[];
  paymentMethods: any[];
  onSave: (e: React.FormEvent) => void;
  onDelete: (targetRes: any) => void;

  // Form States & Setters
  formCustomerId: string;
  setFormCustomerId: (val: string) => void;
  formTableId: string;
  setFormTableId: (val: string) => void;
  formDate: string;
  setFormDate: (val: string) => void;
  formStartTime: string;
  setFormStartTime: (val: string) => void;
  formEndTime: string;
  setFormEndTime: (val: string) => void;
  formPaxCount: number;
  setFormPaxCount: (val: number) => void;
  formDeposit: number;
  setFormDeposit: (val: number) => void;
  formStatus: string;
  setFormStatus: (val: string) => void;
  formNote: string;
  setFormNote: (val: string) => void;
  formPaymentMethodId: string;
  setFormPaymentMethodId: (val: string) => void;

  newCustomerTitle: string;
  setNewCustomerTitle: (val: string) => void;
  newCustomerLastName: string;
  setNewCustomerLastName: (val: string) => void;
  newCustomerFirstName: string;
  setNewCustomerFirstName: (val: string) => void;
  newCustomerPhone: string;
  setNewCustomerPhone: (val: string) => void;
  newCustomerEmail: string;
  setNewCustomerEmail: (val: string) => void;
  formCardNumber: string;
  setFormCardNumber: (val: string) => void;
}

export default function ReservationDrawer({
  isOpen,
  onClose,
  editingReservation,
  tables,
  customers,
  paymentMethods,
  onSave,
  onDelete,

  formCustomerId,
  setFormCustomerId,
  formTableId,
  setFormTableId,
  formDate,
  setFormDate,
  formStartTime,
  setFormStartTime,
  formEndTime,
  setFormEndTime,
  formPaxCount,
  setFormPaxCount,
  formDeposit,
  setFormDeposit,
  formStatus,
  setFormStatus,
  formNote,
  setFormNote,
  formPaymentMethodId,
  setFormPaymentMethodId,

  newCustomerTitle,
  setNewCustomerTitle,
  newCustomerLastName,
  setNewCustomerLastName,
  newCustomerFirstName,
  setNewCustomerFirstName,
  newCustomerPhone,
  setNewCustomerPhone,
  newCustomerEmail,
  setNewCustomerEmail,
  formCardNumber,
  setFormCardNumber
}: ReservationDrawerProps) {

  // Focus states for visual formatting
  const [paxFocused, setPaxFocused] = useState(false);
  const [dateFocused, setDateFocused] = useState(false);
  const [timeFocused, setTimeFocused] = useState(false);
  const [timeEndFocused, setTimeEndFocused] = useState(false);
  const [depositFocused, setDepositFocused] = useState(false);

  const selectedMethod = paymentMethods.find(pm => pm.PaymentMethodId.toString() === formPaymentMethodId);
  const isCard = selectedMethod?.PaymentMethodName?.toLowerCase().includes("card");
  const isUPI = selectedMethod?.PaymentMethodName?.toLowerCase().includes("upi");

  // Helper date formatter inside component
  const getFormattedDateStr = (dateStr: string) => {
    if (!dateStr) return "28. 03. 2024";
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      return `${parts[2]}. ${parts[1]}. ${parts[0]}`;
    }
    return dateStr;
  };

  // Helper time formatter inside component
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

  return (
    <>
      {/* Dimmed Background Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-45 transition-opacity duration-300"
        />
      )}

      {/* 🚀 Right Slide-Over Panel Drawer */}
      <div className={cn(
        "fixed inset-y-0 right-0 z-50 w-full max-w-[520px] bg-[#1e1e20] shadow-2xl transition-transform duration-300 ease-out transform p-8 flex flex-col gap-6 overflow-y-auto border-l border-zinc-800/60",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}>

        {/* Drawer Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white tracking-wide">
            {editingReservation ? "Edit Reservation" : "Add New Reservation"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-zinc-800 bg-[#2d2d30] hover:bg-zinc-800 text-gray-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={onSave} className="space-y-6 flex-1 flex flex-col">

          {/* SECTION 1: Reservation Details */}
          <div className="space-y-4">
            <h4 className="text-base font-bold text-white tracking-wide border-b border-zinc-800/50 pb-2">
              Reservation Details
            </h4>

            <div className="grid grid-cols-2 gap-4">

              {/* Table Number */}
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-zinc-400 ml-1">Table Number</label>
                <div className="relative">
                  <select
                    value={formTableId}
                    onChange={(e) => setFormTableId(e.target.value)}
                    className="w-full bg-[#2d2d30] border-none rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none appearance-none pr-10 cursor-pointer"
                  >
                    <option value="">-- Choose Table --</option>
                    {tables.map(t => (
                      <option key={t.TableId} value={t.TableId}>
                        {t.TableNumber} (Cap: {t.Capacity})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="h-5 w-5 text-gray-500 absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Pax Number */}
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-zinc-400 ml-1">Pax Number</label>
                <input
                  type={paxFocused ? "number" : "text"}
                  min={1}
                  max={30}
                  value={paxFocused ? formPaxCount.toString() : `${formPaxCount.toString().padStart(2, '0')} persons`}
                  onFocus={() => setPaxFocused(true)}
                  onBlur={() => setPaxFocused(false)}
                  onChange={(e) => {
                    const num = parseInt(e.target.value.replace(/\D/g, ""), 10) || 1;
                    setFormPaxCount(num);
                  }}
                  className="w-full bg-[#2d2d30] border-none rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none placeholder-zinc-650"
                />
              </div>

            </div>

            <div className="grid grid-cols-3 gap-3">

              {/* Reservate Date */}
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-zinc-400 ml-1">Reservate Date</label>
                <input
                  type={dateFocused ? "date" : "text"}
                  value={dateFocused ? formDate : getFormattedDateStr(formDate)}
                  onFocus={() => setDateFocused(true)}
                  onBlur={() => setDateFocused(false)}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full bg-[#2d2d30] border-none rounded-2xl px-3.5 py-3.5 text-white text-xs focus:outline-none cursor-pointer"
                />
              </div>

              {/* Start Time */}
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-zinc-400 ml-1">Start Time</label>
                <input
                  type={timeFocused ? "time" : "text"}
                  value={timeFocused ? formStartTime : getFormattedTimeStr(formStartTime)}
                  onFocus={() => setTimeFocused(true)}
                  onBlur={() => setTimeFocused(false)}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormStartTime(val);
                    // Automatically set end time to start time + 2 hours
                    if (val) {
                      const [h, m] = val.split(":").map(Number);
                      if (!isNaN(h)) {
                        const endH = (h + 2) % 24;
                        const endM = isNaN(m) ? 0 : m;
                        setFormEndTime(`${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`);
                      }
                    }
                  }}
                  className="w-full bg-[#2d2d30] border-none rounded-2xl px-3.5 py-3.5 text-white text-xs focus:outline-none cursor-pointer"
                />
              </div>

              {/* End Time */}
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-zinc-400 ml-1">End Time</label>
                <input
                  type={timeEndFocused ? "time" : "text"}
                  value={timeEndFocused ? formEndTime : getFormattedTimeStr(formEndTime)}
                  onFocus={() => setTimeEndFocused(true)}
                  onBlur={() => setTimeEndFocused(false)}
                  onChange={(e) => setFormEndTime(e.target.value)}
                  className="w-full bg-[#2d2d30] border-none rounded-2xl px-3.5 py-3.5 text-white text-xs focus:outline-none cursor-pointer"
                />
              </div>

            </div>

            <div className="grid grid-cols-2 gap-4">

              {/* Deposit Fee */}
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-zinc-400 ml-1">Deposit Fee</label>
                <input
                  type={depositFocused ? "number" : "text"}
                  value={depositFocused ? formDeposit.toString() : `${formDeposit.toString().padStart(2, '0')} . 00 $`}
                  onFocus={() => setDepositFocused(true)}
                  onBlur={() => setDepositFocused(false)}
                  onChange={(e) => {
                    const num = parseInt(e.target.value.replace(/\D/g, ""), 10) || 0;
                    setFormDeposit(num);
                  }}
                  className="w-full bg-[#2d2d30] border-none rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none"
                />
              </div>

              {/* Status Select with Pink Checked Accent */}
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-zinc-400 ml-1">Status</label>
                <div className="relative">
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full bg-[#2d2d30] border-none rounded-2xl px-5 py-3.5 text-[#f4c2d7] font-semibold text-sm appearance-none focus:outline-none pr-12 cursor-pointer"
                  >
                    <option value="Pending" className="text-white bg-zinc-900 font-semibold">Pending</option>
                    <option value="Confirmed" className="text-white bg-zinc-900 font-semibold">Confirmed</option>
                    <option value="Active" className="text-white bg-zinc-900 font-semibold">Active</option>
                    <option value="Completed" className="text-white bg-zinc-900 font-semibold">Completed</option>
                    <option value="Cancelled" className="text-white bg-zinc-900 font-semibold">Cancelled</option>
                  </select>
                  <Check className="h-4.5 w-4.5 text-[#f4c2d7] absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[3.5px]" />
                </div>
              </div>

            </div>

          </div>

          {/* SECTION 2: Customer Details */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800/50 pb-2">
              <h4 className="text-base font-bold text-white tracking-wide">
                Customer Details
              </h4>

              <div className="relative">
                <select
                  value={formCustomerId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setFormCustomerId(cid);
                    const selectedCust = customers.find(c => c.CustomerId?.toString() === cid);
                    if (selectedCust) {
                      setNewCustomerTitle(selectedCust.Title || "Mr");
                      setNewCustomerLastName(selectedCust.LastName || "");
                      setNewCustomerFirstName(selectedCust.FirstName || "");
                      setNewCustomerPhone(selectedCust.PhoneNumber || "");
                      setNewCustomerEmail(selectedCust.Email || "");
                    }
                  }}
                  className="bg-transparent border-none text-[10px] uppercase font-bold text-[#f4c2d7] hover:underline focus:outline-none appearance-none pr-4 cursor-pointer"
                >
                  <option value="" className="bg-zinc-900 text-white">Link Guest...</option>
                  {customers.map(c => (
                    <option key={c.CustomerId} value={c.CustomerId} className="bg-zinc-900 text-white">
                      {c.FirstName} {c.LastName}
                    </option>
                  ))}
                </select>
                <ChevronDown className="h-3 w-3 text-[#f4c2d7] absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-zinc-400 ml-1">Title</label>
              <div className="relative">
                <select
                  value={newCustomerTitle}
                  onChange={(e) => setNewCustomerTitle(e.target.value)}
                  className="w-full bg-[#2d2d30] border-none rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none appearance-none pr-10 cursor-pointer"
                >
                  <option value="Mr">Mr</option>
                  <option value="Ms">Ms</option>
                  <option value="Mrs">Mrs</option>
                  <option value="Dr">Dr</option>
                </select>
                <ChevronDown className="h-5 w-5 text-gray-500 absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-zinc-400 ml-1">Full Name</label>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Last Name"
                  value={newCustomerLastName}
                  onChange={(e) => setNewCustomerLastName(e.target.value)}
                  className="w-full bg-[#2d2d30] border-none rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none placeholder-zinc-650"
                />
                <input
                  type="text"
                  placeholder="First Name"
                  value={newCustomerFirstName}
                  onChange={(e) => setNewCustomerFirstName(e.target.value)}
                  className="w-full bg-[#2d2d30] border-none rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none placeholder-zinc-650"
                />
              </div>
            </div>

            {/* Phone & Email */}
            <div className="grid grid-cols-2 gap-4">

              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-zinc-400 ml-1">Phone Number</label>
                <input
                  type="tel"
                  pattern="[0-9\-\+\s\(\)]*"
                  maxLength={15}
                  placeholder="+1 (123) 123 4654"
                  value={newCustomerPhone}
                  onChange={(e) => setNewCustomerPhone(e.target.value.replace(/[a-zA-Z]/g, ''))}
                  className="w-full bg-[#2d2d30] border-none rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none placeholder-zinc-650"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-zinc-400 ml-1">Email Address</label>
                <input
                  type="email"
                  placeholder="watsonjoyce112@gmail.com"
                  value={newCustomerEmail}
                  onChange={(e) => setNewCustomerEmail(e.target.value)}
                  className="w-full bg-[#2d2d30] border-none rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none placeholder-zinc-650"
                />
              </div>

            </div>

          </div>

          {/* SECTION 3: Additional Information */}
          <div className="space-y-4">
            <h4 className="text-base font-bold text-white tracking-wide border-b border-zinc-800/50 pb-2">
              Additional Information
            </h4>

            <div className="bg-[#212124]/40 p-4 rounded-3xl border border-zinc-800/50 space-y-4">

              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#f4c2d7] flex items-center justify-center text-zinc-950">
                    <UserRound className="h-5 w-5" />
                  </div>
                  <span className="text-sm text-zinc-400 font-bold">Customer ID</span>
                </div>
                <span className="text-sm font-bold text-white tracking-wider">
                  #{formCustomerId ? `1000${formCustomerId}` : '12354564'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-t border-zinc-800/40 pt-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#f4c2d7] flex items-center justify-center text-zinc-950">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <span className="text-sm text-zinc-400 font-bold">Payment Method</span>
                </div>

                <div className="relative">
                  <select
                    value={formPaymentMethodId}
                    onChange={(e) => setFormPaymentMethodId(e.target.value)}
                    className="bg-transparent border-none text-gray-300 font-bold text-sm focus:outline-none appearance-none pr-6 cursor-pointer hover:text-white"
                  >
                    {paymentMethods.map(pm => (
                      <option key={pm.PaymentMethodId} value={pm.PaymentMethodId} className="bg-zinc-900 text-white">
                        {pm.PaymentMethodName}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                </div>
              </div>

              {isCard && (
                <div className="flex items-center justify-between py-1 border-t border-zinc-800/40 pt-4 animate-fade-in">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#f4c2d7] flex items-center justify-center text-zinc-950">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <span className="text-sm text-zinc-400 font-bold">Card Number</span>
                  </div>
                  <input
                    type="text"
                    placeholder="**** **** **** ****"
                    maxLength={19}
                    value={formCardNumber}
                    onChange={(e) => setFormCardNumber(e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim())}
                    className="bg-transparent border-none text-right text-gray-300 font-bold text-sm focus:outline-none placeholder-zinc-600 w-48 hover:text-white focus:text-white"
                  />
                </div>
              )}

              {isUPI && formDeposit > 0 && (
                <div className="flex flex-col items-center justify-center py-6 border-t border-zinc-800/40 mt-2 animate-fade-in">
                  <span className="text-xs uppercase font-bold text-zinc-400 mb-4 tracking-wider">Scan to Pay Deposit</span>
                  <div className="p-3 bg-white rounded-2xl shadow-[0_0_20px_rgba(244,194,215,0.1)]">
                    <QRCodeSVG 
                      value={`upi://pay?pa=test_pos_merchant_12345@ybl&pn=Arth&am=${formDeposit}&cu=INR`} 
                      size={140} 
                      level="M" 
                      includeMargin={false} 
                    />
                  </div>
                  <span className="text-lg font-black text-[#f4c2d7] mt-4 tracking-wide">{formDeposit.toFixed(2)} $</span>
                </div>
              )}

            </div>

          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase font-bold text-zinc-400 ml-1">Customer Note</label>
            <textarea
              rows={2}
              placeholder="Preferences, allergies, or special requests..."
              value={formNote}
              onChange={(e) => setFormNote(e.target.value)}
              className="w-full bg-[#2d2d30] border-none rounded-2xl px-5 py-3 text-white placeholder-zinc-650 focus:outline-none text-sm"
            />
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-zinc-800/40 mt-auto">
            {editingReservation ? (
              <button
                type="button"
                onClick={() => onDelete(editingReservation)}
                className="flex items-center gap-2 px-5 py-3.5 bg-red-950/40 text-red-400 hover:bg-red-950/70 border border-red-500/20 rounded-2xl transition-all font-bold text-sm cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>Cancel Reservation</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-3 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="text-sm font-bold text-gray-400 hover:text-white transition-all mr-4 underline cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#f4c2d7] hover:bg-[#f4c2d7]/90 text-zinc-950 font-bold px-8 py-3.5 rounded-2xl shadow-lg transition-all text-sm active:scale-95 cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>

        </form>

      </div>
    </>
  );
}
