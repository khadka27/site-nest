"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu as MenuIcon, UploadCloud } from "lucide-react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import ThemeToggle from "@/components/ThemeToggle";

interface AdminShellProps {
  userName: string;
  children: React.ReactNode;
}

export default function AdminShell({ userName, children }: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <div className="flex h-screen bg-[#F9FAFB] dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] overflow-hidden font-sans transition-colors duration-200">
      {/* Desktop Sidebar (single unified sidebar) */}
      <AdminSidebar />

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">
            <AdminSidebar
              isMobileDrawer
              onNavigate={() => setMobileOpen(false)}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Single Unified Admin Top Bar */}
        <header className="h-16 border-b border-[#E5E7EB] dark:border-[#27272A] bg-white/95 dark:bg-[#121214]/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin navigation"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors cursor-pointer shrink-0"
            >
              <MenuIcon className="h-4 w-4" />
            </button>
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] px-3 py-1 rounded-full truncate">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] shrink-0" />
              Top Supplements Online · Admin
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#6B7280] dark:text-[#A1A1AA] shrink-0">
            <span className="hidden sm:flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              PostgreSQL live
            </span>
            <span className="hidden md:inline border-l border-[#E5E7EB] dark:border-[#27272A] pl-3 text-[#111827] dark:text-[#F9FAFB] font-medium">
              {userName}
            </span>

            <Link
              href="/dashboard/sites/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-3.5 sm:px-4 py-2 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-all"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Deploy site</span>
              <span className="sm:hidden">Deploy</span>
            </Link>

            <ThemeToggle />
          </div>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
