import axios from "axios";
import Constants from "expo-constants";
import { getToken } from "./authStorage";

function resolveApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // Automatically detect the host machine's LAN IP when running in Expo Go on a physical phone
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const hostIp = hostUri.split(":")[0];
    if (hostIp) {
      return `http://${hostIp}:5000/api/v1`;
    }
  }

  return "http://10.0.2.2:5000/api/v1";
}

export const API_BASE_URL = resolveApiBaseUrl();

export const mobileApiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

mobileApiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await getToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.warn("Failed to retrieve token from SecureStore", e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);
