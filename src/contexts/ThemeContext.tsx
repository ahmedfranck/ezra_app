import React, { createContext, useContext } from "react";
import { AppColors, darkColors, lightColors } from "../constants/theme";

interface ThemeContextValue {
  colors: AppColors;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: lightColors,
  isDark: false
});

interface Props {
  isDark: boolean;
  children: React.ReactNode;
}

export const ThemeProvider = ({ isDark, children }: Props): React.ReactElement => {
  const value: ThemeContextValue = {
    colors: isDark ? darkColors : lightColors,
    isDark
  };
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => useContext(ThemeContext);
