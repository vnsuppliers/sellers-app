import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Mail, Lock, ArrowRight, Store } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import VendorAuthService from "@/services/AuthService";
import { useVendorAuthStore } from "@/stores/vendorAuthStore";
import { WebsiteService } from "@/services/WebsiteAppearanceService";


export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const login = useVendorAuthStore((state) => state.login); // Zustand login

  const [websiteInfo, setWebsiteInfo] = useState<{
    website_name?: string;
    logo_url?: string;
    favicon_url?: string;
  }>({});

  useEffect(() => {
    const fetchWebsiteInfo = async () => {
      try {
        const res = await WebsiteService.getWebsiteInfo();
        if (res.success) {
          setWebsiteInfo(res);

          if (res.favicon_url) {
            let link: HTMLLinkElement | null =
              document.querySelector("link[rel='icon']");

            if (!link) {
              link = document.createElement("link");
              link.rel = "icon";
              document.head.appendChild(link);
            }

            link.href = res.favicon_url;
          }
        }
      } catch (error) {
        console.error("Failed to load website info", error);
      }
    };

    fetchWebsiteInfo();
  }, []);



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await VendorAuthService.login({ email, password });

      if (res.status && res.data) {
        // save auth in zustand
        login(
          {
            id: res.data.user_id,
            first_name: res.data.first_name,
            last_name: res.data.last_name,
            email: res.data.email,
          },
          res.data.token,
          new Date(res.data.token_expires_at).getTime()
        );

        toast({
          title: "Welcome back!",
          description: "You have successfully logged in.",
        });

        // use backend-provided redirect
        const redirectTo = res.data.redirect_to || "/vendor/dashboard";
        navigate(redirectTo, { replace: true });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description:
          error?.response?.data?.message ||
          "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="flex min-h-screen">
      {/* Left side - Branding */}
      <div className="hidden w-1/2 bg-sidebar lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white">
            {websiteInfo.logo_url ? (
              <img
                src={websiteInfo.logo_url}
                alt={websiteInfo.website_name}
                className="h-8 w-8 object-contain"
              />
            ) : (
              <Store className="h-6 w-6 text-primary" />
            )}
          </div>

          <span className="text-xl font-bold text-sidebar-foreground">
            {websiteInfo.website_name || "Loading..."}
          </span>
        </div>

        <div className="space-y-6">
          <h1 className="text-4xl font-bold leading-tight text-sidebar-foreground">
            Manage your store<br />with confidence
          </h1>
          <p className="text-lg text-sidebar-foreground/70">
            Track sales, manage inventory, and grow your business all in one place.
          </p>
        </div>

        <p className="text-sm text-sidebar-foreground/50">
          © {new Date().getFullYear()} {websiteInfo.website_name || "Website"}.
          All rights reserved.
        </p>

      </div>

      {/* Right side - Form */}
      <div className="flex w-full items-center justify-center bg-background px-6 lg:w-1/2">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-2xl font-bold text-foreground">Welcome back</h2>
            <p className="mt-2 text-muted-foreground">
              Enter your credentials to access your store
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="seller@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <Button type="submit" className="w-full gradient-primary" disabled={isLoading}>
              {isLoading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/register" className="font-medium text-primary hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
