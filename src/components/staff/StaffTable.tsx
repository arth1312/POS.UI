"use client";

import { useState } from "react";
import { StaffResponse } from "@/types/api";
import { Avatar } from "@/components/ui/Avatar";
import { Eye, Pencil, Trash2 } from "lucide-react";

interface StaffTableProps {
  staff: StaffResponse[];
  onView: (member: StaffResponse) => void;
  onEdit: (member: StaffResponse) => void;
  onDelete?: (member: StaffResponse) => void;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
}

export function StaffTable({ staff, onView, onEdit, onDelete, selectedIds = [], onSelectionChange }: StaffTableProps) {
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      onSelectionChange?.(staff.map(member => member.PublicId));
    } else {
      onSelectionChange?.([]);
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange?.(selectedIds.filter(x => x !== id));
    } else {
      onSelectionChange?.([...selectedIds, id]);
    }
  };

  const allSelected = staff.length > 0 && selectedIds.length === staff.length;

  // Function to calculate age from DateOfBirth
  const calculateAge = (dob?: string) => {
    if (!dob) return "N/A";
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} yr`;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-separate border-spacing-y-2">
        <thead>
          <tr className="text-gray-400 text-sm font-medium">
            <th className="px-6 py-2 w-10">
              <input 
                type="checkbox" 
                checked={allSelected}
                onChange={handleSelectAll}
                className="rounded border-gray-600 bg-transparent" 
              />
            </th>
            <th className="px-6 py-2 font-medium">ID</th>
            <th className="px-6 py-2 font-medium">Name</th>
            <th className="px-6 py-2 font-medium">Email</th>
            <th className="px-6 py-2 font-medium">Phone</th>
            <th className="px-6 py-2 font-medium">Age</th>
            <th className="px-6 py-2 font-medium">Salary</th>
            <th className="px-6 py-2 font-medium">Timings</th>
            <th className="px-6 py-2 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {staff.map((member, index) => (
            <tr key={`${member.PublicId}-${index}`} className="bg-[#1A1A1A] hover:bg-[#222222] transition-colors group">
              <td className="px-6 py-4 rounded-l-2xl">
                <input 
                  type="checkbox" 
                  checked={selectedIds.includes(member.PublicId)}
                  onChange={() => handleSelectOne(member.PublicId)}
                  className="rounded border-gray-600 bg-transparent" 
                />
              </td>
              <td className="px-6 py-4 text-gray-400">#{101 + index}</td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <Avatar 
                    src={member.ProfileImage?.startsWith("data:") ? member.ProfileImage : member.ProfileImage ? `http://localhost:5281/uploads/Staff/${member.ProfileImage}` : undefined} 
                    fallback={member.FullName?.substring(0, 2).toUpperCase() || "S"} 
                    className="h-10 w-10 ring-1 ring-white/10" 
                  />
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-200">{member.FullName}</span>
                    <span className="text-[10px] text-[#F4B5D1] font-bold uppercase tracking-wider">{member.RoleName || "Employee"}</span>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-gray-400">{member.Email}</td>
              <td className="px-6 py-4 text-gray-400">{member.PhoneNumber}</td>
              <td className="px-6 py-4 text-gray-400">{calculateAge(member.DateOfBirth)}</td>
              <td className="px-6 py-4 text-gray-200 font-medium">${member.Salary?.toFixed(2)}</td>
              <td className="px-6 py-4 text-gray-400">{member.ShiftStartTime} to {member.ShiftEndTime}</td>
              <td className="px-6 py-4 text-right rounded-r-2xl">
                <div className="flex items-center justify-end gap-3">
                  <button onClick={() => onView(member)} className="text-gray-400 hover:text-white transition-colors">
                    <div className="bg-[#262626] p-2 rounded-lg">
                      <Eye className="h-4 w-4" />
                    </div>
                  </button>
                  <button onClick={() => onEdit(member)} className="text-[#F4B5D1] hover:text-[#F4B5D1]/80 transition-colors">
                    <div className="bg-[#262626] p-2 rounded-lg">
                      <Pencil className="h-4 w-4" />
                    </div>
                  </button>
                  <button onClick={() => onDelete?.(member)} className="text-[#FF4D4D] hover:text-[#FF4D4D]/80 transition-colors">
                    <div className="bg-[#262626] p-2 rounded-lg">
                      <Trash2 className="h-4 w-4" />
                    </div>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
