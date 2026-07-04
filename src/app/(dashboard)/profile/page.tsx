"use client";

import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, User, Settings, LogOut, Edit2, Trash2, EyeOff, Eye, Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { appUserService } from "@/services/app-user-service";
import { AppUser, UserAccess } from "@/types/app-user";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { Switch } from "@/components/ui/Switch";
import { Avatar } from "@/components/ui/Avatar";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"profile" | "access">("profile");

  // State for My Profile
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    email: "",
    address: "",
    profileImage: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // State for Manage Access
  const [usersAccess, setUsersAccess] = useState<UserAccess[]>([]);
  const [newUserForm, setNewUserForm] = useState({
    firstName: "",
    email: "",
    role: "",
    password: ""
  });
  const [showNewUserPassword, setShowNewUserPassword] = useState(false);
  const [editUserId, setEditUserId] = useState<number | null>(null);

  useEffect(() => {
    fetchProfileData();
    fetchUsersAccess();
  }, []);

  const fetchProfileData = async () => {
    try {
      // Fetch the first available user dynamically instead of hardcoding ID 1
      const usersRes = await appUserService.getAllUsers();
      if (usersRes.Success && usersRes.Data && usersRes.Data.length > 0) {
        // Find the user we are testing with (ID 2 or first user)
        const demoUser = usersRes.Data.find(u => u.Id === 2) || usersRes.Data[0];
        const loggedInUserId = demoUser.Id;
        const res = await appUserService.getUserProfile(loggedInUserId);
        if (res.Success && res.Data) {
          setProfile(res.Data);
          setProfileForm({
            ...profileForm,
            firstName: res.Data.FullName,
            email: res.Data.Email,
            address: res.Data.Address || "",
            profileImage: res.Data.ProfileImage || "",
          });
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const fetchUsersAccess = async () => {
    try {
      const res = await appUserService.getAllUserAccess();
      if (res.Success && res.Data) {
        setUsersAccess(res.Data);
      }
    } catch (error) {
      console.error("Error fetching user access:", error);
    }
  };

  const handleProfileSave = async () => {
    if (profileForm.newPassword !== profileForm.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (!profile?.Id) {
      toast.error("User profile not loaded!");
      return;
    }

    try {
      const updateReq = {
        id: profile.Id,
        full_name: profileForm.firstName,
        email: profileForm.email,
        phone_number: profile?.PhoneNumber || "",
        profile_image: profileForm.profileImage,
        role_name: profile?.RoleName || "Manager",
        address: profileForm.address,
        is_active: true
        // Assuming password isn't handled via standard SP or is handled separately if implemented.
      };

      const res = await appUserService.updateUserProfile(updateReq);
      if (res.Success) {
        toast.success("Profile updated successfully!");
        fetchProfileData();
        setProfileForm({ ...profileForm, newPassword: "", confirmPassword: "" });
      } else {
        toast.error(res.Message || "Failed to update profile");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleSaveUser = async () => {
    try {
      if (editUserId) {
        const currentRes = await appUserService.getUserProfile(editUserId);
        const currentData = currentRes.Data;

        const updateReq = {
          id: editUserId,
          full_name: newUserForm.firstName,
          email: newUserForm.email,
          phone_number: currentData?.PhoneNumber || "",
          profile_image: currentData?.ProfileImage || "",
          role_name: newUserForm.role || "Manager",
          address: currentData?.Address || "",
          is_active: true
        };

        const res = await appUserService.updateUserProfile(updateReq);
        if (res.Success) {
          toast.success("User updated successfully!");
          setEditUserId(null);
          setNewUserForm({ firstName: "", email: "", role: "", password: "" });
          fetchUsersAccess();
        } else {
          toast.error(res.Message || "Failed to update user");
        }
      } else {
        const insertReq = {
          full_name: newUserForm.firstName,
          email: newUserForm.email,
          phone_number: "",
          profile_image: "",
          role_name: newUserForm.role || "Manager",
          address: "",
          is_active: true
        };

        const res = await appUserService.insertUser(insertReq);
        if (res.Success) {
          toast.success("User added successfully!");
          setNewUserForm({ firstName: "", email: "", role: "", password: "" });
          fetchUsersAccess();
        } else {
          toast.error(res.Message || "Failed to add user");
        }
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleEditClick = async (userId: number) => {
    try {
      const res = await appUserService.getUserProfile(userId);
      if (res.Success && res.Data) {
        setNewUserForm({
          firstName: res.Data.FullName,
          email: res.Data.Email,
          role: res.Data.RoleName,
          password: ""
        });
        setEditUserId(userId);
      } else {
        toast.error("Could not fetch user details");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await appUserService.deleteUser(userId);
      if (res.Success) {
        toast.success("User deleted successfully!");
        fetchUsersAccess();
      } else {
        toast.error(res.Message || "Failed to delete user");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const toggleAccess = async (userId: number, field: keyof UserAccess, currentValue: boolean) => {
    const userAccess = usersAccess.find(u => u.UserId === userId);
    if (!userAccess) return;

    // Optimistic update
    setUsersAccess(prev => prev.map(u => u.UserId === userId ? { ...u, [field]: !currentValue } : u));

    try {
      const updateReq = {
        user_id: userId,
        can_dashboard: field === "CanDashboard" ? !currentValue : userAccess.CanDashboard,
        can_reports: field === "CanReports" ? !currentValue : userAccess.CanReports,
        can_inventory: field === "CanInventory" ? !currentValue : userAccess.CanInventory,
        can_orders: field === "CanOrders" ? !currentValue : userAccess.CanOrders,
        can_customers: field === "CanCustomers" ? !currentValue : userAccess.CanCustomers,
        can_settings: field === "CanSettings" ? !currentValue : userAccess.CanSettings,
      };

      const res = await appUserService.updateUserAccess(updateReq);
      if (!res.Success) {
        toast.error("Failed to update access");
        // Revert on fail
        setUsersAccess(prev => prev.map(u => u.UserId === userId ? { ...u, [field]: currentValue } : u));
      }
    } catch (error) {
      toast.error("An error occurred");
      setUsersAccess(prev => prev.map(u => u.UserId === userId ? { ...u, [field]: currentValue } : u));
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const res = await appUserService.uploadProfileImage(file);
        if (res.Success && res.Data) {
          setProfileForm({ ...profileForm, profileImage: res.Data });
          toast.success("Image uploaded. Click 'Save Changes' to apply.");
        } else {
          toast.error("Failed to upload image");
        }
      } catch (error) {
        toast.error("An error occurred during image upload");
      }
    }
  };

  const handleLogout = () => {
    // Basic logout handling
    toast.success("Logged out successfully");
    // In a real app, clear tokens here
    // localStorage.removeItem('token');

    // Redirect to login page or home
    router.push("/");
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#111111] text-white overflow-y-auto">
      {/* Header Area */}
      <div className="flex items-center justify-between p-6 pb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center h-10 w-10 rounded-full bg-[#1A1A1A] hover:bg-gray-800 transition-colors border-none"
          >
            <ArrowLeft className="h-5 w-5 text-gray-400" />
          </button>
          <h2 className="text-2xl font-semibold">Profile</h2>
        </div>

        <div className="flex items-center gap-4">
          <button className="relative h-10 w-10 flex items-center justify-center rounded-full hover:bg-[#1A1A1A]">
            <Bell className="h-5 w-5 text-gray-400" />
            <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-pink-300" />
          </button>
          <Avatar
            src={profile?.ProfileImage ? (profile.ProfileImage.startsWith('http') ? profile.ProfileImage : `${API_IMAGE_BASE}${profile.ProfileImage.startsWith('/') || profile.ProfileImage.startsWith('\\') ? '' : '/'}${profile.ProfileImage.replace(/\\/g, '/')}`) : undefined}
            fallback="ME"
          />
        </div>
      </div>

      <div className="flex px-6 py-3 gap-6">
        {/* Profile Sidebar Navigation */}
        <div className="w-[280px] shrink-0 bg-[#1A1A1A] rounded-xl p-4 flex flex-col h-fit">
          <div className="flex flex-col gap-2 flex-grow">
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === "profile"
                ? "bg-pink-300 text-black font-medium"
                : "text-gray-300 hover:bg-[#2A2A2A]"
                }`}
            >
              <User className="h-5 w-5" />
              My Profile
            </button>
            <button
              onClick={() => setActiveTab("access")}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === "access"
                ? "bg-pink-300 text-black font-medium"
                : "text-gray-300 hover:bg-[#2A2A2A]"
                }`}
            >
              <Settings className="h-5 w-5" />
              Manage Access
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-[#2A2A2A] transition-colors mt-2"
            >
              <LogOut className="h-5 w-5" />
              Logout
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        {activeTab === "profile" && (
          <div className="flex-1 bg-[#1A1A1A] rounded-xl p-6">
            <h3 className="text-xl font-medium mb-8">Personal Information</h3>

            <div className="flex items-center gap-5 mb-8">
              <div className="relative">
                <Avatar
                  className="h-24 w-24 border-2 border-transparent"
                  src={profileForm.profileImage ? (profileForm.profileImage.startsWith('http') ? profileForm.profileImage : `${API_IMAGE_BASE}${profileForm.profileImage.startsWith('/') || profileForm.profileImage.startsWith('\\') ? '' : '/'}${profileForm.profileImage.replace(/\\/g, '/')}`) : undefined}
                  fallback={profile?.FullName?.substring(0, 2).toUpperCase() || "ME"}
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 h-8 w-8 bg-pink-300 rounded-full flex items-center justify-center border-4 border-[#1A1A1A] text-black hover:bg-pink-400"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </div>
              <div>
                <h4 className="text-xl font-medium">{profile?.FullName || "John Doe"}</h4>
                <p className="text-pink-300 text-sm mt-1">{profile?.RoleName || "Manager"}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 max-w-2xl">
              <div className="space-y-2">
                <label className="text-sm text-gray-300">First Name</label>
                <Input
                  value={profileForm.firstName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                  className="bg-[#2A2A2A] border-none text-white focus-visible:ring-pink-300 h-12"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-gray-300">Email</label>
                <Input
                  value={profileForm.email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="bg-[#2A2A2A] border-none text-white focus-visible:ring-pink-300 h-12"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-gray-300">Address</label>
                <Input
                  value={profileForm.address}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="bg-[#2A2A2A] border-none text-white focus-visible:ring-pink-300 h-12"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 relative">
                  <label className="text-sm text-gray-300">New Password</label>
                  <div className="relative">
                    <Input
                      type={showNewPassword ? "text" : "password"}
                      value={profileForm.newPassword}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                      placeholder="********"
                      className="bg-[#2A2A2A] border-none text-white focus-visible:ring-pink-300 h-12 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200"
                    >
                      {showNewPassword ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2 relative">
                  <label className="text-sm text-gray-300">Confirm Password</label>
                  <div className="relative">
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      value={profileForm.confirmPassword}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProfileForm({ ...profileForm, confirmPassword: e.target.value })}
                      placeholder="********"
                      className="bg-[#2A2A2A] border-none text-white focus-visible:ring-pink-300 h-12 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200"
                    >
                      {showConfirmPassword ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-12 max-w-2xl">
              <Button variant="ghost" className="text-gray-300 hover:text-white hover:bg-[#2A2A2A]">
                Discard Changes
              </Button>
              <Button onClick={handleProfileSave} className="bg-pink-300 hover:bg-pink-400 text-black px-6">
                Save Changes
              </Button>
            </div>
          </div>
        )}

        {activeTab === "access" && (
          <div className="flex flex-1 gap-5">
            {/* Add New User */}
            <div className="w-[300px] bg-[#1A1A1A] rounded-xl p-5 h-fit shrink-0">
              <h3 className="text-lg font-medium mb-6">{editUserId ? "Edit User" : "Add New User"}</h3>

              <div className="space-y-4">
                <Input
                  placeholder="First Name"
                  value={newUserForm.firstName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewUserForm({ ...newUserForm, firstName: e.target.value })}
                  className="bg-[#2A2A2A] border-none text-white focus-visible:ring-pink-300 h-12 placeholder:text-gray-500"
                />

                <Input
                  placeholder="Email"
                  value={newUserForm.email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  className="bg-[#2A2A2A] border-none text-white focus-visible:ring-pink-300 h-12 placeholder:text-gray-500"
                />

                <Input
                  placeholder="Role"
                  value={newUserForm.role}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                  className="bg-[#2A2A2A] border-none text-white focus-visible:ring-pink-300 h-12 placeholder:text-gray-500"
                />

                <div className="relative">
                  <Input
                    type={showNewUserPassword ? "text" : "password"}
                    placeholder="Password"
                    value={newUserForm.password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                    className="bg-[#2A2A2A] border-none text-white focus-visible:ring-pink-300 h-12 pr-10 placeholder:text-gray-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewUserPassword(!showNewUserPassword)}
                    className="absolute right-3 top-3.5 text-gray-500 hover:text-gray-300"
                  >
                    {showNewUserPassword ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                  </button>
                </div>

                <Button onClick={handleSaveUser} className="w-full bg-pink-300 hover:bg-pink-400 text-black mt-2 h-12">
                  {editUserId ? "Update" : "Add"}
                </Button>
                {editUserId && (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setEditUserId(null);
                      setNewUserForm({ firstName: "", email: "", role: "", password: "" });
                    }}
                    className="w-full text-gray-400 hover:text-white mt-2"
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>

            {/* Users Access List */}
            <div className="flex-1 bg-[#1A1A1A] rounded-xl p-5">
              <div className="space-y-6">
                {usersAccess.map((user, idx) => (
                  <div key={user.Id || idx} className="pb-6 border-b border-[#2A2A2A] last:border-0">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <h4 className="text-lg font-medium">{user.FullName}</h4>
                          <span className="bg-pink-300/20 text-pink-300 text-xs px-3 py-1 rounded-md">
                            {user.RoleName}
                          </span>
                        </div>
                        <p className="text-gray-400 text-sm mt-1">{user.FullName.toLowerCase().replace(' ', '')}@gmail.com</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleEditClick(user.UserId)}
                          className="text-gray-400 hover:text-white transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.UserId)}
                          className="text-red-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-6 gap-4">
                      <div className="flex flex-col gap-2">
                        <span className="text-xs text-gray-400">Dashboard</span>
                        <Switch
                          checked={user.CanDashboard}
                          onCheckedChange={() => toggleAccess(user.UserId, "CanDashboard", user.CanDashboard)}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="text-xs text-gray-400">Reports</span>
                        <Switch
                          checked={user.CanReports}
                          onCheckedChange={() => toggleAccess(user.UserId, "CanReports", user.CanReports)}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="text-xs text-gray-400">Inventory</span>
                        <Switch
                          checked={user.CanInventory}
                          onCheckedChange={() => toggleAccess(user.UserId, "CanInventory", user.CanInventory)}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="text-xs text-gray-400">Orders</span>
                        <Switch
                          checked={user.CanOrders}
                          onCheckedChange={() => toggleAccess(user.UserId, "CanOrders", user.CanOrders)}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="text-xs text-gray-400">Customers</span>
                        <Switch
                          checked={user.CanCustomers}
                          onCheckedChange={() => toggleAccess(user.UserId, "CanCustomers", user.CanCustomers)}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="text-xs text-gray-400">Settings</span>
                        <Switch
                          checked={user.CanSettings}
                          onCheckedChange={() => toggleAccess(user.UserId, "CanSettings", user.CanSettings)}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
