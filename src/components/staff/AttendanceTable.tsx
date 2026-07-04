"use client";

import { useState } from "react";
import { AttendanceResponse } from "@/types/api";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Pencil } from "lucide-react";
import { attendanceService } from "@/services/attendance-service";

interface AttendanceTableProps {
  attendance: AttendanceResponse[];
  onUpdateStatus?: (staffId: number, status: string) => void;
}

export function AttendanceTable({ attendance, onUpdateStatus }: AttendanceTableProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(attendance.map(a => a.StaffID!));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const allSelected = attendance.length > 0 && selectedIds.length === attendance.length;

  const handleStatusUpdate = async (record: AttendanceResponse, status: string) => {
    try {
      if (!status) {
        // Just clear the status locally to show the selection buttons again
        onUpdateStatus?.(record.StaffID!, status);
        return;
      }

      const now = new Date();
      const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0] + 'T00:00:00';
      
      await attendanceService.editAttendance({
        PublicId: record.PublicId || "00000000-0000-0000-0000-000000000000",
        Attendance: { 
          PublicId: record.PublicId || "00000000-0000-0000-0000-000000000000",
          StaffID: record.StaffID,
          LogDate: localDate as any,
          AttendanceStatus: status as any 
        }
      });
      onUpdateStatus?.(record.StaffID!, status);
    } catch (error: any) {
      console.error("Detailed Update Error:", error);
      alert(`Update Failed: ${error.message || "Unknown error"}`);
    }
  };

  const statusColors: Record<string, string> = {
    Present: "bg-[#F4B5D1] text-black",
    Absent: "bg-[#F4D185] text-black",
    "Half Shift": "bg-[#85E1F4] text-black",
    Leave: "bg-[#F48585] text-black",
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
            <th className="px-6 py-2 font-medium">Date</th>
            <th className="px-6 py-2 font-medium">Timings</th>
            <th className="px-6 py-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {attendance.map((record, index) => (
            <tr key={`${record.StaffID}-${index}`} className="bg-[#1A1A1A] hover:bg-[#222222] transition-colors">
              <td className="px-6 py-4 rounded-l-2xl">
                <input 
                  type="checkbox" 
                  checked={selectedIds.includes(record.StaffID!)}
                  onChange={() => handleSelectOne(record.StaffID!)}
                  className="rounded border-gray-600 bg-transparent" 
                />
              </td>
              <td className="px-6 py-4 text-gray-400">#{101 + index}</td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <Avatar 
                    src={record.ProfileImage?.startsWith("data:") ? record.ProfileImage : record.ProfileImage ? `http://localhost:5281/uploads/Staff/${record.ProfileImage}` : undefined} 
                    fallback={record.StaffName?.substring(0, 2).toUpperCase() || "S"} 
                    className="h-10 w-10 ring-1 ring-white/10" 
                  />
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-200">{record.StaffName || `Staff #${101 + index}`}</span>
                    <span className="text-[10px] text-primary/80 font-medium uppercase">{record.RoleName || "Employee"}</span>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-gray-400">
                {record.LogDate ? new Date(record.LogDate).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric'
                }).replace(/ /g, '-') : "N/A"}
              </td>
              <td className="px-6 py-4 text-gray-400">{record.ShiftStartTime} to {record.ShiftEndTime}</td>
              <td className="px-6 py-4 rounded-r-2xl">
                {record.AttendanceStatus ? (
                  <div className="flex justify-end">
                    <button 
                      onClick={() => handleStatusUpdate(record, "")}
                      className="flex items-center gap-2 bg-[#262626] hover:bg-[#333333] px-4 py-1.5 rounded-lg border border-white/5 transition-colors group"
                    >
                      <span className="font-medium text-gray-300">{record.AttendanceStatus}</span>
                      <Pencil className="h-3 w-3 text-gray-500 group-hover:text-white transition-colors" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    {['Present', 'Absent', 'Half Shift', 'Leave'].map((status) => (
                      <button
                        key={status}
                        onClick={() => handleStatusUpdate(record, status)}
                        className={cn(
                          "px-4 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all hover:scale-105 active:scale-95",
                          statusColors[status]
                        )}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
