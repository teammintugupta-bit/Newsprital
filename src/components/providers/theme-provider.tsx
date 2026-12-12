"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Theme = "light" | "dark";
const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({
  theme: "light",
  toggle: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    // React state has to start as "light" to match the server-rendered HTML
    // (no access to localStorage/matchMedia during SSR), so syncing it to
    // the real stored/system preference necessarily happens post-mount here
    // — the inline script in layout.tsx already set the actual `dark` class
    // on <html> before paint, so there's no visible flash; this just brings
    // React's own state (e.g. the header's sun/moon icon) in line with it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  function toggle() {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      document.documentElement.classList.add("theme-transition");
      document.documentElement.classList.toggle("dark", next === "dark");
      window.localStorage.setItem("theme", next);
      window.setTimeout(() => document.documentElement.classList.remove("theme-transition"), 400);
      return next;
    });
  }

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}
