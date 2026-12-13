"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderGit2,
  UploadCloud,
  Settings,
  User,
  LogOut,
  Layers,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardSidebarProps {
  userRole?: string;
}

export default function DashboardSidebar({ userRole }: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdminUser = userRole === "ADMIN" || userRole === "SUPER_ADMIN";

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const navItems = [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "My Websites", href: "/dashboard/sites", icon: FolderGit2 },
    ...(isAdminUser
      ? [{ label: "Deploy New Site", href: "/dashboard/sites/new", icon: UploadCloud, highlight: true }]
      : []),
    { label: "Account Settings", href: "/dashboard/settings", icon: Settings },
    { label: "User Profile", href: "/dashboard/profile", icon: User },
  ];

  return (
    <aside className="w-64 border-r border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] flex flex-col justify-between p-4 shrink-0 transition-colors duration-200">
      <div>
        {/* Brand */}
        <Link
          href={isAdminUser ? "/admin" : "/dashboard"}
          className="flex items-center gap-2.5 px-2.5 py-2 font-bold text-lg text-[#111827] dark:text-[#F9FAFB] mb-5"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827]">
            <Layers className="h-4 w-4" />
          </div>
          <span className="font-extrabold tracking-tight">
            {isAdminUser ? "SiteAdmin" : "SiteNest"}
          </span>
        </Link>

        {/* Navigation list */}
        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[11px] font-semibold text-[#9CA3AF] dark:text-[#71717A]">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors",
                  active
                    ? "bg-[#F3F4F6] dark:bg-[#27272A] text-[#111827] dark:text-white font-semibold"
                    : item.highlight
                    ? "bg-[#111827] text-white dark:bg-white dark:text-[#111827] hover:bg-[#1F2937] dark:hover:bg-[#E5E7EB] my-1.5 font-semibold"
                    : "text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active
                      ? "text-[#111827] dark:text-white"
                      : item.highlight
                      ? "text-white dark:text-[#111827]"
                      : "text-[#9CA3AF] dark:text-[#71717A]"
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Admin Link if role permits */}
        {isAdminUser && (
          <div className="mt-6 pt-6 border-t border-[#E5E7EB] dark:border-[#27272A]">
            <div className="px-3 pb-1.5 text-[11px] font-semibold text-[#9CA3AF] dark:text-[#71717A]">
              Administration
            </div>
            <Link
              href="/admin"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#111827] dark:text-[#F9FAFB] bg-[#F9FAFB] dark:bg-[#18181B] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] border border-[#E5E7EB] dark:border-[#27272A] transition-colors"
            >
              <Shield className="h-4 w-4 text-[#6B7280] dark:text-[#A1A1AA]" />
              Admin Portal
            </Link>
          </div>
        )}
      </div>

      {/* Footer / Logout */}
      <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#27272A] space-y-1">
        {isAdminUser ? (
          <Link
            href="/admin"
            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[#111827] dark:text-white font-semibold hover:bg-[#F9FAFB] dark:hover:bg-[#18181B] transition-colors"
          >
            <span>Admin Center</span>
            <span className="text-[10px] font-mono text-[#6B7280] dark:text-[#A1A1AA]">Portal</span>
          </Link>
        ) : (
          <Link
            href="/products"
            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white hover:bg-[#F9FAFB] dark:hover:bg-[#18181B] transition-colors"
          >
            <span>Product Catalog</span>
            <span className="text-[10px] font-mono text-[#6B7280] dark:text-[#A1A1AA]">Public</span>
          </Link>
        )}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#EF4444] hover:bg-[#FEF2F2] dark:hover:bg-[#EF4444]/10 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
