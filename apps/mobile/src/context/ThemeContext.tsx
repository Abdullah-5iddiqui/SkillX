import React, { createContext, useContext, useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";

const THEME_KEY = "skillx_dark_mode";

export interface AppThemeColors {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textSecondary: string;
  muted: string;
  primaryBtn: string;
  primaryBtnText: string;
  badgeBg: string;
  badgeText: string;
  headerBg: string;
  headerText: string;
  gold: string;
  danger: string;
  success: string;
}

const LIGHT_COLORS: AppThemeColors = {
  bg: "#F6F1EB",
  surface: "#FFFFFF",
  surfaceAlt: "#EBDAC5",
  border: "#E9DCCF",
  text: "#122838",
  textSecondary: "#173A52",
  muted: "#5C544C",
  primaryBtn: "#122838",
  primaryBtnText: "#E4D1AF",
  badgeBg: "#EDD8BD",
  badgeText: "#122838",
  headerBg: "#FFFFFF",
  headerText: "#122838",
  gold: "#8A6A3B",
  danger: "#EF4444",
  success: "#10B981",
};

const DARK_COLORS: AppThemeColors = {
  bg: "#122838",
  surface: "#173A52",
  surfaceAlt: "#0E1F2C",
  border: "#264D68",
  text: "#EDD8BD",
  textSecondary: "#E4D1AF",
  muted: "#B8A896",
  primaryBtn: "#E4D1AF",
  primaryBtnText: "#122838",
  badgeBg: "#0E1F2C",
  badgeText: "#E4D1AF",
  headerBg: "#122838",
  headerText: "#EDD8BD",
  gold: "#E4D1AF",
  danger: "#F87171",
  success: "#34D399",
};

interface ThemeContextValue {
  isDark: boolean;
  toggleDark: () => void;
  colors: AppThemeColors;
}

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  toggleDark: () => {},
  colors: LIGHT_COLORS,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(THEME_KEY)
      .then((val) => {
        if (val === "true") setIsDark(true);
      })
      .catch(() => {});
  }, []);

  const toggleDark = () => {
    setIsDark((prev) => {
      const next = !prev;
      SecureStore.setItemAsync(THEME_KEY, String(next)).catch(() => {});
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{
        isDark,
        toggleDark,
        colors: isDark ? DARK_COLORS : LIGHT_COLORS,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
