import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

export const setTokens = async (
  accessToken: string,
  refreshToken: string
): Promise<void> => {
  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  } catch (error) {
    throw new Error("Failed to store tokens");
  }
};

export const getToken = async (
  type: "access" | "refresh"
): Promise<string | null> => {
  try {
    const key = type === "access" ? ACCESS_TOKEN_KEY : REFRESH_TOKEN_KEY;
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    return null;
  }
};

export const clearTokens = async (): Promise<void> => {
  try {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  } catch (error) {
    // Silently handle errors
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return getToken("access");
};

export const getRefreshToken = async (): Promise<string | null> => {
  return getToken("refresh");
};
