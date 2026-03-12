export const lightColors = {
  primary: "#2563EB",
  success: "#10B981",
  danger: "#F59E0B",
  background: "#F9FAFB",
  card: "#FFFFFF",
  textPrimary: "#111827",
  textSecondary: "#6B7280",
  border: "#E5E7EB",
  muted: "#EEF2FF"
};

export const darkColors = {
  primary: "#60A5FA",
  success: "#34D399",
  danger: "#FCD34D",
  background: "#0F172A",
  card: "#1E293B",
  textPrimary: "#F1F5F9",
  textSecondary: "#94A3B8",
  border: "#334155",
  muted: "#1E3A5F"
};

// Kept for backward compat — prefer useTheme() in components
export const colors = lightColors;

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999
};

export type AppColors = typeof lightColors;
