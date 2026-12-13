"use client";

import { use, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Globe,
  UploadCloud,
  Layers,
  ExternalLink,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileArchive,
  ArrowLeft,
  Settings,
} from "lucide-react";
import { formatBytes, formatDate } from "@/lib/utils";
import { getSubdomainHost } from "@/lib/domain";

interface WebsiteData {
  id: string;
  name: string;
  slug: string;
  subdomain: string;
  description?: string;
  status: string;
  activeDeploymentId?: string;
  category?: { id: string; name: string };
  deployments: Array<{
    id: string;
    version: number;
    status: string;
    fileSize?: number;
    filesCount?: number;
    createdAt: string;
    completedAt?: string;
  }>;
}

export default function SiteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [site, setSite] = useState<WebsiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  // New version upload state
  const [newFile, setNewFile] = useState<File | null>(null);
  const [changeLog, setChangeLog] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchSite = async () => {
    try {
      const res = await fetch(`/api/sites/${id}`);
      const data = await res.json();
      if (res.ok && data.website) {
        setSite(data.website);
      } else {
        setError(data.error || "Website not found");
      }
    } catch {
      setError("Failed to load website details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSite();
  }, [id]);

  const handleUploadNewVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFile) return;

    setIsUploading(true);
    setError(null);
    setUploadSuccess(null);

    try {
      const formData = new FormData();
      formData.append("file", newFile);
      formData.append("changeLog", changeLog || `Release v${(site?.deployments[0]?.version || 0) + 1}`);

      const res = await fetch(`/api/sites/${id}/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setUploadSuccess("New version queued! Refreshing deployment status...");
      setNewFile(null);
      setChangeLog("");

      // Poll until new version finishes
      setTimeout(() => {
        fetchSite();
        setIsUploading(false);
      }, 2500);
    } catch (err: unknown) {
      setIsUploading(false);
      setError(err instanceof Error ? err.message : "Upload failed");
    }
  };

  const handleDeleteSite = async () => {
    if (!confirm("Are you sure you want to delete this website? All files and deployments will be permanently removed.")) {
      return;
    }

    try {
      const res = await fetch(`/api/sites/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/dashboard/sites");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete website");
      }
    } catch {
      alert("Error deleting website");
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#111827] dark:text-white" />
      </div>
    );
  }

  if (!site) {
    return (
      <div className="rounded-2xl border border-[#EF4444]/30 bg-[#FEF2F2] dark:bg-[#EF4444]/10 p-6 text-center text-[#DC2626] dark:text-[#F87171]">
        <p className="text-sm font-medium">{error || "Website not found"}</p>
        <Link href="/dashboard/sites" className="mt-4 inline-block text-xs font-semibold text-[#111827] dark:text-white underline">
          Back to websites
        </Link>
      </div>
    );
  }

  const latest = site.deployments[0];
  const isLive = site.status === "LIVE";

  return (
    <div className="space-y-8">
      {/* Back button and title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/sites"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to websites
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">{site.name}</h1>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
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
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href={`/s/${site.subdomain}`}
            target="_blank"
            className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-4 py-2 text-xs font-semibold text-white dark:text-[#111827] transition-colors shadow-xs"
          >
            <Globe className="h-3.5 w-3.5" />
            Visit live site
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/dashboard/sites/${site.id}/deployments`}
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-4 py-2 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#18181B] transition-colors"
          >
            <Layers className="h-3.5 w-3.5" />
            Deployment history
          </Link>
        </div>
      </div>

      {/* Info Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs">
          <span className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">Subdomain</span>
          <div className="mt-2 font-mono text-sm font-semibold text-[#111827] dark:text-[#F9FAFB] truncate">
            {getSubdomainHost(site.subdomain)}
          </div>
          <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA]">Served via edge static route</p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs">
          <span className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">Active Version</span>
          <div className="mt-2 text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            Version {latest?.version || 1}
          </div>
          <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
            {latest?.filesCount ? `${latest.filesCount} static files` : "Immutable release"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs">
          <span className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">Category</span>
          <div className="mt-2 text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
            {site.category?.name || "Uncategorized"}
          </div>
          <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA]">Storefront classification</p>
        </div>
      </div>

      {/* Re-deploy / Upload New Version */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 sm:p-8 space-y-6 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">Deploy a New Version</h2>
          <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed max-w-2xl">
            Upload an updated ZIP archive to publish a new release. Previous versions remain available for 1-click rollback.
          </p>
        </div>

        {uploadSuccess && (
          <div className="rounded-xl border border-[#10B981]/30 bg-[#ECFDF5] dark:bg-[#10B981]/10 p-4 text-xs font-medium text-[#059669] dark:text-[#10B981] flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>{uploadSuccess}</span>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-[#EF4444]/30 bg-[#FEF2F2] dark:bg-[#EF4444]/10 p-4 text-xs font-medium text-[#DC2626] dark:text-[#F87171] flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleUploadNewVersion} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-3 rounded-xl border border-dashed border-[#D1D5DB] dark:border-[#3F3F46] bg-[#F9FAFB] dark:bg-[#18181B] p-4 cursor-pointer hover:border-[#111827] dark:hover:border-white transition-colors"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".zip"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setNewFile(e.target.files[0]);
                  }
                }}
              />
              <FileArchive className="h-6 w-6 text-[#111827] dark:text-white shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] truncate">
                  {newFile ? newFile.name : "Select new ZIP archive..."}
                </p>
                <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA]">
                  {newFile ? `${(newFile.size / (1024 * 1024)).toFixed(2)} MB` : "Click to browse"}
                </p>
              </div>
            </div>

            <div>
              <input
                type="text"
                placeholder="Release notes (optional)"
                value={changeLog}
                onChange={(e) => setChangeLog(e.target.value)}
                className="w-full h-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!newFile || isUploading}
              className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#111827] disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Publishing release...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-3.5 w-3.5" />
                  Publish version v{(latest?.version || 0) + 1}
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-[#EF4444]/25 bg-[#FEF2F2]/60 dark:bg-[#EF4444]/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#DC2626] dark:text-[#F87171]">Delete Website</h3>
          <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] mt-0.5 leading-relaxed">
            Permanently delete this website, all release assets, and release the subdomain.
          </p>
        </div>
        <button
          onClick={handleDeleteSite}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#EF4444]/40 bg-white dark:bg-[#18181B] px-4 py-2 text-xs font-semibold text-[#DC2626] dark:text-[#F87171] hover:bg-[#EF4444] hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete website
        </button>
      </div>
    </div>
  );
}
