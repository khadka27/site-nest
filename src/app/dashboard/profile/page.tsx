import { getCurrentUser } from "@/lib/auth";
import { Calendar, Shield, Mail } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">User Profile</h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
          Your account identity and role permissions.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#111827] text-white dark:bg-white dark:text-[#111827] text-xl font-bold shadow-xs">
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">{user.name}</h2>
            <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">{user.email}</p>
            <span className="mt-2 inline-block text-[11px] font-mono bg-[#F3F4F6] dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB] border border-[#E5E7EB] dark:border-[#27272A] px-2.5 py-0.5 rounded-full font-semibold">
              {user.role}
            </span>
          </div>
        </div>

        <div className="border-t border-[#E5E7EB] dark:border-[#27272A] pt-6 space-y-4 text-sm">
          <div className="flex items-center justify-between text-[#111827] dark:text-[#F9FAFB]">
            <span className="flex items-center gap-2 text-[#6B7280] dark:text-[#A1A1AA] text-xs font-medium">
              <Mail className="h-4 w-4" />
              Email
            </span>
            <span className="font-mono text-xs">{user.email}</span>
          </div>
          <div className="flex items-center justify-between text-[#111827] dark:text-[#F9FAFB]">
            <span className="flex items-center gap-2 text-[#6B7280] dark:text-[#A1A1AA] text-xs font-medium">
              <Calendar className="h-4 w-4" />
              Member since
            </span>
            <span className="font-mono text-xs">{formatDate(user.createdAt)}</span>
          </div>
          <div className="flex items-center justify-between text-[#111827] dark:text-[#F9FAFB]">
            <span className="flex items-center gap-2 text-[#6B7280] dark:text-[#A1A1AA] text-xs font-medium">
              <Shield className="h-4 w-4" />
              Access level
            </span>
            <span className="font-semibold text-xs">{user.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
