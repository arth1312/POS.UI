import React from "react";
import { Toaster } from "react-hot-toast";

export default function MenuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans overflow-x-hidden selection:bg-primary/30">
      <Toaster position="top-center" />
      {children}
    </div>
  );
}
