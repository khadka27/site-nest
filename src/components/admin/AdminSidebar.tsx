"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  GitBranch,
  Users,
  Tags,
  FileText,
  Sliders,
  Menu,
  Image as ImageIcon,
  Network,
  Settings,
  ScrollText,
  LogOut,
  Layers,
  ArrowLeft,
  UploadCloud,
  BookOpen,
  UserCheck,
  FlaskConical,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  onNavigate?: () => void;
  onCloseMobile?: () => void;
  isMobileDrawer?: boolean;
}

export default function AdminSidebar({
  onNavigate,
  onCloseMobile,
  isMobileDrawer = false,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const navSections = [
    {
      title: "Core",
      items: [
        { label: "Overview", href: "/admin", icon: LayoutDashboard },
        { label: "All Websites", href: "/admin/sites", icon: Globe },
        { label: "Deployments", href: "/admin/deployments", icon: GitBranch },
        { label: "Users & Roles", href: "/admin/users", icon: Users },
      ],
    },
    {
      title: "CMS & Content",
      items: [
        { label: "Articles CMS", href: "/admin/articles", icon: BookOpen },
        { label: "Ingredients CMS", href: "/admin/ingredients", icon: FlaskConical },
        { label: "Authors CMS", href: "/admin/authors", icon: UserCheck },
        { label: "Homepage CMS", href: "/admin/homepage", icon: Sliders },
        { label: "Categories", href: "/admin/categories", icon: Tags },
        { label: "Static Pages", href: "/admin/pages", icon: FileText },
        { label: "Navigation Menus", href: "/admin/menus", icon: Menu },
        { label: "Media Library", href: "/admin/media", icon: ImageIcon },
      ],
    },
    {
      title: "Infrastructure",
      items: [
        { label: "Domains & DNS", href: "/admin/domains", icon: Network },
        { label: "Platform Settings", href: "/admin/settings", icon: Settings },
        { label: "Activity Logs", href: "/admin/logs", icon: ScrollText },
      ],
    },
  ];

  return (
    <aside
      className={cn(
        "w-64 border-r border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] flex flex-col justify-between p-4 shrink-0 overflow-y-auto transition-colors duration-200",
        isMobileDrawer ? "h-full shadow-2xl" : "hidden lg:flex"
      )}
    >
      <div>
        {/* Admin Header */}
        <div className="flex items-center justify-between px-2.5 py-2 mb-4">
          <Link
            href="/admin"
            onClick={onNavigate}
            className="flex items-center gap-2.5 font-bold text-lg text-[#111827] dark:text-[#F9FAFB]"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827] shadow-xs">
              <Layers className="h-4 w-4" />
            </div>
            <span className="font-extrabold tracking-tight">SiteAdmin</span>
          </Link>
          {isMobileDrawer && onCloseMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-[#18181B] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span className="text-[11px] font-mono bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA] border border-[#E5E7EB] dark:border-[#27272A] px-2 py-0.5 rounded-full font-medium">
              Live
            </span>
          )}
        </div>

        {/* Primary Action: Deploy New Site */}
        <Link
          href="/dashboard/sites/new"
          onClick={onNavigate}
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 mb-3 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] text-white dark:text-[#111827] text-xs font-semibold shadow-xs transition-all"
        >
          <UploadCloud className="h-4 w-4" />
          Deploy new product
        </Link>

        {/* Back to User Dashboard */}
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2 px-3 py-2 mb-5 rounded-xl text-xs font-medium text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white bg-[#F9FAFB] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Workspace view
        </Link>

        {/* Navigation Sections */}
        <div className="space-y-5">
          {navSections.map((section) => (
            <div key={section.title}>
              <div className="px-3 pb-1.5 text-[11px] font-semibold text-[#9CA3AF] dark:text-[#71717A]">
                {section.title}
              </div>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors",
                        active
                          ? "bg-[#F3F4F6] dark:bg-[#27272A] text-[#111827] dark:text-white font-semibold"
                          : "text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active
                            ? "text-[#111827] dark:text-white"
                            : "text-[#9CA3AF] dark:text-[#71717A]"
                        )}
                      />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Logout button */}
      <div className="pt-4 mt-4 border-t border-[#E5E7EB] dark:border-[#27272A]">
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
