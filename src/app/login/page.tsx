"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Layers, Shield, AlertCircle, Loader2, Globe, KeyRound } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fillAdminCredentials = () => {
    setEmail("admin@sitenest.com");
    setPassword("admin123456");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        if (data.user?.role === "ADMIN" || data.user?.role === "SUPER_ADMIN") {
          router.push("/admin");
        } else {
          router.push("/dashboard");
        }
        router.refresh();
      } else {
        setError(data.error || "Invalid email or password");
      }
    } catch {
      setError("An unexpected error occurred during sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col justify-center items-center px-4 py-12 font-sans transition-colors duration-200">
      <div className="w-full max-w-md space-y-6">
        {/* Brand */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 font-bold text-2xl text-[#111827] dark:text-[#F9FAFB]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827] shadow-xs">
              <Layers className="h-5 w-5" />
            </div>
            <span className="font-extrabold tracking-tight">Top Supplements Online</span>
          </Link>
          <div className="pt-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#121214] px-3 py-1 text-xs font-semibold text-[#4B5563] dark:text-[#D4D4D8] border border-[#E5E7EB] dark:border-[#27272A]">
              <Shield className="h-3.5 w-3.5 text-[#10B981]" />
              Admin Portal
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] pt-1">
            Administrator Sign In
          </h1>
          <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] max-w-xs mx-auto leading-relaxed">
            Sign in with administrator credentials to deploy product microsites and manage subdomains.
          </p>
        </div>

        {/* Quick Fill Admin Button */}
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-3.5 flex items-center justify-between text-xs shadow-xs">
          <div className="flex items-center gap-2 text-[#6B7280] dark:text-[#A1A1AA]">
            <KeyRound className="h-4 w-4 text-[#111827] dark:text-white" />
            <span>Admin: <strong className="text-[#111827] dark:text-[#F9FAFB] font-mono">admin@sitenest.com</strong></span>
          </div>
          <button
            type="button"
            onClick={fillAdminCredentials}
            className="rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-3 py-1 text-[11px] font-semibold text-white dark:text-[#111827] transition-all cursor-pointer"
          >
            Auto fill
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-[#EF4444]/30 bg-[#FEF2F2] dark:bg-[#EF4444]/10 p-4 text-xs text-[#DC2626] dark:text-[#F87171] flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
              Admin email
            </label>
            <input
              type="email"
              required
              placeholder="admin@sitenest.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] py-3 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
            Sign in
          </button>
        </form>

        {/* Public Visitor Notice */}
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-4 text-center space-y-2 shadow-xs">
          <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
            Browsing supplements? Visitors do not need an account.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] dark:text-white hover:underline"
          >
            <Globe className="h-3.5 w-3.5 text-[#10B981]" />
            Explore product catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
