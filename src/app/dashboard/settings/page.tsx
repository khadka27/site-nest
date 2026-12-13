import { getCurrentUser } from "@/lib/auth";
import { Bell, Key } from "lucide-react";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">Account Settings</h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
          Manage your account credentials and deployment notification preferences.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-6 shadow-xs">
        <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
          <Key className="h-4 w-4 text-[#6B7280] dark:text-[#A1A1AA]" />
          Security Credentials
        </h2>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Email address</label>
            <input
              type="text"
              disabled
              value={user.email}
              className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F3F4F6] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#6B7280] dark:text-[#A1A1AA] cursor-not-allowed"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Change password</label>
            <input
              type="password"
              placeholder="Enter new password (minimum 6 characters)"
              className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-4 shadow-xs">
        <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#6B7280] dark:text-[#A1A1AA]" />
          Deployment Notifications
        </h2>
        <div className="space-y-3">
          <label className="flex items-center gap-3 text-sm text-[#4B5563] dark:text-[#D4D4D8] cursor-pointer">
            <input type="checkbox" defaultChecked className="h-4 w-4 rounded border-[#D1D5DB] dark:border-[#3F3F46] accent-[#111827] dark:accent-white" />
            <span>Notify me via email when my deployment succeeds</span>
          </label>
          <label className="flex items-center gap-3 text-sm text-[#4B5563] dark:text-[#D4D4D8] cursor-pointer">
            <input type="checkbox" defaultChecked className="h-4 w-4 rounded border-[#D1D5DB] dark:border-[#3F3F46] accent-[#111827] dark:accent-white" />
            <span>Notify me if a deployment fails or encounters validation errors</span>
          </label>
        </div>
      </div>
    </div>
  );
}
