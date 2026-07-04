"use client";

import { X, Image as ImageIcon, ChevronRight, ChevronDown, Clock, Calendar, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useState, useEffect } from "react";
import { staffService } from "@/services/staff-service";
import { rolesService } from "@/services/roles-service";
import { StaffResponse, RolesResponse, StaffRequest } from "@/types/api";
import { cn } from "@/lib/utils";

interface AddStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  staff?: StaffResponse | null;
}

export function AddStaffModal({ isOpen, onClose, onSuccess, staff }: AddStaffModalProps) {
  const [roles, setRoles] = useState<RolesResponse[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(staff?.ProfileImage || null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [showPin, setShowPin] = useState(false);

  const [formData, setFormData] = useState<Partial<StaffRequest>>({
    FullName: staff?.FullName || '',
    Email: staff?.Email || '',
    PhoneNumber: staff?.PhoneNumber || '',
    RoleID: staff?.RoleID || 0,
    Salary: staff?.Salary || 0,
    DateOfBirth: staff?.DateOfBirth?.split('T')[0] || '',
    ShiftStartTime: staff?.ShiftStartTime || '',
    ShiftEndTime: staff?.ShiftEndTime || '',
    Address: staff?.Address || '',
    AdditionalDetails: staff?.AdditionalDetails || '',
    PIN: staff?.PIN || '',
  });

  // Fetch Roles
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const data = await rolesService.getRoles();
        if (Array.isArray(data)) {
          setRoles(data);
        } else if (data && (data as any).Items) {
          setRoles((data as any).Items);
        }
      } catch (error) {
        console.error("Failed to fetch roles", error);
      }
    };
    if (isOpen) fetchRoles();
  }, [isOpen]);

  // Update form when staff prop changes
  useEffect(() => {
    if (staff) {
      setImagePreview(
        staff.ProfileImage
          ? staff.ProfileImage.startsWith("data:")
            ? staff.ProfileImage
            : `http://localhost:5281/uploads/Staff/${staff.ProfileImage}`
          : null
      );
      setFormData({
        FullName: staff.FullName,
        Email: staff.Email,
        PhoneNumber: staff.PhoneNumber || '',
        RoleID: staff.RoleID,
        Salary: staff.Salary,
        DateOfBirth: staff.DateOfBirth?.split('T')[0] || '',
        ShiftStartTime: staff.ShiftStartTime || '',
        ShiftEndTime: staff.ShiftEndTime || '',
        Address: staff.Address || '',
        AdditionalDetails: staff.AdditionalDetails || '',
        PIN: staff.PIN || '',
      });
    } else {
      setImagePreview(null);
      setImageFile(null);
      setBase64Image(null);
      setFormData({
        FullName: '',
        Email: '',
        PhoneNumber: '',
        RoleID: 1,
        Salary: 0,
        DateOfBirth: '',
        ShiftStartTime: '',
        ShiftEndTime: '',
        Address: '',
        AdditionalDetails: '',
        PIN: '',
      });
    }
  }, [staff, isOpen]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        setBase64Image(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.RoleID || formData.RoleID === 0) {
      alert("Please select a role for the staff member.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Clean data for API (Permanent Solution)
      const staffData = {
        FullName: formData.FullName || "",
        Email: formData.Email || "",
        PhoneNumber: formData.PhoneNumber || "",
        RoleID: Number(formData.RoleID) || 0,
        Salary: Number(formData.Salary) || 0,
        DateOfBirth: formData.DateOfBirth ? formData.DateOfBirth : null,
        ShiftStartTime: formData.ShiftStartTime || "09:00",
        ShiftEndTime: formData.ShiftEndTime || "18:00",
        Address: formData.Address || "",
        AdditionalDetails: formData.AdditionalDetails || "",
        ProfileImage: base64Image || staff?.ProfileImage || "",
        PublicId: staff?.PublicId || "00000000-0000-0000-0000-000000000000",
        PIN: formData.PIN || "",
      };

      const payload: any = {
        Staff: staffData,
        ImagePath: 'wwwroot/uploads',
        FileItems: base64Image ? [{
          FileName: imageFile?.name || 'profile.png',
          FileUrl: base64Image,
          FileSizeBytes: imageFile?.size || 0,
          MimeType: imageFile?.type || 'image/png',
          SortOrder: 0,
          IsActive: true
        }] : []
      };

      if (staff?.PublicId) {
        payload.PublicId = staff.PublicId;
        await staffService.updateStaff(payload);
      } else {
        await staffService.createStaff(payload);
      }
      onSuccess?.();
      onClose();
    } catch (error: any) {
      console.error("Failed to save staff:", error);
      alert(`Error: ${error.message || "Unknown error occurred"}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Side Panel */}
      <div className={cn(
        "fixed right-0 top-0 h-screen w-full max-w-xl bg-[#1a1a1c] z-[60] shadow-2xl border-l border-border flex flex-col transition-transform duration-500 ease-out",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between p-8">
          <h3 className="text-2xl font-bold text-foreground">{staff ? "Edit Staff" : "Add Staff"}</h3>
          <button onClick={onClose} className="h-8 w-8 rounded-full bg-secondary/50 flex items-center justify-center text-gray-400 hover:text-foreground transition-all">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 pb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Profile Picture Section */}
            <div className="flex flex-col items-center gap-3">
              <label className="w-40 h-40 bg-secondary/50 rounded-xl flex items-center justify-center border-2 border-dashed border-border group cursor-pointer hover:border-primary/50 transition-all overflow-hidden relative">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="h-12 w-12 text-gray-500 group-hover:text-primary/50" />
                )}
                <input type="file" className="hidden" accept=".jpg,.jpeg,.png,.webp" onChange={handleImageChange} />
              </label>
              <button 
                type="button" 
                onClick={() => (document.querySelector('input[type="file"]') as HTMLInputElement)?.click()}
                className="text-sm font-medium text-primary hover:underline"
              >
                Change Profile Picture
              </button>
            </div>

            {/* Form Grid */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.FullName}
                  onChange={(e) => setFormData({ ...formData, FullName: e.target.value })}
                  className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                  placeholder="Enter full name"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Email</label>
                <input 
                  type="email" 
                  required
                  value={formData.Email}
                  onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
                  className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                  placeholder="Enter email address"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Role</label>
                <div className="relative">
                  <select 
                    value={formData.RoleID}
                    onChange={(e) => setFormData({ ...formData, RoleID: parseInt(e.target.value) })}
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none appearance-none"
                  >
                    <option value={0}>Select role</option>
                    {roles.map(role => (
                      <option key={role.PublicId} value={role.RoleID}>
                        {role.RoleName}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Phone number</label>
                <input 
                  type="tel" 
                  maxLength={15}
                  value={formData.PhoneNumber}
                  onChange={(e) => setFormData({ ...formData, PhoneNumber: e.target.value.replace(/[a-zA-Z]/g, '') })}
                  className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                  placeholder="Enter phone number"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Salary</label>
                <input 
                  type="number" 
                  value={formData.Salary || ''}
                  onChange={(e) => setFormData({ ...formData, Salary: parseInt(e.target.value) })}
                  className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                  placeholder="Enter Salary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Date of birth</label>
                <div className="relative">
                  <input 
                    type="date" 
                    value={formData.DateOfBirth}
                    onChange={(e) => setFormData({ ...formData, DateOfBirth: e.target.value })}
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                  />
                  <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Shift start timing</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={formData.ShiftStartTime}
                    onChange={(e) => setFormData({ ...formData, ShiftStartTime: e.target.value })}
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                    placeholder="Enter start timing"
                  />
                  <Clock className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Shift end timing</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={formData.ShiftEndTime}
                    onChange={(e) => setFormData({ ...formData, ShiftEndTime: e.target.value })}
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                    placeholder="Enter end timing"
                  />
                  <Clock className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-400">Address</label>
              <input 
                type="text" 
                value={formData.Address}
                onChange={(e) => setFormData({ ...formData, Address: e.target.value })}
                className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                placeholder="Enter address"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-400">Login PIN Code (Max 4 characters)</label>
              <div className="relative">
                <input 
                  type={showPin ? "text" : "password"} 
                  maxLength={4}
                  required
                  value={formData.PIN}
                  onChange={(e) => setFormData({ ...formData, PIN: e.target.value })}
                  className="w-full bg-secondary/50 border border-border rounded-xl pl-4 pr-12 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                  placeholder="Enter login PIN (e.g. 1234)"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-foreground focus:outline-none"
                >
                  {showPin ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-400">Additional details</label>
              <textarea 
                rows={4}
                value={formData.AdditionalDetails}
                onChange={(e) => setFormData({ ...formData, AdditionalDetails: e.target.value })}
                className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none resize-none"
                placeholder="Enter additional details"
              />
            </div>

            <div className="flex items-center justify-end gap-6 pt-6">
              <button 
                type="button" 
                onClick={onClose} 
                className="text-sm font-bold text-foreground hover:underline"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <Button 
                variant="primary" 
                className="px-10 py-4 rounded-xl font-bold text-base" 
                type="submit" 
                disabled={isSubmitting}
              >
                {isSubmitting ? "Saving..." : "Confirm"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
