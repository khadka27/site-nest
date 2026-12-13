import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { UploadCloud, ExternalLink } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { getSubdomainHost } from "@/lib/domain";

export default async function AdminSitesPage() {
  const websites = await prisma.website.findMany({
    include: {
      owner: { select: { name: true, email: true } },
      category: true,
      deployments: {
        orderBy: { version: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            All Hosted Websites
          </h1>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Inspect active product microsites, release versions, and assigned subdomains.
          </p>
        </div>
        <Link
          href="/dashboard/sites/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-all shrink-0"
        >
          <UploadCloud className="h-4 w-4" />
          Deploy new website
        </Link>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-x-auto shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F9FAFB] dark:bg-[#18181B] border-b border-[#E5E7EB] dark:border-[#27272A] text-[#6B7280] dark:text-[#A1A1AA] text-xs font-semibold">
            <tr>
              <th className="px-5 py-3.5">Website</th>
              <th className="px-5 py-3.5">Subdomain</th>
              <th className="px-5 py-3.5">Owner</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Active Version</th>
              <th className="px-5 py-3.5">Created</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#27272A] text-xs">
            {websites.map((site) => {
              const latest = site.deployments[0];
              const isLive = site.status === "LIVE";
              return (
                <tr key={site.id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]/60 transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#111827] dark:text-[#F9FAFB] text-sm">{site.name}</p>
                    <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] mt-0.5">{site.category?.name || "Uncategorized"}</p>
                  </td>
                  <td className="px-5 py-4 font-mono text-[#4B5563] dark:text-[#D4D4D8]">
                    {getSubdomainHost(site.subdomain)}
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-[#111827] dark:text-[#F9FAFB] font-medium">{site.owner?.name || "Unknown"}</p>
                    <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA]">{site.owner?.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        isLive
                          ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border border-[#10B981]/30"
                          : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA] border border-[#E5E7EB] dark:border-[#27272A]"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-[#10B981]" : "bg-[#9CA3AF]"}`} />
                      {site.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-mono text-[#111827] dark:text-[#F9FAFB]">
                    Release v{latest?.version || 1}
                  </td>
                  <td className="px-5 py-4 text-[#6B7280] dark:text-[#A1A1AA]">
                    {formatDate(site.createdAt)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/s/${site.subdomain}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3 py-1.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors"
                    >
                      Visit
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
