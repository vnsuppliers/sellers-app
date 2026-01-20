import axiosInstance from "@/services/axiosInstance";

export interface AuthResponse {
  status: boolean;
  message: string;
  data?: {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    token: string;
    token_expires_at: string;
    redirect_to?: string;
  };
}

export interface RegisterData {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}


export interface LoginData {
  email: string;
  password: string;
}

class VendorAuthService {

  async register(payload: RegisterData): Promise<AuthResponse> {
    const res = await axiosInstance.post<AuthResponse>("/register", payload);
    return res.data;
  }

  async login(payload: LoginData): Promise<AuthResponse> {
    const res = await axiosInstance.post<AuthResponse>("/login", payload);
    return res.data;
  }

  async logout(token: string | null): Promise<void> {
    if (!token) return;
    await axiosInstance.post("/sign_out", {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }
}

export default new VendorAuthService();
