import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AuthService, { RegisterData, LoginData, AuthResponse } from "@/services/AuthService";

interface User {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On app load, get token and user from localStorage
useEffect(() => {
  const storedToken = localStorage.getItem("vendor_token");
  const storedUser = localStorage.getItem("vendor_user");

  if (storedToken && storedUser) {
    try {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    } catch (error) {
      console.warn("Failed to parse stored user:", error);
      localStorage.removeItem("vendor_user");
      setUser(null);
    }
  }
  setIsLoading(false);
}, []);


  const register = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const response: AuthResponse = await AuthService.register(data);

      if (response.status && response.data) {
        const userData: User = {
          user_id: response.data.user_id,
          first_name: response.data.first_name,
          last_name: response.data.last_name,
          email: response.data.email,
        };

        setUser(userData);
        setToken(response.data.token);

        localStorage.setItem("vendor_token", response.data.token);
        localStorage.setItem("vendor_token_expires", response.data.token_expires_at);
        localStorage.setItem("vendor_user", JSON.stringify(userData));
      } else {
        throw new Error(response.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (data: LoginData) => {
    setIsLoading(true);
    try {
      const response: AuthResponse = await AuthService.login(data);

      if (response.status && response.data) {
        const userData: User = {
          user_id: response.data.user_id,
          first_name: response.data.first_name,
          last_name: response.data.last_name,
          email: response.data.email,
        };

        setUser(userData);
        setToken(response.data.token);

        localStorage.setItem("vendor_token", response.data.token);
        localStorage.setItem("vendor_token_expires", response.data.token_expires_at);
        localStorage.setItem("vendor_user", JSON.stringify(userData));
      } else {
        throw new Error(response.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        register
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
