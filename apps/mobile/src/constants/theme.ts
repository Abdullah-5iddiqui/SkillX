export const COLORS = {
  navy: "#122838",
  navyLight: "#173A52",
  teal: "#173A52",
  tealLight: "#EDD8BD",
  gold: "#8A6A3B",
  goldLight: "#E4D1AF",
  beige: "#E4D1AF",
  sand: "#EDD8BD",
  cream: "#EBDAC5",
  taupe: "#E9DCCF",
  slate50: "#F6F1EB",
  slate100: "#EBDAC5",
  slate200: "#E9DCCF",
  slate300: "#D7C5B3",
  slate400: "#7A6F64",
  slate500: "#5C544C",
  slate600: "#3D4C59",
  slate700: "#243B4D",
  slate800: "#173A52",
  slate900: "#122838",
  success: "#10B981",
  danger: "#EF4444",
  warning: "#D97706"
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
    text: COLORS.slate900,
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
