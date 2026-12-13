import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  Globe,
  UploadCloud,
  CheckCircle2,
  ExternalLink,
  Layers,
} from "lucide-react";
import { getSubdomainHost } from "@/lib/domain";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [websites, deploymentsCount, liveWebsitesCount] = await Promise.all([
    prisma.website.findMany({
      where: { ownerId: user.id },
      include: {
        category: true,
        deployments: {
          orderBy: { version: "desc" },
          take: 1,
        },
      },
      orderBy: { updatedAt: "desc" },
      take: 6,
    }),
    prisma.deployment.count({
      where: { website: { ownerId: user.id } },
    }),
    prisma.website.count({
      where: { ownerId: user.id, status: "LIVE" },
    }),
  ]);

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="rounded-3xl bg-[#111827] dark:bg-[#121214] border border-[#27272A] p-7 sm:p-10 text-white shadow-md">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white border border-white/15">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]"></span>
            SiteNest Cloud Hosting
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Product Microsite Command Center
          </h1>
          <p className="text-sm text-gray-300 leading-relaxed max-w-xl">
            Upload your static product ZIP archive and packaging artwork to launch isolated subdomains with automatic WebP compression and instant rollbacks.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard/sites/new"
              className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-gray-100 px-5 py-2.5 text-xs font-semibold text-[#111827] shadow-xs transition-all"
            >
              <UploadCloud className="h-4 w-4" />
              Deploy new website
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">Total Websites</span>
            <Globe className="h-4 w-4 text-[#111827] dark:text-white" />
          </div>
          <div className="mt-3 text-3xl font-bold text-[#111827] dark:text-[#F9FAFB]">{websites.length}</div>
          <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA]">Created in your account</p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">Live Sites</span>
            <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
          </div>
          <div className="mt-3 text-3xl font-bold text-[#111827] dark:text-[#F9FAFB]">{liveWebsitesCount}</div>
          <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA]">Publicly accessible</p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">Deployments Run</span>
            <Layers className="h-4 w-4 text-[#111827] dark:text-white" />
          </div>
          <div className="mt-3 text-3xl font-bold text-[#111827] dark:text-[#F9FAFB]">{deploymentsCount}</div>
          <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA]">Total build releases</p>
        </div>
      </div>

      {/* Recent Websites Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">Your Websites</h2>
          <Link
            href="/dashboard/sites"
            className="text-xs font-semibold text-[#111827] dark:text-white hover:underline"
          >
            View all
          </Link>
        </div>

        {websites.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA] mb-4">
              <UploadCloud className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">No websites deployed yet</h3>
            <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA] max-w-sm mx-auto leading-relaxed">
              Get started by uploading your first static product ZIP archive.
            </p>
            <div className="mt-6">
              <Link
                href="/dashboard/sites/new"
                className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#111827]"
              >
                Upload & deploy
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {websites.map((site) => {
              const latest = site.deployments[0];
              const isLive = site.status === "LIVE";
              return (
                <div
                  key={site.id}
                  className="group rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] transition-all flex flex-col justify-between shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isLive
                            ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border border-[#10B981]/30"
                            : site.status === "DEPLOYING"
                            ? "bg-[#FFFBEB] dark:bg-[#F59E0B]/10 text-[#D97706] dark:text-[#F59E0B] border border-[#F59E0B]/30"
                            : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA]"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-[#10B981]" : "bg-[#F59E0B]"}`}></span>
                        {site.status}
                      </span>
                      {site.category && (
                        <span className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] font-medium">
                          {site.category.name}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-[#111827] dark:text-[#F9FAFB] truncate">
                        {site.name}
                      </h3>
                      <p className="mt-1 text-xs font-mono text-[#6B7280] dark:text-[#A1A1AA] truncate">
                        {getSubdomainHost(site.subdomain)}
                      </p>
                    </div>

                    {site.description && (
                      <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] line-clamp-2 leading-relaxed">
                        {site.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between text-xs">
                    <span className="text-[#6B7280] dark:text-[#A1A1AA] font-mono">
                      v{latest?.version || 1}
                    </span>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/s/${site.subdomain}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white font-medium"
                        title="Open Live Website"
                      >
                        <span>Visit</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                      <Link
                        href={`/dashboard/sites/${site.id}`}
                        className="font-semibold text-[#111827] dark:text-white hover:underline"
                      >
                        Manage
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
