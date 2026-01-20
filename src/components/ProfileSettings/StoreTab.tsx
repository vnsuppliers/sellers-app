import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Store, MapPin, Save, Phone, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { storeNameService } from "@/services/StoreNameService";
import TiptapEditor from "@/components/editor/TiptapEditor";
import { useDropzone } from "react-dropzone";

interface Props {
  profileData: any;
  setProfileData: any;
}

export default function StoreTab({ profileData, setProfileData }: Props) {
  const { toast } = useToast();
  const [logoError, setLogoError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const maxFileSize = 5 * 1024 * 1024; // 5MB

  useEffect(() => {
    const fetchStore = async () => {
      try {
        const res = await storeNameService.get_store_data();
        if (res.success && res.data) {
          setProfileData({
            ...res.data,
            store_logo: null, // new upload
            logo_url: res.data.store_logo, // existing image
            description: res.data.description || "",
          });
        } else {
          setProfileData({
            store_name: "",
            description: "",
            alternate_mob_1: "",
            alternate_mob_2: "",
            address_lane_1: "",
            address_lane_2: "",
            country: "",
            state: "",
            city: "",
            zip_code: "",
            store_logo: null,
            logo_url: "",
          });
        }
      } catch (err: any) {
        toast({ title: err.response?.data?.message || "Error fetching store data", variant: "destructive" });
      } finally {
        setFetching(false);
      }
    };
    fetchStore();
  }, []);

  const handleInputChange = (field: string, value: string) => {
    let processedValue = value;

    switch (field) {
      case "store_name":
        processedValue = value.replace(/[^a-zA-Z0-9\s]/g, "");
        break;
      case "alternate_mob_1":
      case "alternate_mob_2":
      case "zip_code":
        processedValue = value.replace(/[^0-9]/g, "");
        break;
      case "country":
      case "state":
      case "city":
        processedValue = value.replace(/[^a-zA-Z\s]/g, "");
        break;
      case "address_lane_1":
      case "address_lane_2":
        processedValue = value.replace(/[^a-zA-Z0-9\s,.-]/g, "");
        break;
    }

    setProfileData({ ...profileData, [field]: processedValue });
  };

  // Dropzone setup
  const onDrop = (acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      const reason = rejectedFiles[0].errors[0].message;
      setLogoError(reason);
      return;
    }

    const file = acceptedFiles[0];
    setProfileData({ ...profileData, store_logo: file, logo_url: null });
    setLogoError("");
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: maxFileSize,
    multiple: false,
    accept: {
      "image/jpeg": [".jpeg", ".jpg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
  });

  const handleRemoveLogo = async () => {
    const confirmDelete = window.confirm("Are you sure you want to delete this store logo?");
    if (!confirmDelete) return;

    if (!profileData.id) {
      setProfileData({ ...profileData, store_logo: null, logo_url: null });
      return;
    }

    try {
      const res = await storeNameService.remove_store_logo({ id: profileData.id });
      if (res.success) {
        toast({ title: res.message });
        setProfileData({ ...profileData, store_logo: null, logo_url: null });
      }
    } catch (err: any) {
      toast({ title: err.response?.data?.message || "Error deleting logo", variant: "destructive" });
    }
  };

  const handleSaveStore = async () => {
    if (!profileData.store_name.trim()) return toast({ title: "Store Name is required", variant: "destructive" });
    if (!profileData.description.trim()) return toast({ title: "Store Description is required", variant: "destructive" });
    if (!profileData.alternate_mob_1 || profileData.alternate_mob_1.length < 10) return toast({ title: "Enter a valid Mobile Number", variant: "destructive" });
    if (!profileData.address_lane_1.trim()) return toast({ title: "Address Lane 1 is required", variant: "destructive" });
    if (!profileData.country.trim()) return toast({ title: "Country is required", variant: "destructive" });
    if (!profileData.state.trim()) return toast({ title: "State is required", variant: "destructive" });
    if (!profileData.city.trim()) return toast({ title: "City is required", variant: "destructive" });
    if (!profileData.zip_code || profileData.zip_code.length < 4) return toast({ title: "Enter a valid ZIP Code", variant: "destructive" });
    if (!profileData.store_logo && !profileData.logo_url) return toast({ title: "Please upload a store logo/image", variant: "destructive" });

    setLoading(true);
    const formData = new FormData();
    Object.entries(profileData).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        if (key === "store_logo" && value instanceof File) formData.append(key, value);
        else if (key !== "store_logo") formData.append(key, String(value));
      }
    });

    try {
      const res = await storeNameService.post_store_name(formData);
      toast({ title: res.message });

      if (res.data) {
        const newLogoUrl = res.data.store_logo ? `${res.data.store_logo}?t=${Date.now()}` : null;
        setProfileData({ ...profileData, ...res.data, store_logo: null, logo_url: newLogoUrl });
      }
    } catch (err: any) {
      toast({ title: err.response?.data?.message || "Error saving store", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 shadow-card space-y-4 animate-pulse">
        <div className="h-6 w-1/3 bg-gray-300 rounded"></div>
        <div className="grid gap-6 md:grid-cols-2">
          {Array(12).fill(0).map((_, i) => <div key={i} className="h-10 bg-gray-300 rounded"></div>)}
          <div className="h-24 bg-gray-300 rounded"></div>
        </div>
        <div className="h-10 w-32 bg-gray-300 rounded"></div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-card space-y-6">
      <h3 className="text-lg font-semibold text-foreground">Store Information</h3>

      {/* Store Name */}
      <div className="space-y-2">
        <Label>Store Name <span className="text-destructive">*</span></Label>
        <div className="relative">
          <Store className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={profileData.store_name || ""} onChange={(e) => handleInputChange("store_name", e.target.value)} className="pl-10" />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label>Store Description <span className="text-destructive">*</span></Label>
        <TiptapEditor key={`store-description-${profileData.id || "new"}`} content={profileData.description || ""} onChange={(html) => setProfileData({ ...profileData, description: html })} />
      </div>

      {/* Mobile */}
      <div className="grid gap-4 md:grid-cols-2">
        {["alternate_mob_1", "alternate_mob_2"].map((field, idx) => (
          <div key={field} className="space-y-2">
            <Label>{field === "alternate_mob_1" ? "Mobile Number *" : "Alternate Mobile"}</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={profileData[field] || ""} onChange={(e) => handleInputChange(field, e.target.value)} className="pl-10" />
            </div>
          </div>
        ))}
      </div>

      {/* Address */}
      <div className="grid gap-4 md:grid-cols-2">
        {["address_lane_1", "address_lane_2"].map((field) => (
          <div key={field} className="space-y-2">
            <Label>{field === "address_lane_1" ? "Address Lane 1 *" : "Address Lane 2"}</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Textarea value={profileData[field] || ""} onChange={(e) => handleInputChange(field, e.target.value)} className="pl-10" />
            </div>
          </div>
        ))}
      </div>

      {/* Country/City/State/ZIP */}
      <div className="grid gap-4 md:grid-cols-2">
        {["country", "city", "state", "zip_code"].map((field) => (
          <div key={field} className="space-y-2">
            <Label>{field.charAt(0).toUpperCase() + field.slice(1)}{field !== "zip_code" && <span className="text-destructive">*</span>}</Label>
            <Input value={profileData[field] || ""} onChange={(e) => handleInputChange(field, e.target.value)} />
          </div>
        ))}
      </div>

      {/* Store Logo with Dropzone */}
      <div className="space-y-2">
        <Label>Store Image/Logo <span className="text-destructive">*</span></Label>

        {(profileData.store_logo || profileData.logo_url) && (
          <div className="relative w-28 h-28 mb-2">
            <img
              src={
                profileData.store_logo instanceof File
                  ? URL.createObjectURL(profileData.store_logo)
                  : profileData.logo_url
                  ? `${import.meta.env.VITE_ASSET_STORE_LOGO_URL}/${profileData.logo_url}?t=${Date.now()}`
                  : undefined
              }
              alt="Preview"
              className="w-28 h-28 object-cover rounded"
            />
            <Button
              size="icon"
              onClick={handleRemoveLogo}
              className="absolute top-0 right-0 bg-red-600 text-white rounded-full p-1"
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        )}

        <div
          {...getRootProps()}
          className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-md cursor-pointer transition-colors
            ${isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50"}`}
        >
          <input {...getInputProps()} />
          <p className="text-sm text-muted-foreground">
            {isDragActive ? "Drop the file here..." : "Drag & drop a file or click to select"}
          </p>
          <span className="text-xs text-muted-foreground mt-1">Allowed: JPG, PNG, WEBP. Max: 5MB</span>
        </div>

        {logoError && <p className="text-destructive text-sm">{logoError}</p>}
      </div>


      <Button className="mt-6 gradient-primary" onClick={handleSaveStore} disabled={loading}>
        {loading ? "Saving..." : (
          <>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </>
        )}
      </Button>
    </div>
  );
}
