import { api } from "./api";
import * as SecureStore from "expo-secure-store";

export interface User {
  id: string;
  phoneNumber: string;
  role: string;
  isActive: boolean;
  name?: string;
  email?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SendOTPResponse {
  success: boolean;
  message: string;
  verificationId: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface VerifyOTPRequest {
  phoneNumber: string;
  verificationId: string;
  code: string;
}

class AuthService {
  async sendOTP(phoneNumber: string): Promise<SendOTPResponse> {
    try {
      const response = await api.post("/auth/send-otp", {
        phoneNumber: phoneNumber,
      });

      return {
        success: true,
        message: response.data.message || "OTP sent successfully",
        verificationId: response.data.data.verificationId,
      };
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Failed to send OTP";
      throw new Error(errorMessage);
    }
  }

  async verifyOTP(
    phoneNumber: string,
    verificationId: string,
    code: string
  ): Promise<AuthResponse> {
    try {
      const requestData: VerifyOTPRequest = {
        phoneNumber,
        verificationId,
        code,
      };

      const response = await api.post("/auth/verify-otp", requestData);

      const { user, accessToken, refreshToken } = response.data.data;

      // Store tokens
      await SecureStore.setItemAsync("accessToken", accessToken);
      await SecureStore.setItemAsync("refreshToken", refreshToken);

      return {
        success: true,
        message: response.data.message || "Login successful",
        user,
        accessToken,
        refreshToken,
      };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Invalid OTP";
      throw new Error(errorMessage);
    }
  }

  async refreshTokens(): Promise<string | null> {
    try {
      const refreshToken = await SecureStore.getItemAsync("refreshToken");
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      const response = await api.post("/auth/refresh", {
        refreshToken,
      });

      const { accessToken, refreshToken: newRefreshToken } = response.data;

      await SecureStore.setItemAsync("accessToken", accessToken);
      await SecureStore.setItemAsync("refreshToken", newRefreshToken);

      return accessToken;
    } catch (error: any) {
      await this.logout();
      return null;
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const accessToken = await SecureStore.getItemAsync("accessToken");
      if (!accessToken) {
        return null;
      }

      const response = await api.get("/auth/profile", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data.data;
    } catch (error: any) {
      return null;
    }
  }

  async logout(): Promise<void> {
    try {
      const accessToken = await SecureStore.getItemAsync("accessToken");
      if (accessToken) {
        // Call logout endpoint with token
        await api.post(
          "/auth/logout",
          {},
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
      }
    } catch (error: any) {
      // Silently handle logout errors
    } finally {
      // Always clear local tokens
      await SecureStore.deleteItemAsync("accessToken");
      await SecureStore.deleteItemAsync("refreshToken");
    }
  }

  async isTokenValid(): Promise<boolean> {
    try {
      const accessToken = await SecureStore.getItemAsync("accessToken");
      if (!accessToken) return false;

      // Try to get current user to validate token
      const user = await this.getCurrentUser();
      return user !== null;
    } catch (error) {
      return false;
    }
  }

  async resendOTP(phoneNumber: string): Promise<SendOTPResponse> {
    // Resend OTP is same as send OTP
    return this.sendOTP(phoneNumber);
  }

  async isAuthenticated(): Promise<boolean> {
    return this.isTokenValid();
  }

  async getProfile(): Promise<{ data: User }> {
    try {
      const accessToken = await SecureStore.getItemAsync("accessToken");
      if (!accessToken) {
        throw new Error("No access token available");
      }

      const response = await api.get("/auth/profile", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.data.data) {
        throw new Error("User data not found");
      }

      return { data: response.data.data };
    } catch (error: any) {
      throw new Error("Failed to get user profile");
    }
  }
}

// Create and export a singleton instance
const authService = new AuthService();
export default authService;

// Named exports for convenience
export const sendOTP = authService.sendOTP.bind(authService);
export const verifyOTP = authService.verifyOTP.bind(authService);
export const refreshTokens = authService.refreshTokens.bind(authService);
export const getCurrentUser = authService.getCurrentUser.bind(authService);
export const logout = authService.logout.bind(authService);
export const isTokenValid = authService.isTokenValid.bind(authService);
export const resendOTP = authService.resendOTP.bind(authService);
export const isAuthenticated = authService.isAuthenticated.bind(authService);
export const getProfile = authService.getProfile.bind(authService);
