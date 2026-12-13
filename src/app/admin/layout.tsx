import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import AdminSidebar from "@/components/admin/AdminSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import Link from "next/link";
import { UploadCloud } from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/admin");
  }

  if (!isAdmin(user.role)) {
    redirect("/dashboard");
  }

  return (
    <div className="flex h-screen bg-[#F9FAFB] dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] overflow-hidden font-sans transition-colors duration-200">
      <AdminSidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Admin Top bar */}
        <header className="h-16 border-b border-[#E5E7EB] dark:border-[#27272A] bg-white/95 dark:bg-[#121214]/95 backdrop-blur-sm px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] px-3 py-1 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              Control Center
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
            <span className="hidden sm:flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#10B981]"></span>
              Database ready
            </span>
            <span className="hidden md:inline border-l border-[#E5E7EB] dark:border-[#27272A] pl-4 text-[#111827] dark:text-[#F9FAFB] font-medium">
              {user.name}
            </span>

            <Link
              href="/dashboard/sites/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-4 py-2 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-all"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              Deploy site
            </Link>

            <ThemeToggle />
          </div>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
