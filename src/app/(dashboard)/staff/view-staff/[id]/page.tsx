"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { StaffDetails } from "@/components/staff/StaffDetails";
import { staffService } from "@/services/staff-service";
import { StaffResponse } from "@/types/api";

export default function ViewStaffPage() {
  const { id } = useParams();
  const router = useRouter();
  const [staff, setStaff] = useState<StaffResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        // Assume id is PublicId
        const response = await staffService.getStaffByIdAsync(id as string);
        if (response.Success && response.Data) {
          setStaff(response.Data);
        } else {
          alert("Staff not found");
          router.push("/staff");
        }
      } catch (error) {
        console.error(error);
        router.push("/staff");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchStaff();
  }, [id, router]);

  if (loading) return <div className="p-6 text-white">Loading...</div>;
  if (!staff) return null;

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="Staff Details" />
      <div className="p-6">
        <StaffDetails 
          staff={staff} 
          onBack={() => router.push("/staff")}
          onEdit={() => router.push(`/staff/edit-staff/${id}`)}
          onDelete={async () => {
            if (confirm("Are you sure you want to delete this staff member?")) {
              await staffService.deleteStaff(staff.PublicId);
              router.push("/staff");
            }
          }}
        />
      </div>
    </div>
  );
}
