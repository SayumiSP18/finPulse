// src/constants/theme.js
// One place for all colors, spacing and sizes, so every screen looks the same.

export const lightColors = {
  primary: "#4F46E5",
  primaryLight: "#EEF2FF",
  income: "#16A34A",
  expense: "#DC2626",
  warning: "#F59E0B",
  background: "#F5F7FB",
  card: "#FFFFFF",
  text: "#111827",
  textMuted: "#6B7280",
  border: "#E5E7EB",
  white: "#FFFFFF",
};

export const darkColors = {
  primary: "#6366F1",
  primaryLight: "#1E1B4B",
  income: "#22C55E",
  expense: "#EF4444",
  warning: "#FBBF24",
  background: "#0F172A",
  card: "#1E293B",
  text: "#F9FAFB",
  textMuted: "#9CA3AF",
  border: "#334155",
  white: "#FFFFFF",
};

export const colors = lightColors;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };

export const fontSize = {
  small: 12,
  body: 14,
  subtitle: 16,
  title: 20,
  heading: 28,
};

export const shadow = {
  shadowColor: "#000",
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
};
