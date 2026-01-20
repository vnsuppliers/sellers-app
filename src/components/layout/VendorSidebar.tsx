import { NavLink } from "@/components/NavLink";
import { useVendorAuthStore } from "@/stores/vendorAuthStore";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import VendorAuthService from "@/services/AuthService";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Tag,
  User,
  FileText,
  LogOut,
  X,
  HelpCircle,
  LifeBuoy,
  BookOpen,
} from "lucide-react";

const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Approved products", url: "/products", icon: Package },
  { title: "Un approved products", url: "/un-approved-products", icon: Package },
  { title: "Orders", url: "/orders", icon: ShoppingCart },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  // { title: "Promotions", url: "/promotions", icon: Tag },
  // { title: "Editor", url: "/editor", icon: FileText },
  { title: "Profile", url: "/profile", icon: User },
  { title: "Help center", url: "/help",icon: HelpCircle, },
  { title: "Support", url: "/support",icon: LifeBuoy, },
  { title: "Add product guide", url: "/add-product-guide",icon: BookOpen, },
  { title: "Return products", url: "/return-products",icon: LifeBuoy, },
  { title: "Products policy", url: "/products-policy",icon: FileText, },
];

interface Props {
  website: any;
  open: boolean;
  onClose: () => void;
}

export function VendorSidebar({ website, open, onClose }: Props) {
  const navigate = useNavigate();
  const logout = useVendorAuthStore((s) => s.logout);

  const handleLogout = async () => {
    try {
      const token = useVendorAuthStore.getState().token;
      if (token) await VendorAuthService.logout(token);
    } finally {
      logout();
      navigate("/login");
    }
  };

  return (
    <aside
      className={cn(
        "fixed top-0 left-0 z-40 h-screen w-64 bg-sidebar text-sidebar-foreground transition-transform duration-300",
        open ? "translate-x-0" : "-translate-x-full",
        "lg:translate-x-0"
      )}
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b px-4">
          <div className="flex items-center gap-2">
            {website?.logo_url && (
              <img
                src={website.logo_url}
                className="h-8 w-8 object-contain"
              />
            )}
            <span className="font-semibold">
              {website?.website_name || "Vendor Hub"}
            </span>
          </div>

          {/* Close button (mobile only) */}
          <button className="lg:hidden" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <NavLink
              key={item.url}
              to={item.url}
              onClick={onClose}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-sidebar-accent"
              activeClassName="bg-sidebar-accent"
            >
              <item.icon className="h-5 w-5" />
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="border-t p-3">
          <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
            <LogOut className="h-5 w-5 mr-3" />
            Logout
          </Button>
        </div>
      </div>
    </aside>
  );
}
