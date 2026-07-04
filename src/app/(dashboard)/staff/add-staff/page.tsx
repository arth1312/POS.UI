"use client";

import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { AddStaffModal } from "@/components/staff/AddStaffModal";

export default function AddStaffPage() {
  const router = useRouter();

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="Add New Staff" />
      <div className="p-6">
        <AddStaffModal 
          isOpen={true} 
          onClose={() => router.push("/staff")} 
          onSuccess={() => router.push("/staff")}
        />
      </div>
    </div>
  );
}
