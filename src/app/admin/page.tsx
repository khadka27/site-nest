import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  Globe,
  Users,
  Layers,
  HardDrive,
  CheckCircle2,
  Activity,
} from "lucide-react";
import { formatBytes, formatDate } from "@/lib/utils";
import { getSubdomainHost } from "@/lib/domain";

export default async function AdminDashboardOverview() {
  const [
    totalWebsites,
    liveWebsites,
    totalUsers,
    totalDeployments,
    recentDeployments,
    recentLogs,
  ] = await Promise.all([
    prisma.website.count(),
    prisma.website.count({ where: { status: "LIVE" } }),
    prisma.user.count(),
    prisma.deployment.count(),
    prisma.deployment.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: {
        website: { select: { id: true, name: true, subdomain: true } },
      },
    }),
    prisma.activityLog.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
      },
    }),
  ]);

  const storageAgg = await prisma.deployment.aggregate({
    _sum: { fileSize: true },
    where: { status: "LIVE" },
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            Platform Analytics & Health
          </h1>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] max-w-2xl leading-relaxed">
            Real-time overview of hosted product microsites, release deployments, and administrative audit activity.
          </p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#6B7280] dark:text-[#A1A1AA]">
            <span className="text-xs font-semibold">Total Sites</span>
            <Globe className="h-4 w-4 text-[#111827] dark:text-white" />
          </div>
          <div className="mt-3 text-3xl font-bold text-[#111827] dark:text-[#F9FAFB]">{totalWebsites}</div>
          <div className="mt-1.5 text-xs text-[#10B981] flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{liveWebsites} live subdomains</span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#6B7280] dark:text-[#A1A1AA]">
            <span className="text-xs font-semibold">Total Accounts</span>
            <Users className="h-4 w-4 text-[#111827] dark:text-white" />
          </div>
          <div className="mt-3 text-3xl font-bold text-[#111827] dark:text-[#F9FAFB]">{totalUsers}</div>
          <div className="mt-1.5 text-xs text-[#6B7280] dark:text-[#A1A1AA]">Registered platform users</div>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#6B7280] dark:text-[#A1A1AA]">
            <span className="text-xs font-semibold">Deployments</span>
            <Layers className="h-4 w-4 text-[#111827] dark:text-white" />
          </div>
          <div className="mt-3 text-3xl font-bold text-[#111827] dark:text-[#F9FAFB]">{totalDeployments}</div>
          <div className="mt-1.5 text-xs text-[#6B7280] dark:text-[#A1A1AA]">Total release builds</div>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#6B7280] dark:text-[#A1A1AA]">
            <span className="text-xs font-semibold">Storage Used</span>
            <HardDrive className="h-4 w-4 text-[#10B981]" />
          </div>
          <div className="mt-3 text-3xl font-bold text-[#111827] dark:text-[#F9FAFB]">
            {formatBytes(storageAgg._sum.fileSize || 0)}
          </div>
          <div className="mt-1.5 text-xs text-[#6B7280] dark:text-[#A1A1AA]">Active live static releases</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Deployments */}
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">Latest Deployments</h2>
            <Link href="/admin/deployments" className="text-xs font-semibold text-[#111827] dark:text-white hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
            {recentDeployments.map((d) => (
              <div key={d.id} className="py-3.5 flex items-center justify-between text-xs gap-4">
                <div className="min-w-0">
                  <p className="font-semibold text-[#111827] dark:text-[#F9FAFB] truncate">{d.website.name}</p>
                  <p className="font-mono text-[#6B7280] dark:text-[#A1A1AA] truncate mt-0.5">
                    {getSubdomainHost(d.website.subdomain)} • v{d.version}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      d.status === "LIVE"
                        ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border border-[#10B981]/30"
                        : d.status === "FAILED"
                        ? "bg-[#FEF2F2] dark:bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30"
                        : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA]"
                    }`}
                  >
                    {d.status}
                  </span>
                  <p className="mt-1 text-[11px] text-[#9CA3AF] dark:text-[#71717A]">{formatDate(d.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Audit Log */}
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#6B7280] dark:text-[#A1A1AA]" />
              Recent Audit Logs
            </h2>
            <Link href="/admin/logs" className="text-xs font-semibold text-[#111827] dark:text-white hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
            {recentLogs.map((log) => (
              <div key={log.id} className="py-3 flex items-center justify-between text-xs gap-4">
                <div className="min-w-0">
                  <span className="font-mono text-[#111827] dark:text-[#F9FAFB] font-semibold">{log.action}</span>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] truncate mt-0.5">
                    {log.user ? log.user.email : "System"}
                  </p>
                </div>
                <span className="text-[11px] text-[#9CA3AF] dark:text-[#71717A] font-mono shrink-0">
                  {formatDate(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
