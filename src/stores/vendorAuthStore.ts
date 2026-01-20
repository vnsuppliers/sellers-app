import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Vendor {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
}

interface VendorAuthState {
  vendor: Vendor | null;
  token: string | null;
  expiresAt: number | null;
  isAuthenticated: boolean;

  login: (vendor: Vendor, token: string, expiresAt: number) => void;
  logout: () => void;
}

export const useVendorAuthStore = create<VendorAuthState>()(
  persist(
    (set) => ({
      vendor: null,
      token: null,
      expiresAt: null,
      isAuthenticated: false,

      login: (vendor, token, expiresAt) =>
        set({
          vendor,
          token,
          expiresAt,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          vendor: null,
          token: null,
          expiresAt: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "vendor-auth-storage",
    }
  )
);
