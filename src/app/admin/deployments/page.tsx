import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { UploadCloud } from "lucide-react";
import { formatBytes, formatDate } from "@/lib/utils";
import { getSubdomainHost } from "@/lib/domain";

export default async function AdminDeploymentsPage() {
  const deployments = await prisma.deployment.findMany({
    include: {
      website: {
        select: { id: true, name: true, subdomain: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            Platform Deployment Monitoring
          </h1>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Stream of static extraction pipelines, package footprints, and build status records.
          </p>
        </div>
        <Link
          href="/dashboard/sites/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-all shrink-0"
        >
          <UploadCloud className="h-4 w-4" />
          Upload & deploy ZIP
        </Link>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-x-auto shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F9FAFB] dark:bg-[#18181B] border-b border-[#E5E7EB] dark:border-[#27272A] text-[#6B7280] dark:text-[#A1A1AA] text-xs font-semibold">
            <tr>
              <th className="px-5 py-3.5">Website</th>
              <th className="px-5 py-3.5">Version</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Size</th>
              <th className="px-5 py-3.5">Files</th>
              <th className="px-5 py-3.5">Created At</th>
              <th className="px-5 py-3.5">Notes / Error</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#27272A] text-xs">
            {deployments.map((d) => (
              <tr key={d.id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]/60 transition-colors">
                <td className="px-5 py-4">
                  <p className="font-semibold text-[#111827] dark:text-[#F9FAFB] text-sm">{d.website.name}</p>
                  <p className="font-mono text-[11px] text-[#6B7280] dark:text-[#A1A1AA] mt-0.5">
                    {getSubdomainHost(d.website.subdomain)}
                  </p>
                </td>
                <td className="px-5 py-4 font-mono font-bold text-[#111827] dark:text-[#F9FAFB]">
                  v{d.version}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      d.status === "LIVE"
                        ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border border-[#10B981]/30"
                        : d.status === "FAILED"
                        ? "bg-[#FEF2F2] dark:bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30"
                        : d.status === "ROLLED_BACK"
                        ? "bg-[#FFFBEB] dark:bg-[#F59E0B]/10 text-[#D97706] dark:text-[#F59E0B] border border-[#F59E0B]/30"
                        : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA]"
                    }`}
                  >
                    {d.status}
                  </span>
                </td>
                <td className="px-5 py-4 font-mono text-[#6B7280] dark:text-[#A1A1AA]">
                  {d.fileSize ? formatBytes(d.fileSize) : "—"}
                </td>
                <td className="px-5 py-4 font-mono text-[#6B7280] dark:text-[#A1A1AA]">
                  {d.filesCount || "—"}
                </td>
                <td className="px-5 py-4 text-[#6B7280] dark:text-[#A1A1AA]">
                  {formatDate(d.createdAt)}
                </td>
                <td className="px-5 py-4 text-[#6B7280] dark:text-[#A1A1AA] max-w-xs truncate">
                  {d.errorMessage || d.changeLog || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
