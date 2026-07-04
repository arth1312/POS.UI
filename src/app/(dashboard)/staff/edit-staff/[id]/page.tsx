"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { AddStaffModal } from "@/components/staff/AddStaffModal";
import { staffService } from "@/services/staff-service";
import { StaffResponse } from "@/types/api";

export default function EditStaffPage() {
  const { id } = useParams();
  const router = useRouter();
  const [staff, setStaff] = useState<StaffResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStaff = async () => {
      try {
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
      <Header title="Edit Staff" />
      <div className="p-6">
        <AddStaffModal 
          isOpen={true} 
          staff={staff}
          onClose={() => router.push("/staff")} 
          onSuccess={() => router.push("/staff")}
        />
      </div>
    </div>
  );
}
