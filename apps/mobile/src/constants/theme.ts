export const COLORS = {
  navy: "#1A365D",
  navyLight: "#2B4C7E",
  teal: "#0D9488",
  tealLight: "#CCFBF1",
  gold: "#B45309",
  goldLight: "#FEF3C7",
  slate50: "#F8FAFC",
  slate100: "#F1F5F9",
  slate200: "#E2E8F0",
  slate300: "#CBD5E1",
  slate400: "#94A3B8",
  slate500: "#64748B",
  slate600: "#475569",
  slate700: "#334155",
  slate800: "#1E293B",
  slate900: "#0F172A",
  success: "#10B981",
  danger: "#EF4444",
  warning: "#F59E0B"
} as const;

export const Theme = {
  colors: {
    primary: COLORS.navy,
    primaryLight: COLORS.navyLight,
    accent: COLORS.teal,
    accentLight: COLORS.tealLight,
    gold: COLORS.gold,
    goldLight: COLORS.goldLight,
    background: COLORS.slate50,
    card: "#FFFFFF",
    text: COLORS.slate800,
    textLight: COLORS.slate600,
    muted: COLORS.slate500,
    border: COLORS.slate200,
    success: COLORS.success,
    danger: COLORS.danger,
    warning: COLORS.warning
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999
  }
};
