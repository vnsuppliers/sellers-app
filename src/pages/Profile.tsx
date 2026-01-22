import { useState, useEffect } from "react";
import { VendorLayout } from "@/components/layout/VendorLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Store, CreditCard } from "lucide-react";

import ProfileTab from "@/components/ProfileSettings/ProfileTab";
import StoreTab from "@/components/ProfileSettings/StoreTab";
import BankTab from "@/components/ProfileSettings/BankTab";

import { ProfileService } from "@/services/ProfileService";

export default function Profile() {
  const [activeTab, setActiveTab] = useState("profile"); // controlled tab
  const [profileData, setProfileData] = useState<any>({
    first_name: "",
    last_name: "",
    email: "",
    mobile_number: "",
    password: "",
    profile_pic: "",
    profile_pic_url: "",
  });

  const [loading, setLoading] = useState(true);

  const [bankData, setBankData] = useState({
    accountName: "",
    accountNumber: "",
    bankName: "",
    routingNumber: "",
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await ProfileService.getProfile();
      if (response.success && response.data) {
        setProfileData({
          first_name: response.data.first_name || "",
          last_name: response.data.last_name || "",
          email: response.data.email || "",
          mobile_number: response.data.mobile_number || "",
          profile_pic: response.data.profile_pic || "",
          profile_pic_url: response.data.profile_pic || "",
          password: "",
        });
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch profile whenever Profile tab becomes active
  useEffect(() => {
    if (activeTab === "profile") {
      fetchProfile();
    }
  }, [activeTab]);

  return (
    <VendorLayout title="Profile & Settings">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="profile" className="gap-2">
            <User className="h-4 w-4" /> Profile
          </TabsTrigger>
          <TabsTrigger value="store" className="gap-2">
            <Store className="h-4 w-4" /> Store
          </TabsTrigger>
          <TabsTrigger value="bank" className="gap-2">
            <CreditCard className="h-4 w-4" /> Bank Details
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <ProfileTab
            profileData={profileData}
            setProfileData={setProfileData}
            fetchProfile={fetchProfile}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="store">
          <StoreTab profileData={profileData} setProfileData={setProfileData} />
        </TabsContent>

        <TabsContent value="bank">
          <BankTab bankData={bankData} setBankData={setBankData} />
        </TabsContent>
      </Tabs>
    </VendorLayout>
  );
}
