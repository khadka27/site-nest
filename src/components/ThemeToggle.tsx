"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { Sun, Moon } from "lucide-react";

const BACK: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    setMounted(true);
    const hasDark = document.documentElement.classList.contains("dark");
    setIsDark(hasDark);

    const onThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ isDark: boolean }>;
      if (customEvent.detail && typeof customEvent.detail.isDark === "boolean") {
        setIsDark(customEvent.detail.isDark);
      } else {
        setIsDark(document.documentElement.classList.contains("dark"));
      }
    };

    window.addEventListener("sitenest-theme-changed", onThemeChange);
    return () => {
      window.removeEventListener("sitenest-theme-changed", onThemeChange);
    };
  }, []);

  const toggleTheme = () => {
    const currentIsDark = document.documentElement.classList.contains("dark");
    const nextDark = !currentIsDark;

    const flip = () => {
      setIsDark(nextDark);
      if (nextDark) {
        document.documentElement.classList.add("dark");
        try {
          localStorage.setItem("sitenest_theme", "dark");
        } catch {}
      } else {
        document.documentElement.classList.remove("dark");
        try {
          localStorage.setItem("sitenest_theme", "light");
        } catch {}
      }
      window.dispatchEvent(
        new CustomEvent("sitenest-theme-changed", { detail: { isDark: nextDark } })
      );
    };

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (!doc.startViewTransition || reduce) {
      flip();
      return;
    }

    doc.startViewTransition(() => {
      flushSync(flip);
    });
  };

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-full bg-[#121212] dark:bg-white/10 opacity-60 shrink-0" />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="group relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#121212] text-[#f6f6f4] shadow-[inset_0_0_0_1px_rgba(255,255,255,.14),0_10px_24px_-10px_rgba(10,20,30,.55)] hover:bg-[#1f1f1f] dark:bg-white/10 dark:text-[#ededeb] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,.1)] dark:hover:bg-white/16 transition-colors cursor-pointer shrink-0"
    >
      <motion.span
        key={isDark ? "dark" : "light"}
        className="inline-flex items-center justify-center"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: BACK }}
      >
        {isDark ? (
          <Sun size={17} aria-hidden="true" />
        ) : (
          <Moon size={17} aria-hidden="true" />
        )}
      </motion.span>
    </button>
  );
}
