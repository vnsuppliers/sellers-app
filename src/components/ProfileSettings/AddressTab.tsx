import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props {}

export default function AddressTab({}: Props) {
  const { toast } = useToast();
  const [passwordData, setPasswordData] = useState({ current: "", new: "", confirm: "" });

  const handleChangePassword = () => {
    if (passwordData.new !== passwordData.confirm) {
      toast({ title: "Passwords don't match", variant: "destructive" });
      return;
    }
    toast({ title: "Password changed successfully!" });
    setPasswordData({ current: "", new: "", confirm: "" });
  };

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-card">
      <h3 className="mb-6 text-lg font-semibold text-foreground">Change Password</h3>
      <div className="max-w-md space-y-4">
        <div className="space-y-2">
          <Label>Current Password</Label>
          <Input
            type="password"
            value={passwordData.current}
            onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
            placeholder="••••••••"
          />
        </div>
        <div className="space-y-2">
          <Label>New Password</Label>
          <Input
            type="password"
            value={passwordData.new}
            onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
            placeholder="••••••••"
          />
        </div>
        <div className="space-y-2">
          <Label>Confirm New Password</Label>
          <Input
            type="password"
            value={passwordData.confirm}
            onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
            placeholder="••••••••"
          />
        </div>
        <Button className="gradient-primary" onClick={handleChangePassword}>
          <Lock className="mr-2 h-4 w-4" />
          Change Password
        </Button>
      </div>
    </div>
  );
}
