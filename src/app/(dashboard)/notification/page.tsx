"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { appUserService } from "@/services/app-user-service";
import { notificationService, NotificationDto } from "@/services/notification-service";
import { Button } from "@/components/ui/Button";
import { AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";

export default function NotificationPage() {
  const [userId, setUserId] = useState<number | null>(null);
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [filter, setFilter] = useState<"All" | "Unread">("All");

  useEffect(() => {
    fetchUserId();
  }, []);

  useEffect(() => {
    if (userId) {
      fetchNotifications();
    }
  }, [userId]);

  const fetchUserId = async () => {
    try {
      const usersRes = await appUserService.getAllUsers();
      if (usersRes.Success && usersRes.Data && usersRes.Data.length > 0) {
        // Look for User ID 2 since that's where we inserted the test notification
        const demoUser = usersRes.Data.find(u => u.Id === 2) || usersRes.Data[0];
        setUserId(demoUser.Id);
      }
    } catch (error) {
      console.error("Error fetching user id", error);
    }
  };

  const fetchNotifications = async () => {
    if (!userId) return;
    try {
      const res = await notificationService.getNotifications(userId);
      if (res.Success && res.Data) {
        setNotifications(res.Data);
      }
    } catch (error) {
      console.error("Error fetching notifications", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!userId) return;
    try {
      const res = await notificationService.markAllAsRead(userId);
      if (res.Success) {
        toast.success("All notifications marked as read");
        fetchNotifications();
      } else {
        toast.error(res.Message || "Failed to mark as read");
      }
    } catch (error) {
      toast.error("Error marking all as read");
    }
  };

  const handleCleanup = async () => {
    try {
      // Default to 30 days as per backend
      const res = await notificationService.softDeleteOldNotifications(30);
      if (res.Success) {
        toast.success("Old notifications cleaned up successfully");
        fetchNotifications();
      } else {
        toast.error(res.Message || "Failed to clean up old notifications");
      }
    } catch (error) {
      toast.error("Error cleaning up notifications");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await notificationService.deleteNotification(id);
      if (res.Success) {
        toast.success("Notification deleted");
        fetchNotifications();
      } else {
        toast.error(res.Message || "Failed to delete notification");
      }
    } catch (error) {
      toast.error("Error deleting notification");
    }
  };

  const filteredNotifications = notifications.filter(n => 
    filter === "All" ? true : !n.IsRead
  );
  
  const unreadCount = notifications.filter(n => !n.IsRead).length;

  return (
    <div className="flex flex-col h-full bg-[#121212] text-white">
      <Header title="Notification" subtitle={`You've ${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`} />
      
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-2 bg-[#1A1A1A] p-1 rounded-lg">
            <Button
              variant={filter === "All" ? "primary" : "ghost"}
              className={`px-6 py-2 rounded-md ${filter === "All" ? "bg-pink-300 text-black hover:bg-pink-400" : "text-gray-400 hover:text-white"} transition-colors`}
              onClick={() => setFilter("All")}
            >
              All
            </Button>
            <Button
              variant={filter === "Unread" ? "primary" : "ghost"}
              className={`px-6 py-2 rounded-md ${filter === "Unread" ? "bg-pink-300 text-black hover:bg-pink-400" : "text-gray-400 hover:text-white"} transition-colors`}
              onClick={() => setFilter("Unread")}
            >
              Unread
            </Button>
          </div>
          
          <div className="flex gap-3">
            <Button 
              variant="secondary"
              className="border-gray-700 bg-transparent text-gray-300 hover:bg-gray-800 hover:text-white font-medium px-6 py-2 rounded-md transition-colors"
              onClick={handleCleanup}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clean Up Old
            </Button>
            <Button 
              className="bg-pink-300 text-black hover:bg-pink-400 font-medium px-6 py-2 rounded-md transition-colors"
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0}
            >
              Mark all as read
            </Button>
          </div>
        </div>

        <div className="space-y-0 border border-[#2A2A2A] rounded-xl overflow-hidden bg-[#1A1A1A]">
          {filteredNotifications.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              No {filter === "Unread" ? "unread " : ""}notifications found.
            </div>
          ) : (
            filteredNotifications.map((notif, index) => (
              <div 
                key={notif.NotificationId} 
                className={`flex items-center justify-between p-5 ${index % 2 === 0 ? 'bg-[#1E1E1E]' : 'bg-[#1A1A1A]'} border-b border-[#2A2A2A] last:border-0 hover:bg-[#252525] transition-colors`}
              >
                <div className="flex items-center gap-5">
                  <div className={`h-12 w-12 rounded-lg ${notif.IsRead ? 'bg-pink-300/50' : 'bg-pink-300'} flex items-center justify-center flex-shrink-0 transition-colors`}>
                    <AlertTriangle className={`h-6 w-6 ${notif.IsRead ? 'text-black/50' : 'text-black'}`} />
                  </div>
                  <div>
                    <h4 className={`text-base font-medium ${!notif.IsRead ? 'text-white' : 'text-gray-300'}`}>
                      {notif.Title || "Alert"}
                    </h4>
                    <p className="text-gray-400 text-sm mt-1">
                      {notif.Message}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <span className="text-gray-400 text-sm font-medium">
                    {new Date(notif.CreatedAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                  </span>
                  <Button 
                    variant="danger" 
                    className="border-gray-700 bg-transparent text-white hover:bg-red-500/10 hover:text-red-400 transition-colors px-4"
                    onClick={() => handleDelete(notif.NotificationId)}
                  >
                    <Trash2 className="h-4 w-4 mr-2 text-red-500" />
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
