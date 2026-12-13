import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import Link from "next/link";
import { UploadCloud } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const userIsAdmin = isAdmin(user.role);

  return (
    <div className="flex h-screen bg-[#F9FAFB] dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] overflow-hidden font-sans transition-colors duration-200">
      <DashboardSidebar userRole={user.role} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 border-b border-[#E5E7EB] dark:border-[#27272A] bg-white/95 dark:bg-[#121214]/95 backdrop-blur-sm px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">Signed in as</span>
            <span className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">{user.name}</span>
            <span className="text-[11px] font-mono bg-[#F3F4F6] dark:bg-[#18181B] text-[#4B5563] dark:text-[#D4D4D8] border border-[#E5E7EB] dark:border-[#27272A] px-2.5 py-0.5 rounded-full font-medium">
              {user.role}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {userIsAdmin && (
              <Link
                href="/dashboard/sites/new"
                className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-4 py-2 text-xs font-semibold text-white dark:text-[#111827] transition-colors shadow-xs"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                Upload product ZIP
              </Link>
            )}
          </div>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
