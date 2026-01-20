import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Save, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ProfileService } from "@/services/ProfileService";
import { useDropzone } from "react-dropzone";

interface Props {
  profileData: any;
  setProfileData: any;
  fetchProfile?: () => void;
  loading?: boolean; // passed from parent
}

export default function ProfileTab({ profileData, setProfileData, fetchProfile, loading }: Props) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [fileError, setFileError] = useState("");

  const maxFileSize = 5 * 1024 * 1024; // 5MB

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => setShowContent(true), 100);
      return () => clearTimeout(timer);
    } else setShowContent(false);
  }, [loading]);

  const validateProfile = () => {
    if (!profileData.first_name?.trim()) return toast({ title: "First name is required", variant: "destructive" }), false;
    if (!profileData.last_name?.trim()) return toast({ title: "Last name is required", variant: "destructive" }), false;
    if (!profileData.email?.trim()) return toast({ title: "Email is required", variant: "destructive" }), false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email)) return toast({ title: "Invalid email", variant: "destructive" }), false;
    if (!profileData.mobile_number?.trim()) return toast({ title: "Mobile number is required", variant: "destructive" }), false;
    if (!/^\d{10,}$/.test(profileData.mobile_number)) return toast({ title: "Invalid mobile number", variant: "destructive" }), false;
    return true;
  };

  const handleSaveProfile = async () => {
    if (saving) return;
    if (!validateProfile()) return;

    try {
      setSaving(true);
      const formData = new FormData();
      Object.entries(profileData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          if (key === "profile_pic" && value instanceof File) formData.append(key, value);
          else if (key !== "profile_pic") formData.append(key, String(value));
        }
      });

      const response = await ProfileService.updateProfile(formData);
      if (response.success) {
        toast({ title: response.message });
        fetchProfile?.();
      } else {
        toast({ title: "Update failed", description: response.message, variant: "destructive" });
      }
    } catch (error: any) {
      toast({ title: "Update failed", description: error?.response?.data?.message || "Something went wrong", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const onDrop = (acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      setFileError(rejectedFiles[0].errors[0].message);
      return;
    }
    const file = acceptedFiles[0];
    setProfileData({ ...profileData, profile_pic: file });
    setFileError("");
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: maxFileSize,
    multiple: false,
    accept: { "image/*": [".jpeg", ".jpg", ".png", ".webp"] },
  });

  const handleRemoveImage = async () => {
    const confirmDelete = window.confirm("Are you sure you want to delete this profile picture?");
    if (!confirmDelete) return;

    try {
      const res = await ProfileService.removeProfilePicturs();
      if (res.success) {
        setProfileData((prev: any) => ({ ...prev, profile_pic: null, profile_pic_url: null }));
        toast({ title: res.message });
      } else toast({ title: "Failed to remove image", variant: "destructive" });
    } catch {
      toast({ title: "Error removing image", variant: "destructive" });
    }
  };

  const previewImage =
    profileData.profile_pic instanceof File
      ? URL.createObjectURL(profileData.profile_pic)
      : profileData.profile_pic
      ? `${import.meta.env.VITE_ASSET_PROFILE_PICTURE_URL}/${profileData.profile_pic}`
      : profileData.profile_pic_url
      ? `${import.meta.env.VITE_ASSET_PROFILE_PICTURE_URL}/${profileData.profile_pic_url}`
      : null;

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 shadow-card space-y-4 animate-pulse">
        <div className="h-6 w-1/4 bg-gray-300 rounded"></div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-10 bg-gray-300 rounded"></div>
          <div className="h-10 bg-gray-300 rounded"></div>
          <div className="h-10 bg-gray-300 rounded"></div>
          <div className="h-24 bg-gray-300 rounded"></div>
        </div>
        <div className="h-10 w-32 bg-gray-300 rounded"></div>
      </div>
    );
  }

  return (
    <div className={`rounded-xl border border-border bg-card p-6 shadow-card transition-opacity duration-500 ${showContent ? "opacity-100" : "opacity-0"}`}>
      <h3 className="mb-6 text-lg font-semibold">Personal Information</h3>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <Label>First Name *</Label>
          <Input value={profileData.first_name || ""} onChange={(e) => setProfileData({ ...profileData, first_name: e.target.value })} />
        </div>
        <div>
          <Label>Last Name *</Label>
          <Input value={profileData.last_name || ""} onChange={(e) => setProfileData({ ...profileData, last_name: e.target.value })} />
        </div>
        <div>
          <Label>Email *</Label>
          <Input type="email" value={profileData.email || ""} onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} />
        </div>
        <div>
          <Label>Password</Label>
          <Input type="password" value={profileData.password || ""} onChange={(e) => setProfileData({ ...profileData, password: e.target.value })} />
        </div>
        <div>
          <Label>Mobile Number *</Label>
          <Input value={profileData.mobile_number || ""} onChange={(e) => setProfileData({ ...profileData, mobile_number: e.target.value })} />
        </div>

        {/* Profile Picture Dropzone */}
        <div className="space-y-2">
          <Label>Profile Picture</Label>
          {previewImage && (
            <div className="relative w-28 h-28 mb-2">
              <img src={previewImage} className="w-28 h-28 rounded-full object-cover" />
              <Button size="icon" className="absolute top-0 right-0 bg-red-600 text-white p-1 rounded-full" onClick={handleRemoveImage}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
          <div
            {...getRootProps()}
            className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-md cursor-pointer transition-colors ${
              isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50"
            }`}
          >
            <input {...getInputProps()} />
            <p className="text-sm text-muted-foreground">
              {isDragActive ? "Drop the file here..." : "Drag & drop a file or click to select"}
            </p>
            <span className="text-xs text-muted-foreground mt-1">Allowed: JPG, PNG, WEBP. Max: 5MB</span>
          </div>
          {fileError && <p className="text-destructive text-sm">{fileError}</p>}
        </div>
      </div>

      <Button className="mt-6" onClick={handleSaveProfile} disabled={saving}>
        <Save className="mr-2 h-4 w-4" />
        {saving ? "Saving..." : "Save Changes"}
      </Button>
    </div>
  );
}
