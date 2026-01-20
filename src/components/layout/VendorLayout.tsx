import { ReactNode, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { Menu, ChevronDown } from "lucide-react";
import { VendorSidebar } from "./VendorSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown";
import { WebsiteService } from "@/services/WebsiteAppearanceService";
import { useVendorAuthStore } from "@/stores/vendorAuthStore";
import VendorAuthService from "@/services/AuthService";

interface VendorLayoutProps {
  children: ReactNode;
  title?: string;
}

export function VendorLayout({ children, title }: VendorLayoutProps) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [website, setWebsite] = useState<any>(null);
  const [seo, setSeo] = useState<any>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Website info
  useEffect(() => {
    const loadWebsite = async () => {
      const res = await WebsiteService.getWebsiteInfo();
      if (res.success) {
        setWebsite(res);
        document.title = res.website_name;
      }
    };
    loadWebsite();
  }, []);

  // SEO
  useEffect(() => {
    const loadSeo = async () => {
      try {
        const path = location.pathname.replace(/^\/|\/$/g, "") || "home";
        const res = await axios.get(`/vendor/seo/${path}`);
        setSeo(res.data || {});
      } catch {
        setSeo({});
      }
    };
    loadSeo();
  }, [location.pathname]);

  // Logout
  const handleLogout = async () => {
    try {
      const token = useVendorAuthStore.getState().token;
      if (token) await VendorAuthService.logout(token);
    } finally {
      useVendorAuthStore.getState().logout();
      navigate("/login");
    }
  };

  const displayName =
    user?.first_name || user?.last_name
      ? `${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim()
      : "Vendor";

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{seo.title || website?.website_name || "Vendor Hub"}</title>
        <meta name="description" content={seo.description || ""} />
      </Helmet>

      {/* Sidebar */}
      <VendorSidebar
        website={website}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <div className="lg:pl-64 transition-all duration-300">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-card px-4 lg:px-6">
          {/* Left */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>

            {title && (
              <h1 className="text-base sm:text-lg font-semibold truncate">
                {title}
              </h1>
            )}
          </div>

          {/* Right */}
          <div className="flex items-center gap-4">
            <NotificationDropdown />

            {/* User dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-2 max-w-[160px] sm:max-w-[220px]"
              >
                <span className="text-sm font-medium truncate">
                  {displayName}
                </span>

                <ChevronDown className="h-4 w-4 shrink-0" />
              </button>

              {/* Dropdown */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-40 rounded-lg border bg-card shadow-lg z-50">
                  <button
                    onClick={() => navigate("/profile")}
                    className="block w-full px-4 py-2 text-sm text-left hover:bg-muted"
                  >
                    Profile
                  </button>
                  <button
                    onClick={() => navigate("/orders")}
                    className="block w-full px-4 py-2 text-sm text-left hover:bg-muted"
                  >
                    Orders
                  </button>
                  <button
                    onClick={() => navigate("/help-requests")}
                    className="block w-full px-4 py-2 text-sm text-left hover:bg-muted"
                  >
                    Help requests
                  </button>
                  <button
                    onClick={() => navigate("/support-requests")}
                    className="block w-full px-4 py-2 text-sm text-left hover:bg-muted"
                  >
                    Support requests
                  </button>                  
                  <button
                    onClick={handleLogout}
                    className="block w-full px-4 py-2 text-sm text-left text-red-600 hover:bg-muted"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
