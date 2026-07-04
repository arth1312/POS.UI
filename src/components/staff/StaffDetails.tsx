"use client";

import { useState } from "react";
import { StaffResponse } from "@/types/api";
import { ChevronLeft } from "lucide-react";

interface StaffDetailsProps {
  staff: StaffResponse;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function StaffDetails({ staff, onBack, onEdit, onDelete }: StaffDetailsProps) {
  const [imageError, setImageError] = useState(false);
  
  const profileImageUrl = staff.ProfileImage?.startsWith("data:") 
    ? staff.ProfileImage 
    : staff.ProfileImage 
      ? `http://localhost:5281/uploads/Staff/${staff.ProfileImage}` 
      : undefined;

  return (
    <div className="min-h-screen text-white animate-in fade-in duration-500 max-w-[1700px] mx-auto px-5 pt-12">
      {/* Top Navigation */}
      <div className="flex items-center gap-4 mb-12">
        <button 
          onClick={onBack}
          className="p-2.5 rounded-full bg-[#1A1A1A] hover:bg-[#262626] transition-colors"
        >
          <ChevronLeft className="h-6 w-6 text-gray-400" />
        </button>
        <h1 className="text-3xl font-semibold text-white">{staff.FullName}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* Left Section: Profile Image & Actions */}
        <div className="lg:col-span-4 space-y-10 max-w-[400px]">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Profile Image</h2>
            <div className="aspect-square rounded-[32px] overflow-hidden bg-[#1A1A1A] border border-white/5 flex items-center justify-center">
              {profileImageUrl && !imageError ? (
                <img 
                  src={profileImageUrl} 
                  alt={staff.FullName} 
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-7xl font-bold text-[#F4B5D1]/10 bg-[#1A1A1A]">
                  {staff.FullName?.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <button className="text-[#F4B5D1] hover:underline text-sm font-medium block">
              Change Profile Picture
            </button>
          </div>

          <div className="space-y-4 pt-4">
            <button 
              onClick={onEdit}
              className="w-full py-4.5 rounded-2xl font-bold text-lg bg-[#F4B5D1] text-black hover:opacity-90 transition-opacity"
            >
              Edit profile
            </button>
            <button 
              onClick={onDelete}
              className="w-full py-4.5 rounded-2xl font-bold text-lg bg-transparent border-2 border-[#F4B5D1] text-[#F4B5D1] hover:bg-[#F4B5D1]/10 transition-colors"
            >
              Delete profile
            </button>
          </div>
        </div>

        {/* Right Section: Detailed Info */}
        <div className="lg:col-span-8 space-y-12">
          {/* Employee Personal Details Card */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Employee Personal Details</h2>
            <div className="bg-[#1A1A1A] rounded-[32px] p-10 border border-white/5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                <DetailRow label="Full Name" value={staff.FullName} />
                <DetailRow label="Email" value={staff.Email} />
                <DetailRow label="Phone number" value={staff.PhoneNumber} />
                <DetailRow 
                  label="Date of birth" 
                  value={staff.DateOfBirth ? new Date(staff.DateOfBirth).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  }).replace(/ /g, '-') : "N/A"} 
                />
                <div className="md:col-span-2">
                  <DetailRow label="Address" value={staff.Address} />
                </div>
              </div>
            </div>
          </div>

          {/* Employee Job Details Card */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Employee Job Details</h2>
            <div className="bg-[#1A1A1A] rounded-[32px] p-10 border border-white/5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                <DetailRow label="Role" value={staff.RoleName || "Manager"} />
                <DetailRow label="Salary" value={`$${staff.Salary?.toFixed(2)}`} />
                <DetailRow label="Shift start timing" value={staff.ShiftStartTime || "9am"} />
                <DetailRow label="Shift end timing" value={staff.ShiftEndTime || "6pm"} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value?: string | number }) {
  return (
    <div className="space-y-1.5">
      <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">{label}</p>
      <p className="text-lg font-medium text-white">{value || "—"}</p>
    </div>
  );
}
