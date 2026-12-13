import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UploadCloud, Globe, Layers, Eye } from "lucide-react";
import { getSubdomainHost } from "@/lib/domain";

export default async function MyWebsitesPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const websites = await prisma.website.findMany({
    where: { ownerId: user.id },
    include: {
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">My Websites</h1>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Manage your deployed static microsites, subdomains, and releases.
          </p>
        </div>
        <Link
          href="/dashboard/sites/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-colors shrink-0"
        >
          <UploadCloud className="h-4 w-4" />
          Deploy new site
        </Link>
      </div>

      {websites.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E7EB] dark:border-[#27272A] p-16 text-center bg-white dark:bg-[#121214] shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA] mb-4">
            <Globe className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">No websites deployed</h3>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] max-w-sm mx-auto leading-relaxed">
            You have not launched any static microsites yet. Create your first product site now.
          </p>
          <div className="mt-6">
            <Link
              href="/dashboard/sites/new"
              className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#111827] shadow-xs"
            >
              Upload project ZIP
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {websites.map((site) => {
            const latest = site.deployments[0];
            const isLive = site.status === "LIVE";
            return (
              <div
                key={site.id}
                className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3F4F6] dark:bg-[#18181B] text-[#111827] dark:text-white border border-[#E5E7EB] dark:border-[#27272A] shrink-0">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-bold text-[#111827] dark:text-[#F9FAFB] text-base">{site.name}</h3>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isLive
                            ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border border-[#10B981]/30"
                            : site.status === "DEPLOYING"
                            ? "bg-[#FFFBEB] dark:bg-[#F59E0B]/10 text-[#D97706] dark:text-[#F59E0B] border border-[#F59E0B]/30"
                            : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA]"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-[#10B981]" : "bg-[#F59E0B]"}`} />
                        {site.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                      <span className="font-mono text-[#111827] dark:text-[#F9FAFB]">
                        {getSubdomainHost(site.subdomain)}
                      </span>
                      {site.category && (
                        <span className="border-l border-[#E5E7EB] dark:border-[#27272A] pl-4">
                          {site.category.name}
                        </span>
                      )}
                      <span className="border-l border-[#E5E7EB] dark:border-[#27272A] pl-4 font-mono">
                        Version {latest?.version || 1}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E5E7EB] dark:border-[#27272A]">
                  <Link
                    href={`/s/${site.subdomain}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3.5 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Live site
                  </Link>
                  <Link
                    href={`/dashboard/sites/${site.id}/deployments`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3.5 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Releases
                  </Link>
                  <Link
                    href={`/dashboard/sites/${site.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-4 py-1.5 text-xs font-semibold text-white dark:text-[#111827] transition-colors shadow-xs"
                  >
                    Manage
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
