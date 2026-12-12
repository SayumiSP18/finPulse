// src/context/ThemeContext.js
// Holds light/dark mode. Any screen reads the current colors with useTheme().
// The choice is saved on the phone (AsyncStorage), so it survives an app restart.

import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { darkColors, lightColors } from "../constants/theme";

const THEME_KEY = "finpulse:darkTheme";

const ThemeContext = createContext({
  dark: false,
  setDark: () => {},
  colors: lightColors,
});

export function ThemeProvider({ children }) {
  const [dark, setDarkState] = useState(false);

  // Load the saved choice once when the app starts
  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then((saved) => {
        if (saved === "true") setDarkState(true);
      })
      .catch(() => {}); // if reading fails, just stay in light mode
  }, []);

  const setDark = useCallback((value) => {
    setDarkState(value);
    AsyncStorage.setItem(THEME_KEY, String(value)).catch(() => {});
  }, []);

  // useMemo: screens only re-render when the theme really changes
  const value = useMemo(
    () => ({ dark, setDark, colors: dark ? darkColors : lightColors }),
    [dark, setDark],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
