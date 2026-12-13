"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import {
  Layers,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { formatBytes, formatDate } from "@/lib/utils";

interface DeploymentItem {
  id: string;
  version: number;
  status: string;
  fileSize?: number;
  filesCount?: number;
  changeLog?: string;
  errorMessage?: string;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
}

export default function SiteDeploymentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [deployments, setDeployments] = useState<DeploymentItem[]>([]);
  const [activeDeploymentId, setActiveDeploymentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [rollingBackVersion, setRollingBackVersion] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchDeployments = async () => {
    try {
      const res = await fetch(`/api/sites/${id}/deployments`);
      const data = await res.json();
      if (res.ok) {
        setDeployments(data.deployments || []);
        setActiveDeploymentId(data.activeDeploymentId || null);
      }
    } catch {
      setError("Failed to fetch deployments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeployments();
  }, [id]);

  const handleRollback = async (version: number) => {
    if (!confirm(`Are you sure you want to rollback to Version ${version}? This will switch the active release pointer immediately.`)) {
      return;
    }

    setRollingBackVersion(version);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch(`/api/sites/${id}/rollback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(`Successfully rolled back to Version ${version}!`);
        await fetchDeployments();
      } else {
        setError(data.error || "Rollback failed");
      }
    } catch {
      setError("Error executing rollback");
    } finally {
      setRollingBackVersion(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#111827] dark:text-white" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href={`/dashboard/sites/${id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to website overview
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
          Deployment History & Rollback
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
          Review release versions, inspect file metrics, or restore a previous release with one click.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-[#10B981]/30 bg-[#ECFDF5] dark:bg-[#10B981]/10 p-4 text-xs font-medium text-[#059669] dark:text-[#10B981] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#EF4444]/30 bg-[#FEF2F2] dark:bg-[#EF4444]/10 p-4 text-xs font-medium text-[#DC2626] dark:text-[#F87171] flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Deployments List */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#27272A] shadow-xs">
        {deployments.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#6B7280] dark:text-[#A1A1AA]">
            No deployments recorded yet.
          </div>
        ) : (
          deployments.map((d) => {
            const isLive = d.status === "LIVE";
            const isFailed = d.status === "FAILED";
            const canRollback = !isLive && !isFailed;

            return (
              <div key={d.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                      Version {d.version}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isLive
                          ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border border-[#10B981]/30"
                          : isFailed
                          ? "bg-[#FEF2F2] dark:bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30"
                          : d.status === "ROLLED_BACK"
                          ? "bg-[#FFFBEB] dark:bg-[#F59E0B]/10 text-[#D97706] dark:text-[#F59E0B] border border-[#F59E0B]/30"
                          : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA]"
                      }`}
                    >
                      {d.status}
                    </span>
                    {isLive && (
                      <span className="text-[11px] font-semibold bg-[#111827] text-white dark:bg-white dark:text-[#111827] px-2.5 py-0.5 rounded-full">
                        Active Release
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#4B5563] dark:text-[#D4D4D8]">
                    {d.changeLog || "Deployment"}
                  </p>

                  <div className="flex items-center gap-4 text-[11px] text-[#6B7280] dark:text-[#A1A1AA] font-mono">
                    <span>Deployed {formatDate(d.createdAt)}</span>
                    {d.fileSize ? <span>• {formatBytes(d.fileSize)}</span> : null}
                    {d.filesCount ? <span>• {d.filesCount} files</span> : null}
                  </div>

                  {d.errorMessage && (
                    <p className="mt-2 text-xs text-[#DC2626] dark:text-[#F87171] font-mono bg-[#FEF2F2] dark:bg-[#EF4444]/10 p-2.5 rounded-lg border border-[#EF4444]/25">
                      Error: {d.errorMessage}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {canRollback && (
                    <button
                      type="button"
                      onClick={() => handleRollback(d.version)}
                      disabled={rollingBackVersion === d.version}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3.5 py-1.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors cursor-pointer"
                    >
                      {rollingBackVersion === d.version ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <RotateCcw className="h-3 w-3" />
                      )}
                      Rollback to v{d.version}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
