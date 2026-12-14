"use client";

import { useEffect, useState } from "react";
import CorbelDashboard, { type CorbelTheme } from "@/components/ui/corbel-sales-dashboard";

interface AdminCorbelWrapperProps {
  storeName?: string;
  ownerName?: string;
}

export function AdminCorbelWrapper({
  storeName = "Top Supplements Online",
  ownerName = "Admin",
}: AdminCorbelWrapperProps) {
  const [theme, setTheme] = useState<CorbelTheme>("light");

  useEffect(() => {
    const html = document.documentElement;
    const sync = () => {
      setTheme(html.classList.contains("dark") ? "dark" : "light");
    };
    sync();

    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });

    const onThemeEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ isDark?: boolean }>).detail;
      if (typeof detail?.isDark === "boolean") {
        setTheme(detail.isDark ? "dark" : "light");
      } else {
        sync();
      }
    };
    window.addEventListener("sitenest-theme-changed", onThemeEvent);

    return () => {
      mo.disconnect();
      window.removeEventListener("sitenest-theme-changed", onThemeEvent);
    };
  }, []);

  const handleCorbelThemeChange = (next: CorbelTheme) => {
    setTheme(next);
    const isDark = next === "dark";
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    try {
      localStorage.setItem("sitenest_theme", next);
    } catch {}
    window.dispatchEvent(
      new CustomEvent("sitenest-theme-changed", { detail: { isDark } })
    );
  };

  return (
    <CorbelDashboard
      storeName={storeName}
      ownerName={ownerName}
      palette="mono"
      theme={theme}
      onThemeChange={handleCorbelThemeChange}
      embedded
      className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] shadow-sm"
    />
  );
}
