import { createContext, useContext, useEffect, useState } from "react";

// The three looks from the Marvel "Gallery Edition" style guides.
export const THEMES = [
  { id: "Iconic", label: "Iconic", hint: "Team iconography, bold type" },
  { id: "Retro", label: "Retro", hint: "1970s aged comic print" },
  { id: "Neon", label: "Neon", hint: "1980s geometric glow" },
];

const STORAGE_KEY = "doomsday-theme";
const ThemeContext = createContext(null);

function readStoredTheme() {
  // Storage can throw in private windows, so fall back quietly.
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (THEMES.some((item) => item.id === saved)) {
      return saved;
    }
  } catch {
    return "Iconic";
  }
  return "Iconic";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readStoredTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore — the theme just won't persist
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
