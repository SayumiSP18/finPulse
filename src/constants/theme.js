// src/constants/theme.js
// One place for all colors, spacing and sizes, so every screen looks the same.

export const colors = {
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
  elevation: 2, // Android uses elevation instead of shadow props
};
