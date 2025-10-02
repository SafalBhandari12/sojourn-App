import api from "./api";
import * as SecureStore from "expo-secure-store";

export interface User {
  id: string;
  phoneNumber: string;
  role: "USER" | "VENDOR" | "ADMIN";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  message: string;
  data: {
    user?: User;
    accessToken?: string;
    refreshToken?: string;
    isNewUser?: boolean;
  };
}

export const authService = {
  // Send OTP to phone number
  async sendOTP(phoneNumber: string): Promise<AuthResponse> {
    const response = await api.post("/auth/send-otp", { phoneNumber });
    return response.data;
  },

  // Verify OTP and login/register
  async verifyOTP(phoneNumber: string, otp: string): Promise<AuthResponse> {
    const response = await api.post("/auth/verify-otp", { phoneNumber, otp });

    if (response.data.data.accessToken && response.data.data.refreshToken) {
      await SecureStore.setItemAsync(
        "accessToken",
        response.data.data.accessToken
      );
      await SecureStore.setItemAsync(
        "refreshToken",
        response.data.data.refreshToken
      );
    }

    return response.data;
  },

  // Resend OTP
  async resendOTP(phoneNumber: string): Promise<AuthResponse> {
    const response = await api.post("/auth/resend-otp", { phoneNumber });
    return response.data;
  },

  // Get user profile
  async getProfile(): Promise<{ data: User }> {
    const response = await api.get("/auth/profile");
    return response.data;
  },

  // Get detailed profile
  async getDetailedProfile(): Promise<any> {
    const response = await api.get("/auth/me");
    return response.data;
  },

  // Logout
  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      // Continue with local logout even if API call fails
    } finally {
      await SecureStore.deleteItemAsync("accessToken");
      await SecureStore.deleteItemAsync("refreshToken");
    }
  },

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    const token = await SecureStore.getItemAsync("accessToken");
    return !!token;
  },

  // Get stored tokens
  async getStoredTokens(): Promise<{
    accessToken: string | null;
    refreshToken: string | null;
  }> {
    const accessToken = await SecureStore.getItemAsync("accessToken");
    const refreshToken = await SecureStore.getItemAsync("refreshToken");
    return { accessToken, refreshToken };
  },
};

export default authService;
