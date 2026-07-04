"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { StaffTable } from "@/components/staff/StaffTable";
import { StaffTabs } from "@/components/staff/StaffTabs";
import { Button } from "@/components/ui/Button";
import { ChevronDown } from "lucide-react";
import { staffService } from "@/services/staff-service";
import { StaffResponse, AttendanceResponse } from "@/types/api";
import { AttendanceTable } from "@/components/staff/AttendanceTable";
import { cn } from "@/lib/utils";
import { attendanceService } from "@/services/attendance-service";

export default function StaffPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('management');
  
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setSortBy(tab === 'management' ? 'FullName' : 'LogDate');
    setSortOrder(tab === 'management' ? 'ASC' : 'DESC');
  };
  const [staff, setStaff] = useState<StaffResponse[]>([]);
  const [attendance, setAttendance] = useState<AttendanceResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('FullName');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [attendanceFilter, setAttendanceFilter] = useState('All');

  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([]);

  const fetchStaff = async () => {
    try {
      const data = await staffService.getStaff("", sortBy, sortOrder);
      if (Array.isArray(data)) {
        setStaff(data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleBulkDelete = async () => {
    if (confirm(`Are you sure you want to delete ${selectedStaffIds.length} staff member(s)?`)) {
      try {
        await staffService.bulkDeleteStaff(selectedStaffIds);
        setSelectedStaffIds([]);
        await fetchStaff();
      } catch (error) {
        console.error("Bulk delete failed", error);
        alert("Failed to delete selected staff");
      }
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (activeTab === 'management') {
          await fetchStaff();
        } else {
          const data = await attendanceService.getAttendance("", "", 1, 100, sortBy, sortOrder);
          if (Array.isArray(data)) {
            setAttendance(data);
          }
        }
      } catch (error) {
        console.error("Failed to fetch data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab, sortBy, sortOrder]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="Staff Management" />
      
      <div className="p-5 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-100">Staff ({staff.length})</h1>
          
          <div className="flex items-center gap-4">
            {selectedStaffIds.length > 0 && activeTab === 'management' && (
              <Button 
                className="bg-red-500/20 text-red-500 hover:bg-red-500/30 px-6 py-3 rounded-xl font-bold text-base transition-colors"
                onClick={handleBulkDelete}
              >
                Delete Selected ({selectedStaffIds.length})
              </Button>
            )}
            <Button 
              className="bg-[#F4B5D1] text-black px-6 py-3 rounded-xl font-bold text-base hover:opacity-90"
              onClick={() => router.push("/staff/add-staff")}
            >
              Add Staff
            </Button>
            <div className="relative">
              <button 
                onClick={() => setShowSortDropdown(!showSortDropdown)}
                className="bg-[#262626] text-gray-400 border-none rounded-xl px-6 py-3 pr-12 font-medium flex items-center gap-2 transition-colors hover:bg-[#333333]"
              >
                Sort by: <span className="text-gray-100">{sortBy === 'FullName' || sortBy === 'StaffName' ? 'Name' : sortBy === 'LogDate' ? 'Date' : sortBy}</span>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4" />
              </button>

              {showSortDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-[#1E1E1E] border border-white/5 rounded-xl shadow-2xl z-50 overflow-hidden">
                  {(activeTab === 'management' ? [
                    { label: 'Name (A-Z)', field: 'FullName', order: 'ASC' },
                    { label: 'Name (Z-A)', field: 'FullName', order: 'DESC' },
                    { label: 'Salary (High-Low)', field: 'Salary', order: 'DESC' },
                    { label: 'Salary (Low-High)', field: 'Salary', order: 'ASC' },
                    { label: 'Newest First', field: 'CreatedAt', order: 'DESC' },
                  ] : [
                    { label: 'Date (Newest)', field: 'LogDate', order: 'DESC' },
                    { label: 'Date (Oldest)', field: 'LogDate', order: 'ASC' },
                    { label: 'Name (A-Z)', field: 'StaffName', order: 'ASC' },
                    { label: 'Name (Z-A)', field: 'StaffName', order: 'DESC' },
                    { label: 'Status (A-Z)', field: 'AttendanceStatus', order: 'ASC' },
                    { label: 'Status (Z-A)', field: 'AttendanceStatus', order: 'DESC' },
                  ]).map((option) => (
                    <button
                      key={`${option.field}-${option.order}`}
                      onClick={() => {
                        setSortBy(option.field);
                        setSortOrder(option.order);
                        setShowSortDropdown(false);
                      }}
                      className="w-full text-left px-4 py-3 text-sm text-gray-400 hover:bg-[#262626] hover:text-gray-100 transition-colors"
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <StaffTabs activeTab={activeTab} setActiveTab={handleTabChange} />

        {activeTab === 'management' ? (
          <StaffTable 
            staff={staff} 
            selectedIds={selectedStaffIds}
            onSelectionChange={setSelectedStaffIds}
            onView={(member) => router.push(`/staff/view-staff/${member.PublicId}`)}
            onEdit={(member) => router.push(`/staff/edit-staff/${member.PublicId}`)}
            onDelete={async (member) => {
              if (confirm("Are you sure you want to delete this staff member?")) {
                await staffService.deleteStaff(member.PublicId);
                await fetchStaff();
              }
            }}
          />
        ) : (
          <div className="space-y-6">
            {/* Attendance Status Filters */}
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
              {['All', 'Present', 'Absent', 'Half Shift', 'Leave'].map((status) => (
                <button
                  key={status}
                  onClick={() => setAttendanceFilter(status)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                    attendanceFilter === status 
                      ? "bg-[#F4B5D1] text-black shadow-lg shadow-[#F4B5D1]/20" 
                      : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                  )}
                >
                  {status}
                </button>
              ))}
            </div>

            <AttendanceTable 
              attendance={attendance.filter(a => attendanceFilter === 'All' || a.AttendanceStatus === attendanceFilter)} 
              onUpdateStatus={(staffId, status) => {
                setAttendance(prev => prev.map(a => a.StaffID === staffId ? { ...a, AttendanceStatus: status as any } : a));
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
