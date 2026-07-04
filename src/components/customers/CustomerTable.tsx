"use client";

import { CustomerMasterResponse } from "@/types/api";
import { Avatar } from "@/components/ui/Avatar";
import { Eye, PlusCircle } from "lucide-react";

interface CustomerTableProps {
  customers: CustomerMasterResponse[];
  onViewWallet: (customer: CustomerMasterResponse) => void;
  onTopUp: (customer: CustomerMasterResponse) => void;
}

export function CustomerTable({ customers, onViewWallet, onTopUp }: CustomerTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-separate border-spacing-y-2">
        <thead>
          <tr className="text-gray-400 text-sm font-medium">
            <th className="px-6 py-2 font-medium">ID</th>
            <th className="px-6 py-2 font-medium">Customer Info</th>
            <th className="px-6 py-2 font-medium">Phone</th>
            <th className="px-6 py-2 font-medium">Email</th>
            <th className="px-6 py-2 text-right font-medium">Wallet Actions</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {customers.map((customer, index) => (
            <tr key={`${customer.PublicId}-${index}`} className="bg-[#1A1A1A] hover:bg-[#222222] transition-colors group">
              <td className="px-6 py-4 rounded-l-2xl text-gray-400">{index + 1}</td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <Avatar 
                    fallback={(customer.FirstName?.[0] || "") + (customer.LastName?.[0] || "") || "C"} 
                    className="h-10 w-10 ring-1 ring-white/10" 
                  />
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-200">{customer.FirstName} {customer.LastName}</span>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-gray-400">{customer.PhoneNumber}</td>
              <td className="px-6 py-4 text-gray-400">{customer.Email || "-"}</td>
              <td className="px-6 py-4 text-right rounded-r-2xl">
                <div className="flex items-center justify-end gap-3">
                  <button onClick={() => onTopUp(customer)} className="text-[#F4B5D1] hover:text-[#F4B5D1]/80 transition-colors" title="Top Up Wallet">
                    <div className="bg-[#262626] px-3 py-2 rounded-lg flex items-center gap-2">
                      <PlusCircle className="h-4 w-4" />
                      <span>Top Up</span>
                    </div>
                  </button>
                  <button onClick={() => onViewWallet(customer)} className="text-gray-400 hover:text-white transition-colors" title="View Passbook">
                    <div className="bg-[#262626] p-2 rounded-lg flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      <span>Passbook</span>
                    </div>
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {customers.length === 0 && (
            <tr>
              <td colSpan={5} className="px-6 py-8 text-center text-gray-400 bg-[#1A1A1A] rounded-2xl">
                No customers found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
