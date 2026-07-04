"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { toast } from "react-hot-toast";
import {
  LayoutDashboard,
  Users,
  Package,
  ClipboardList,
  Settings,
  LogOut,
  UtensilsCrossed,
  FileText,
  CalendarDays,
  Menu as MenuIcon,
  ChefHat,
  Truck,
  Star,
  Armchair,
  Boxes,
  ShelvingUnit,
  LucideShelvingUnit,
  Layers
} from "lucide-react";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: MenuIcon, label: "Menu", href: "/menu" },
  { icon: Package, label: "Product", href: "/product" },
  { icon: Layers, label: "Raw Material", href: "/rawmaterial" },
  { icon: Boxes, label: "Combos", href: "/combos" },
  { icon: Users, label: "Staff", href: "/staff" },
  { icon: LucideShelvingUnit, label: "Inventory", href: "/inventory" },
  { icon: FileText, label: "Reports", href: "/reports" },
  { icon: Star, label: "Feedback", href: "/feedback" },
  { icon: UtensilsCrossed, label: "Order", href: "/orders" },
  { icon: ChefHat, label: "Kitchen", href: "/kitchen" },
  { icon: Truck, label: "Delivery", href: "/delivery" },
  { icon: Armchair, label: "Tables", href: "/tables" },
  { icon: CalendarDays, label: "Reservation", href: "/reservations" },
  { icon: Settings, label: "Settings", href: "/settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    toast.success("Logged out successfully");
    router.push("/");
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-24 bg-[#1a1a1c] border-r border-border flex flex-col items-center py-8 rounded-r-[40px]">
      <div className="mb-8 mt-4 text-center shrink-0">
        <h1 className="text-base font-bold tracking-widest uppercase">
          <span className="text-white">COSY</span><span className="text-primary">POS</span>
        </h1>
      </div>

      <nav className="flex-1 w-full space-y-2 px-2 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pb-4 flex flex-col items-center">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 w-[76px] h-[76px] shrink-0 rounded-2xl transition-all",
                isActive
                  ? "bg-primary text-black font-semibold shadow-lg shadow-primary/20"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className="h-6 w-6" />
              <span className="text-[11px] font-medium text-center leading-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-2 w-full pt-4 pb-2 bg-[#1a1a1c] shrink-0 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="flex flex-col items-center justify-center gap-1.5 w-[76px] h-[76px] mx-auto text-gray-400 hover:text-red-400 transition-all rounded-2xl hover:bg-white/5"
        >
          <LogOut className="h-6 w-6" />
          <span className="text-[11px] font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
