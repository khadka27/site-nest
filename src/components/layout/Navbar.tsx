"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Layers, Menu as MenuIcon, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: "Ingredients", href: "/ingredients" },
    { label: "Articles", href: "/articles" },
    { label: "Authors", href: "/authors" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-3 sm:top-4 z-50 w-full px-3 sm:px-6 pointer-events-none mb-2">
      <div
        className={cn(
          "pointer-events-auto mx-auto transition-all duration-300 ease-out rounded-full border backdrop-blur-xl flex items-center justify-between gap-2",
          scrolled
            ? "max-w-4xl h-12 px-2 sm:px-3 bg-[#111827]/95 dark:bg-[#18181B]/95 border-white/15 text-white shadow-[0_14px_38px_rgba(0,0,0,0.24)]"
            : "max-w-6xl h-14 px-2.5 sm:px-4 bg-white/90 dark:bg-[#121214]/90 border-[#E5E7EB] dark:border-[#27272A] text-[#111827] dark:text-[#F9FAFB] shadow-[0_6px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
        )}
      >
        {/* Brand Capsule */}
        <Link
          href="/"
          className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full group shrink-0"
        >
          <div
            className={cn(
              "flex items-center justify-center rounded-full transition-all duration-300 group-hover:scale-105",
              scrolled
                ? "h-7 w-7 bg-white text-[#111827]"
                : "h-8 w-8 bg-[#111827] text-white dark:bg-white dark:text-[#111827]"
            )}
          >
            <Layers className="h-4 w-4" />
          </div>
          <span className="font-extrabold tracking-tight text-sm sm:text-[15px] whitespace-nowrap flex items-center gap-1.5">
            <span>Top Supplements</span>
            <span
              className={cn(
                "text-[10px] font-mono uppercase tracking-wider font-semibold hidden sm:inline",
                scrolled ? "text-gray-300" : "text-[#6B7280] dark:text-[#9CA3AF]"
              )}
            >
              Online
            </span>
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#10B981] shrink-0"
              aria-hidden="true"
            />
          </span>
        </Link>

        {/* Desktop Dynamic Island Nav Pills */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-1.5">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200",
                  active
                    ? scrolled
                      ? "bg-white text-[#111827] shadow-xs"
                      : "bg-[#111827] text-white dark:bg-white dark:text-[#111827] shadow-xs"
                    : scrolled
                    ? "text-gray-300 hover:text-white hover:bg-white/10"
                    : "text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white hover:bg-[#F3F4F6] dark:hover:bg-[#18181B]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <ThemeToggle />

          {/* Mobile Expand Island Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className={cn(
              "md:hidden flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer",
              scrolled
                ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                : "border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB]"
            )}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Mobile Dynamic Island Menu */}
      {mobileMenuOpen && (
        <div
          className={cn(
            "pointer-events-auto md:hidden mt-2.5 mx-auto max-w-md rounded-3xl border backdrop-blur-xl p-3 shadow-2xl transition-all",
            scrolled
              ? "bg-[#111827]/95 dark:bg-[#18181B]/95 border-white/15 text-white"
              : "bg-white/95 dark:bg-[#121214]/95 border-[#E5E7EB] dark:border-[#27272A] text-[#111827] dark:text-[#F9FAFB]"
          )}
        >
          <div className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all",
                    active
                      ? scrolled
                        ? "bg-white text-[#111827]"
                        : "bg-[#111827] text-white dark:bg-white dark:text-[#111827]"
                      : scrolled
                      ? "text-gray-300 hover:bg-white/10 hover:text-white"
                      : "text-[#4B5563] dark:text-[#A1A1AA] hover:bg-[#F3F4F6] dark:hover:bg-[#18181B]"
                  )}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
