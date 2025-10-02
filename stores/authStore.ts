import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import authService, {
  User,
  SendOTPResponse,
  AuthResponse,
} from "../services/authService";

interface AuthState {
  // State
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  verificationId: string | null;

  // Actions
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setVerificationId: (id: string | null) => void;
  clearError: () => void;

  // Auth actions
  sendOTP: (phoneNumber: string) => Promise<boolean>;
  resendOTP: (phoneNumber: string) => Promise<boolean>;
  login: (phoneNumber: string, otp: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isLoading: true,
      isAuthenticated: false,
      error: null,
      verificationId: null,

      // Basic setters
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      setVerificationId: (verificationId) => set({ verificationId }),
      clearError: () => set({ error: null }),

      // Send OTP
      sendOTP: async (phoneNumber: string): Promise<boolean> => {
        try {
          set({ error: null });
          const response: SendOTPResponse = await authService.sendOTP(
            phoneNumber
          );

          if (response.success && response.verificationId) {
            set({ verificationId: response.verificationId });
            return true;
          }
          return false;
        } catch (error: any) {
          const errorMessage = error.message || "Failed to send OTP";
          set({ error: errorMessage });
          return false;
        }
      },

      // Resend OTP
      resendOTP: async (phoneNumber: string): Promise<boolean> => {
        try {
          set({ error: null });
          const response: SendOTPResponse = await authService.resendOTP(
            phoneNumber
          );

          if (response.success && response.verificationId) {
            set({ verificationId: response.verificationId });
            return true;
          }
          return false;
        } catch (error: any) {
          const errorMessage = error.message || "Failed to resend OTP";
          set({ error: errorMessage });
          return false;
        }
      },

      // Login/Verify OTP
      login: async (phoneNumber: string, otp: string): Promise<boolean> => {
        try {
          set({ isLoading: true, error: null });

          const { verificationId } = get();
          if (!verificationId) {
            set({
              error: "Verification ID not found. Please request OTP again.",
            });
            return false;
          }

          const response: AuthResponse = await authService.verifyOTP(
            phoneNumber,
            verificationId,
            otp
          );

          if (response.success && response.user) {
            set({
              user: response.user,
              isAuthenticated: true,
              verificationId: null, // Clear verification ID after successful login
              error: null,
            });
            return true;
          }
          return false;
        } catch (error: any) {
          console.error("Error during login:", error);
          const errorMessage =
            error.response?.data?.message || "Login failed. Please try again.";
          set({ error: errorMessage });
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      // Logout
      logout: async (): Promise<void> => {
        try {
          set({ isLoading: true });
          await authService.logout();
          set({
            user: null,
            isAuthenticated: false,
            verificationId: null,
            error: null,
          });
        } catch (error) {
          console.error("Error during logout:", error);
          // Force logout locally even if API call fails
          set({
            user: null,
            isAuthenticated: false,
            verificationId: null,
            error: null,
          });
        } finally {
          set({ isLoading: false });
        }
      },

      // Refresh user data
      refreshUser: async (): Promise<void> => {
        try {
          const { isAuthenticated } = get();
          if (isAuthenticated) {
            const { data: userData } = await authService.getProfile();
            set({ user: userData });
          }
        } catch (error) {
          console.error("Error refreshing user:", error);
          // If refresh fails, user might need to login again
          await get().logout();
        }
      },

      // Check authentication status on app start
      checkAuthStatus: async (): Promise<void> => {
        try {
          set({ isLoading: true });
          const authenticated = await authService.isAuthenticated();

          if (authenticated) {
            try {
              const { data: userData } = await authService.getProfile();
              set({
                user: userData,
                isAuthenticated: true,
                error: null,
              });
            } catch (error) {
              // Token might be invalid, clear it
              await authService.logout();
              set({
                user: null,
                isAuthenticated: false,
                error: null,
              });
            }
          } else {
            set({
              user: null,
              isAuthenticated: false,
              error: null,
            });
          }
        } catch (error) {
          console.error("Error checking auth status:", error);
          set({
            user: null,
            isAuthenticated: false,
            error: null,
          });
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist user data and authentication status
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
