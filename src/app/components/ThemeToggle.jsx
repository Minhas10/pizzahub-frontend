"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "pizzahub-theme";
const THEME_EVENT = "pizzahub-theme-change";

function subscribe(callback) {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e) => {
    if (!e.key || e.key === STORAGE_KEY) callback();
  };
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot() {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot() {
  return "light";
}

export default function ThemeToggle({ showLabel = false, className = "" }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isDark = theme === "dark";

  function toggleTheme() {
    const next = isDark ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--color-cream)]/35 bg-[var(--color-cream)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--color-cream)] transition-colors hover:border-[var(--color-cream)]/70 hover:bg-[var(--color-cream)]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-cream)] ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[var(--color-accent)]" />
      ) : (
        <Moon className="h-4 w-4 text-[var(--color-cream)]" />
      )}
      {showLabel ? (
        <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
      ) : (
        <span className="sr-only">
          {isDark ? "Switch to light mode" : "Switch to dark mode"}
        </span>
      )}
    </button>
  );
}
