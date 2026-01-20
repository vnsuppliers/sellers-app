import axios from "axios";
import { useVendorAuthStore } from "@/stores/vendorAuthStore";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Inject token in headers
axiosInstance.interceptors.request.use((config) => {
  const token = useVendorAuthStore.getState().token;
  if (token) {
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401
axiosInstance.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      // Only logout if token existed before
      const token = useVendorAuthStore.getState().token;
      if (token) {
        useVendorAuthStore.getState().logout();
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export default axiosInstance;
