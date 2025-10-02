// Configuration constants for the app

// API Configuration
export const API_CONFIG = {
  // Update this with your backend URL
  // For development, use your local IP address or ngrok URL
  // For production, use your deployed backend URL
  BASE_URL: __DEV__
    ? "https://sojournbackend.onrender.com/api" // Development (removed trailing slash)
    : "https://sojournbackend.onrender.com/api", // Production (removed trailing slash)

  TIMEOUT: 10000, // 10 seconds
};

// App Configuration
export const APP_CONFIG = {
  NAME: "Sojourn",
  VERSION: "1.0.0",
};

// Auth Configuration
export const AUTH_CONFIG = {
  OTP_LENGTH: 4,
  OTP_RESEND_TIMEOUT: 30, // seconds
  TOKEN_REFRESH_THRESHOLD: 5 * 60 * 1000, // 5 minutes in milliseconds
};

// Color Configuration
export const COLORS = {
  primary: "#014c40",
  primaryLight: "#1a6b5d",
  primaryDark: "#003329",
  primarySoft: "#e6f2f0",

  secondary: "#10b981",
  secondaryLight: "#34d399",
  secondaryDark: "#059669",

  accent: "#0ea5e9",
  accentLight: "#38bdf8",
  accentDark: "#0284c7",

  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",

  gray: {
    50: "#f9fafb",
    100: "#f3f4f6",
    200: "#e5e7eb",
    300: "#d1d5db",
    400: "#9ca3af",
    500: "#6b7280",
    600: "#4b5563",
    700: "#374151",
    800: "#1f2937",
    900: "#111827",
  },

  white: "#ffffff",
  black: "#000000",
};
