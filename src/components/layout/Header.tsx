"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Bell, Wallet } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { appUserService } from "@/services/app-user-service";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { AppUser } from "@/types/app-user";


import { notificationService } from "@/services/notification-service";

interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
}

export function Header({ title, subtitle, onBack }: HeaderProps) {
  const router = useRouter();
  const [user, setUser] = useState<AppUser | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    if (!user) return;

    const fetchUnreadCount = async () => {
      try {
        const res = await notificationService.getUnreadCount(user.Id);
        if (res.Success && res.Data) {
          // The API returns unread_count due to JsonPropertyName attribute in C#
          setUnreadCount((res.Data as any).unread_count ?? res.Data.UnreadCount ?? 0);
        }
      } catch (error) {
        console.error("Error fetching unread count", error);
      }
    };

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 1000); // Poll every 1 seconds

    return () => clearInterval(interval);
  }, [user]);

  const fetchUserData = async () => {
    try {
      const usersRes = await appUserService.getAllUsers();
      if (usersRes.Success && usersRes.Data && usersRes.Data.length > 0) {
        // Find the user we are testing with (ID 2 or first user)
        const demoUser = usersRes.Data.find(u => u.Id === 2) || usersRes.Data[0];
        const res = await appUserService.getUserProfile(demoUser.Id);
        if (res.Success && res.Data) {
          setUser(res.Data);
        }
      }
    } catch (error) {
      console.error("Error fetching user for header", error);
    }
  };

  const getFallback = () => {
    if (!user?.FullName) return "ME";
    return user.FullName.substring(0, 2).toUpperCase();
  };

  const getProfileImage = () => {
    if (!user?.ProfileImage) return undefined;
    if (user.ProfileImage.startsWith('http')) return user.ProfileImage;
    return `${API_IMAGE_BASE}${user.ProfileImage.startsWith('/') || user.ProfileImage.startsWith('\\') ? '' : '/'}${user.ProfileImage.replace(/\\/g, '/')}`;
  };

  return (
    <header className="flex h-20 w-full items-center justify-between px-8 bg-transparent">
      <div className="flex items-center gap-4">
        <Button 
          variant="secondary" 
          size="icon" 
          onClick={onBack || (() => router.back())}
          className="rounded-full h-10 w-10 bg-secondary/50 border-none"
        >
          <ArrowLeft className="h-5 w-5 text-gray-400" />
        </Button>
        <div className="flex flex-col">
          <h2 className="text-xl font-semibold text-foreground">{title}</h2>
          {subtitle && <span className="text-sm text-gray-400 mt-1">{subtitle}</span>}
        </div>
      </div>



      <div className="flex items-center gap-3">
        <Link href="/customers" className="cursor-pointer hover:opacity-80 transition-opacity">
          <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-full hover:bg-secondary/50">
            <Wallet className="h-5 w-5 text-gray-400" />
          </Button>
        </Link>

        <Link href="/notification" className="cursor-pointer hover:opacity-80 transition-opacity">
          <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-full hover:bg-secondary/50">
            <Bell className="h-5 w-5 text-gray-400" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white border border-background">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Button>
        </Link>

        <Link href="/profile" className="cursor-pointer hover:opacity-80 transition-opacity">
          <Avatar 
            src={getProfileImage()}
            fallback={getFallback()} 
            className="h-10 w-10 border-2 border-primary/20" 
          />
        </Link>
      </div>
    </header>
  );
}
