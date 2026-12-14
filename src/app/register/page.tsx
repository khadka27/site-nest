import Link from "next/link";
import { Layers, Globe, Shield } from "lucide-react";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col justify-center items-center px-4 py-12 font-sans transition-colors duration-200">
      <div className="w-full max-w-md space-y-8 text-center">
        {/* Brand */}
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 font-bold text-2xl text-[#111827] dark:text-[#F9FAFB]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827] shadow-xs">
              <Layers className="h-5 w-5" />
            </div>
            <span className="font-extrabold tracking-tight">Top Supplements Online</span>
          </Link>
        </div>

        <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-8 space-y-6 shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F4F6] dark:bg-[#18181B] text-[#111827] dark:text-white border border-[#E5E7EB] dark:border-[#27272A]">
            <Globe className="h-6 w-6" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[#111827] dark:text-[#F9FAFB]">Direct Public Access</h1>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
              Top Supplements Online operates in admin-managed mode. No account is required to browse products or inspect published supplement microsites.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-3">
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] py-3 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-colors"
            >
              <Globe className="h-4 w-4" />
              Browse product catalog
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] py-2.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors"
            >
              <Shield className="h-4 w-4" />
              Administrator sign in
            </Link>
          </div>
        </div>

        <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
          <Link href="/" className="hover:text-[#111827] dark:hover:text-white font-medium">
            Return to homepage
          </Link>
        </p>
      </div>
    </div>
  );
}
