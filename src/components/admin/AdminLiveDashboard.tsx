"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import {
  animate,
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FlaskConical,
  GitBranch,
  HardDrive,
  Image as ImageIcon,
  Layers,
  ScrollText,
  Search,
  Tags,
  UploadCloud,
  Users,
} from "lucide-react";
import { formatBytes } from "@/lib/utils";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface AdminMonthlyPoint {
  label: string;
  deployments: number;
  content: number;
  sites: number;
}

export interface AdminWebsiteRow {
  id: string;
  name: string;
  subdomain: string;
  host: string;
  status: string;
  categoryName: string | null;
  deploymentsCount: number;
  latestVersion: number | null;
  updatedAtLabel: string;
}

export interface AdminDeploymentRow {
  id: string;
  websiteId: string;
  websiteName: string;
  subdomain: string;
  host: string;
  version: number;
  status: string;
  fileSize: number;
  filesCount: number;
  createdAtLabel: string;
}

export interface AdminCmsRow {
  id: string;
  kind: "article" | "ingredient";
  title: string;
  slug: string;
  category: string | null;
  published: boolean;
  authorName: string | null;
  readTime: string | null;
  updatedAtLabel: string;
}

export interface AdminLogRow {
  id: string;
  action: string;
  userEmail: string | null;
  userName: string | null;
  createdAtLabel: string;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAtLabel: string;
}

export interface AdminTelemetryData {
  counts: {
    totalWebsites: number;
    liveWebsites: number;
    draftWebsites: number;
    suspendedWebsites: number;
    failedWebsites: number;
    totalDeployments: number;
    liveDeployments: number;
    failedDeployments: number;
    deploymentsToday: number;
    totalArticles: number;
    publishedArticles: number;
    totalIngredients: number;
    publishedIngredients: number;
    totalAuthors: number;
    totalCategories: number;
    totalUsers: number;
    totalMedia: number;
    totalStorageBytes: number;
    mediaStorageBytes: number;
  };
  monthlySeries: AdminMonthlyPoint[];
  heatmap: number[][];
  websites: AdminWebsiteRow[];
  deployments: AdminDeploymentRow[];
  cmsItems: AdminCmsRow[];
  logs: AdminLogRow[];
  users: AdminUserRow[];
}

type AdminViewTab = "overview" | "sites" | "cms" | "audit";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAYPARTS = ["12 AM – 8 AM", "8 AM – 12 PM", "12 PM – 4 PM", "4 PM – 12 AM"];
const DAYPART_SHORT = ["12–8a", "8a–12p", "12–4p", "4p–12a"];

function AnimatedCount({
  value,
  suffix = "",
  duration = 0.9,
}: {
  value: number;
  suffix?: string;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const formatted = useTransform(mv, (v) => `${Math.round(v).toLocaleString("en-US")}${suffix}`);

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const ctrl = animate(mv, value, { duration, ease: [0.33, 1, 0.68, 1] });
    return () => ctrl.stop();
  }, [value, duration, reduce, mv]);

  return <motion.span>{formatted}</motion.span>;
}

function StatusBadge({ status }: { status: string }) {
  const s = status.toUpperCase();
  const cls =
    s === "LIVE" || s === "PUBLISHED"
      ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border-[#10B981]/30"
      : s === "FAILED" || s === "SUSPENDED"
      ? "bg-[#FEF2F2] dark:bg-[#EF4444]/10 text-[#DC2626] dark:text-[#F87171] border-[#EF4444]/30"
      : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA] border-[#E5E7EB] dark:border-[#27272A]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${cls}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          s === "LIVE" || s === "PUBLISHED"
            ? "bg-[#10B981]"
            : s === "FAILED" || s === "SUSPENDED"
            ? "bg-[#EF4444]"
            : "bg-[#9CA3AF]"
        }`}
      />
      {status}
    </span>
  );
}

function PillSwitcher({
  value,
  onChange,
  tabs,
}: {
  value: AdminViewTab;
  onChange: (v: AdminViewTab) => void;
  tabs: { id: AdminViewTab; label: string; count?: number }[];
}) {
  const id = useId();
  return (
    <div
      role="tablist"
      aria-label="Dashboard view"
      className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#F3F4F6] dark:bg-[#18181B] p-1 border border-[#E5E7EB] dark:border-[#27272A]"
    >
      {tabs.map((tab) => {
        const active = value === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              active
                ? "text-white dark:text-[#111827]"
                : "text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white"
            }`}
          >
            {active && (
              <motion.span
                layoutId={`pill-${id}`}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-full bg-[#111827] dark:bg-white shadow-xs"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
            {typeof tab.count === "number" && (
              <span
                className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                  active
                    ? "bg-white/20 text-white dark:bg-[#111827]/15 dark:text-[#111827]"
                    : "bg-[#E5E7EB] text-[#4B5563] dark:bg-[#27272A] dark:text-[#D4D4D8]"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default function AdminLiveDashboard({ data }: { data: AdminTelemetryData }) {
  const [tab, setTab] = useState<AdminViewTab>("overview");
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [hoveredHeat, setHoveredHeat] = useState<{ r: number; c: number } | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [exported, setExported] = useState(false);

  const { counts, monthlySeries, heatmap, websites, deployments, cmsItems, logs, users } = data;

  const totalCmsEntries = counts.totalArticles + counts.totalIngredients;
  const totalPublishedCms = counts.publishedArticles + counts.publishedIngredients;
  const siteLiveRate =
    counts.totalWebsites > 0 ? Math.round((counts.liveWebsites / counts.totalWebsites) * 100) : 0;
  const deployPassRate =
    counts.totalDeployments > 0
      ? Math.round((counts.liveDeployments / counts.totalDeployments) * 100)
      : 100;
  const cmsPublishRate =
    totalCmsEntries > 0 ? Math.round((totalPublishedCms / totalCmsEntries) * 100) : 0;
  const healthScore =
    counts.totalWebsites + counts.totalDeployments + totalCmsEntries === 0
      ? 100
      : Math.round((siteLiveRate + deployPassRate + cmsPublishRate) / 3);

  const maxMonthlyTotal = useMemo(() => {
    const vals = monthlySeries.map((m) => m.deployments + m.content + m.sites);
    return Math.max(4, ...vals);
  }, [monthlySeries]);

  const maxHeat = useMemo(() => {
    let m = 1;
    for (const row of heatmap) {
      for (const cell of row) {
        if (cell > m) m = cell;
      }
    }
    return m;
  }, [heatmap]);

  const heatTotalEvents = useMemo(
    () => heatmap.reduce((acc, row) => acc + row.reduce((a, b) => a + b, 0), 0),
    [heatmap]
  );

  const donutSlices = useMemo(() => {
    const items = [
      { label: "Microsites", value: counts.totalWebsites, shade: "var(--donut-1)" },
      { label: "Articles", value: counts.totalArticles, shade: "var(--donut-2)" },
      { label: "Ingredients", value: counts.totalIngredients, shade: "var(--donut-3)" },
      { label: "Media files", value: counts.totalMedia, shade: "var(--donut-4)" },
    ];
    const sum = items.reduce((s, x) => s + x.value, 0);
    return { items, sum };
  }, [counts]);

  const filteredWebsites = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return websites;
    return websites.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.subdomain.toLowerCase().includes(q) ||
        w.status.toLowerCase().includes(q)
    );
  }, [websites, query]);

  const filteredCms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cmsItems;
    return cmsItems.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (c.category ?? "").toLowerCase().includes(q)
    );
  }, [cmsItems, query]);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        l.action.toLowerCase().includes(q) ||
        (l.userEmail ?? "").toLowerCase().includes(q) ||
        (l.userName ?? "").toLowerCase().includes(q)
    );
  }, [logs, query]);

  const handleExportCsv = () => {
    const rows: (string | number)[][] = [
      ["Top Supplements Online", "Live Database Export"],
      [],
      ["Metric", "Value"],
      ["Total Websites", counts.totalWebsites],
      ["Live Subdomains", counts.liveWebsites],
      ["Total Deployments", counts.totalDeployments],
      ["Live Deployments", counts.liveDeployments],
      ["Published Articles", counts.publishedArticles],
      ["Published Ingredients", counts.publishedIngredients],
      ["Authors", counts.totalAuthors],
      ["Users", counts.totalUsers],
      ["Static Storage Bytes", counts.totalStorageBytes],
      ["Media Files", counts.totalMedia],
      [],
      ["Month", "Deployments", "CMS Created", "Sites Created"],
      ...monthlySeries.map((m) => [m.label, m.deployments, m.content, m.sites]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c)))
          .join(",")
      )
      .join("\n");
    try {
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "top-supplements-online-report.csv";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {}
    setExported(true);
    window.setTimeout(() => setExported(false), 2000);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6 [--donut-1:#111827] [--donut-2:#52525B] [--donut-3:#A1A1AA] [--donut-4:#D4D4D8] dark:[--donut-1:#F9FAFB] dark:[--donut-2:#A1A1AA] dark:[--donut-3:#52525B] dark:[--donut-4:#3F3F46]">
        {/* Unified Dashboard Header Row */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Platform Overview
            </h1>
            <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA]">
              Live database telemetry across product microsites, deployments, and editorial CMS.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <PillSwitcher
              value={tab}
              onChange={(next) => {
                setTab(next);
                setQuery("");
              }}
              tabs={[
                { id: "overview", label: "Overview" },
                { id: "sites", label: "Sites & Releases", count: counts.totalWebsites },
                { id: "cms", label: "CMS Content", count: totalCmsEntries },
                { id: "audit", label: "Audit & Users", count: counts.totalUsers },
              ]}
            />

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-4 py-2 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-colors cursor-pointer"
            >
              {exported ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
              {exported ? "Exported" : "Export CSV"}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {tab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EXPO }}
              className="space-y-6"
            >
              {/* 4 Real KPI Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* Primary Solid Contrast Card */}
                <div className="rounded-[22px] bg-[#111827] dark:bg-[#F9FAFB] text-white dark:text-[#111827] p-5 shadow-sm flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/75 dark:text-[#111827]/75">
                      Product Microsites
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 dark:bg-[#111827]/10 px-2.5 py-0.5 text-[11px] font-bold">
                      {siteLiveRate}% live
                    </span>
                  </div>
                  <div>
                    <div className="text-3xl font-bold tracking-tight tabular-nums">
                      <AnimatedCount value={counts.totalWebsites} />
                    </div>
                    <p className="mt-1 text-xs text-white/70 dark:text-[#111827]/70">
                      {counts.liveWebsites} live · {counts.draftWebsites} draft · {counts.suspendedWebsites} suspended
                    </p>
                  </div>
                  <Link
                    href="/admin/sites"
                    className="inline-flex items-center justify-between rounded-xl bg-white/10 dark:bg-[#111827]/10 px-3 py-2 text-xs font-semibold hover:bg-white/15 dark:hover:bg-[#111827]/15 transition-colors"
                  >
                    <span>Manage subdomains</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Release Deployments */}
                <div className="rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
                      Release Builds
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#059669] dark:text-[#34D399] px-2.5 py-0.5 text-[11px] font-bold">
                      {deployPassRate}% pass
                    </span>
                  </div>
                  <div>
                    <div className="text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                      <AnimatedCount value={counts.totalDeployments} />
                    </div>
                    <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                      {counts.liveDeployments} live · {counts.deploymentsToday} today · {counts.failedDeployments} failed
                    </p>
                  </div>
                  <Link
                    href="/admin/deployments"
                    className="inline-flex items-center justify-between rounded-xl bg-[#F9FAFB] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] px-3 py-2 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors"
                  >
                    <span>Release pipeline</span>
                    <GitBranch className="h-3.5 w-3.5 text-[#6B7280]" />
                  </Link>
                </div>

                {/* CMS Content */}
                <div className="rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
                      Editorial & Ingredients
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F4F6] dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB] px-2.5 py-0.5 text-[11px] font-bold border border-[#E5E7EB] dark:border-[#27272A]">
                      {cmsPublishRate}% published
                    </span>
                  </div>
                  <div>
                    <div className="text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                      <AnimatedCount value={totalCmsEntries} />
                    </div>
                    <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                      {counts.totalArticles} articles · {counts.totalIngredients} ingredients · {counts.totalAuthors} authors
                    </p>
                  </div>
                  <Link
                    href="/admin/articles"
                    className="inline-flex items-center justify-between rounded-xl bg-[#F9FAFB] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] px-3 py-2 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors"
                  >
                    <span>Open Articles CMS</span>
                    <BookOpen className="h-3.5 w-3.5 text-[#6B7280]" />
                  </Link>
                </div>

                {/* Storage & Accounts */}
                <div className="rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 shadow-xs flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
                      Active Storage & Team
                    </span>
                    <HardDrive className="h-4 w-4 text-[#111827] dark:text-[#F9FAFB]" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                      {formatBytes(counts.totalStorageBytes)}
                    </div>
                    <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                      {counts.totalMedia} media assets · {counts.totalUsers} platform users
                    </p>
                  </div>
                  <Link
                    href="/admin/media"
                    className="inline-flex items-center justify-between rounded-xl bg-[#F9FAFB] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] px-3 py-2 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors"
                  >
                    <span>Media library</span>
                    <ImageIcon className="h-3.5 w-3.5 text-[#6B7280]" />
                  </Link>
                </div>
              </div>

              {/* Row 2: 12-Month Real Activity Bars + System Readiness Card */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <section className="lg:col-span-8 rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                        12-Month Platform Velocity
                      </h2>
                      <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] mt-0.5">
                        Real deployments, CMS entries, and product sites recorded per month
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#111827] dark:bg-[#F9FAFB]" />
                        Deployments
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#71717A] dark:bg-[#A1A1AA]" />
                        CMS Content
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#D4D4D8] dark:bg-[#3F3F46]" />
                        Sites
                      </span>
                    </div>
                  </div>

                  <div className="relative h-56 grid grid-cols-12 items-end gap-2 sm:gap-3 pt-6">
                    {monthlySeries.map((pt, idx) => {
                      const total = pt.deployments + pt.content + pt.sites;
                      const heightPct = total > 0 ? Math.max(8, (total / maxMonthlyTotal) * 100) : 4;
                      const isHovered = hoveredMonth === idx;
                      return (
                        <div
                          key={pt.label}
                          onMouseEnter={() => setHoveredMonth(idx)}
                          onMouseLeave={() => setHoveredMonth(null)}
                          className="relative h-full flex flex-col items-center justify-end gap-2 group"
                        >
                          {isHovered && (
                            <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap rounded-xl bg-[#111827] dark:bg-[#F9FAFB] text-white dark:text-[#111827] px-2.5 py-1.5 text-[11px] font-semibold shadow-lg pointer-events-none">
                              <div>{pt.label}</div>
                              <div className="font-normal opacity-90">
                                {pt.deployments} deploys · {pt.content} cms · {pt.sites} sites
                              </div>
                            </div>
                          )}
                          <div className="w-full max-w-[34px] flex-1 flex items-end">
                            <motion.div
                              initial={{ scaleY: 0 }}
                              animate={{ scaleY: 1 }}
                              transition={{ duration: 0.65, delay: idx * 0.03, ease: EXPO }}
                              style={{
                                height: `${heightPct}%`,
                                originY: 1,
                              }}
                              className={`w-full rounded-t-lg overflow-hidden flex flex-col-reverse transition-opacity ${
                                hoveredMonth !== null && !isHovered ? "opacity-55" : "opacity-100"
                              }`}
                            >
                              {total === 0 ? (
                                <div className="w-full h-full bg-[#F3F4F6] dark:bg-[#18181B]" />
                              ) : (
                                <>
                                  {pt.deployments > 0 && (
                                    <div
                                      style={{ flexGrow: pt.deployments }}
                                      className="w-full bg-[#111827] dark:bg-[#F9FAFB]"
                                    />
                                  )}
                                  {pt.content > 0 && (
                                    <div
                                      style={{ flexGrow: pt.content }}
                                      className="w-full bg-[#71717A] dark:bg-[#A1A1AA]"
                                    />
                                  )}
                                  {pt.sites > 0 && (
                                    <div
                                      style={{ flexGrow: pt.sites }}
                                      className="w-full bg-[#D4D4D8] dark:bg-[#3F3F46]"
                                    />
                                  )}
                                </>
                              )}
                            </motion.div>
                          </div>
                          <span className="text-[11px] font-semibold text-[#6B7280] dark:text-[#A1A1AA] truncate">
                            {pt.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* System Readiness & Quick Actions */}
                <section className="lg:col-span-4 rounded-[22px] border border-[#27272A] bg-[#111827] dark:bg-[#121214] text-white p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-white/70">Platform Health Score</span>
                      <div className="mt-1 text-4xl font-bold tracking-tight tabular-nums">
                        <AnimatedCount value={healthScore} suffix="%" />
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/20 border border-[#10B981]/30 px-2.5 py-1 text-[11px] font-semibold text-[#34D399]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Live DB
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    {[
                      { label: "Live subdomains", val: siteLiveRate },
                      { label: "Deployment success", val: deployPassRate },
                      { label: "Published CMS ratio", val: cmsPublishRate },
                    ].map((bar) => (
                      <div key={bar.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-white/80">
                          <span>{bar.label}</span>
                          <span className="font-semibold tabular-nums text-white">{bar.val}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${bar.val}%` }}
                            transition={{ duration: 0.8, ease: EXPO }}
                            className="h-full rounded-full bg-white"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link
                      href="/admin/articles/new"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 px-3 py-2.5 text-xs font-semibold text-white transition-colors"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      New Article
                    </Link>
                    <Link
                      href="/admin/ingredients/new"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 px-3 py-2.5 text-xs font-semibold text-white transition-colors"
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      New Ingredient
                    </Link>
                  </div>
                </section>
              </div>

              {/* Row 3: Real Timestamp Heatmap + Catalog & Content Donut */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <section className="lg:col-span-7 rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                        Publishing & Deploy Schedule
                      </h2>
                      <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] mt-0.5">
                        {heatTotalEvents} recorded events grouped by weekday and time window
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
                      UTC buckets
                    </span>
                  </div>

                  <div className="grid grid-cols-[54px_repeat(7,minmax(0,1fr))] items-center gap-1.5">
                    {heatmap.map((row, r) => (
                      <div key={DAYPARTS[r]} className="contents">
                        <span className="text-[11px] font-semibold text-[#6B7280] dark:text-[#A1A1AA] text-right pr-2">
                          {DAYPART_SHORT[r]}
                        </span>
                        {row.map((val, c) => {
                          const intensity = val === 0 ? 0 : Math.ceil((val / maxHeat) * 4);
                          const bgClass =
                            intensity === 0
                              ? "bg-[#F3F4F6] dark:bg-[#18181B]"
                              : intensity === 1
                              ? "bg-[#E4E4E7] dark:bg-[#27272A]"
                              : intensity === 2
                              ? "bg-[#A1A1AA] dark:bg-[#52525B]"
                              : intensity === 3
                              ? "bg-[#52525B] dark:bg-[#A1A1AA]"
                              : "bg-[#111827] dark:bg-[#F9FAFB]";
                          const isHovered = hoveredHeat?.r === r && hoveredHeat?.c === c;
                          return (
                            <div
                              key={`${r}-${c}`}
                              onMouseEnter={() => setHoveredHeat({ r, c })}
                              onMouseLeave={() => setHoveredHeat(null)}
                              className={`relative h-8 rounded-lg ${bgClass} transition-transform ${
                                isHovered ? "scale-105 ring-2 ring-[#111827] dark:ring-white z-10" : ""
                              }`}
                              title={`${DAYS[c]} ${DAYPARTS[r]}: ${val} events`}
                            >
                              {isHovered && (
                                <div className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#111827] dark:bg-white text-white dark:text-[#111827] px-2 py-1 text-[10px] font-semibold shadow-md pointer-events-none z-20">
                                  {DAYS[c]} {DAYPART_SHORT[r]} · {val}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                    <div />
                    {DAYS.map((d) => (
                      <span
                        key={d}
                        className="text-center text-[11px] font-semibold text-[#6B7280] dark:text-[#A1A1AA] pt-1"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </section>

                {/* Real Entity Breakdown Donut */}
                <section className="lg:col-span-5 rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                        Content & Asset Mix
                      </h2>
                      <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] mt-0.5">
                        {counts.totalCategories} categories · {counts.totalAuthors} authors
                      </p>
                    </div>
                    <Tags className="h-4 w-4 text-[#6B7280] dark:text-[#A1A1AA]" />
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative h-36 w-36 shrink-0 grid place-items-center">
                      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                        <circle
                          cx="60"
                          cy="60"
                          r="45"
                          fill="none"
                          strokeWidth="16"
                          className="stroke-[#F3F4F6] dark:stroke-[#18181B]"
                        />
                        {donutSlices.sum > 0 &&
                          (() => {
                            const C = 2 * Math.PI * 45;
                            let offset = 0;
                            return donutSlices.items.map((item, idx) => {
                              if (item.value === 0) return null;
                              const frac = item.value / donutSlices.sum;
                              const len = Math.max(0, frac * C - 3);
                              const dashOffset = -offset;
                              offset += frac * C;
                              return (
                                <circle
                                  key={item.label}
                                  cx="60"
                                  cy="60"
                                  r="45"
                                  fill="none"
                                  stroke={item.shade}
                                  strokeWidth={hoveredSlice === idx ? 19 : 16}
                                  strokeLinecap="round"
                                  strokeDasharray={`${len} ${C}`}
                                  strokeDashoffset={dashOffset}
                                  onMouseEnter={() => setHoveredSlice(idx)}
                                  onMouseLeave={() => setHoveredSlice(null)}
                                  className="transition-all duration-200 cursor-pointer"
                                />
                              );
                            });
                          })()}
                      </svg>
                      <div className="absolute text-center pointer-events-none">
                        <div className="text-xl font-bold text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                          {hoveredSlice !== null
                            ? donutSlices.items[hoveredSlice]?.value ?? 0
                            : donutSlices.sum}
                        </div>
                        <div className="text-[11px] font-medium text-[#6B7280] dark:text-[#A1A1AA]">
                          {hoveredSlice !== null
                            ? donutSlices.items[hoveredSlice]?.label
                            : "Total items"}
                        </div>
                      </div>
                    </div>

                    <div className="w-full space-y-2.5 text-xs">
                      {donutSlices.items.map((item, idx) => {
                        const pctVal =
                          donutSlices.sum > 0
                            ? Math.round((item.value / donutSlices.sum) * 100)
                            : 0;
                        return (
                          <div
                            key={item.label}
                            onMouseEnter={() => setHoveredSlice(idx)}
                            onMouseLeave={() => setHoveredSlice(null)}
                            className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 transition-colors cursor-default ${
                              hoveredSlice === idx
                                ? "bg-[#F3F4F6] dark:bg-[#18181B]"
                                : ""
                            }`}
                          >
                            <span className="inline-flex items-center gap-2 font-medium text-[#111827] dark:text-[#F9FAFB]">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: item.shade }}
                              />
                              {item.label}
                            </span>
                            <span className="font-semibold tabular-nums text-[#6B7280] dark:text-[#A1A1AA]">
                              {item.value} ({pctVal}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              </div>

              {/* Row 4: Real Latest Deployments + Real Audit Logs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <section className="rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
                      <Layers className="h-4 w-4 text-[#6B7280]" />
                      Latest Deployments
                    </h2>
                    <Link
                      href="/admin/deployments"
                      className="text-xs font-semibold text-[#111827] dark:text-white hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  {deployments.length === 0 ? (
                    <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] py-4">
                      No deployments recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
                      {deployments.slice(0, 6).map((d) => (
                        <div
                          key={d.id}
                          className="py-3 flex items-center justify-between gap-4 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-[#111827] dark:text-[#F9FAFB] truncate">
                              {d.websiteName}
                            </p>
                            <p className="font-mono text-[#6B7280] dark:text-[#A1A1AA] truncate mt-0.5">
                              {d.host} · v{d.version} · {formatBytes(d.fileSize)}
                            </p>
                          </div>
                          <div className="text-right shrink-0 space-y-1">
                            <StatusBadge status={d.status} />
                            <p className="text-[11px] text-[#9CA3AF] dark:text-[#71717A]">
                              {d.createdAtLabel}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
                      <Activity className="h-4 w-4 text-[#6B7280]" />
                      Recent Audit Logs
                    </h2>
                    <Link
                      href="/admin/logs"
                      className="text-xs font-semibold text-[#111827] dark:text-white hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  {logs.length === 0 ? (
                    <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] py-4">
                      No audit activity recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
                      {logs.slice(0, 6).map((log) => (
                        <div
                          key={log.id}
                          className="py-3 flex items-center justify-between gap-4 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-mono font-semibold text-[#111827] dark:text-[#F9FAFB]">
                              {log.action}
                            </span>
                            <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] truncate mt-0.5">
                              {log.userEmail || log.userName || "System"}
                            </p>
                          </div>
                          <span className="text-[11px] font-mono text-[#9CA3AF] dark:text-[#71717A] shrink-0">
                            {log.createdAtLabel}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </motion.div>
          )}

          {tab === "sites" && (
            <motion.div
              key="sites"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EXPO }}
              className="rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="h-4 w-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter microsites by name, subdomain, status..."
                    className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] text-xs text-[#111827] dark:text-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-[#111827] dark:focus:ring-white"
                  />
                </div>
                <Link
                  href="/dashboard/sites/new"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-[#111827]"
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  Deploy new site
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E5E7EB] dark:border-[#27272A] text-[#6B7280] dark:text-[#A1A1AA]">
                    <tr>
                      <th className="py-2.5 pr-4 font-semibold">Product Site</th>
                      <th className="py-2.5 pr-4 font-semibold">Subdomain</th>
                      <th className="py-2.5 pr-4 font-semibold">Category</th>
                      <th className="py-2.5 pr-4 font-semibold">Status</th>
                      <th className="py-2.5 pr-4 font-semibold">Builds</th>
                      <th className="py-2.5 font-semibold text-right">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
                    {filteredWebsites.map((w) => (
                      <tr key={w.id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]">
                        <td className="py-3 pr-4 font-semibold text-[#111827] dark:text-[#F9FAFB]">
                          {w.name}
                        </td>
                        <td className="py-3 pr-4 font-mono text-[#6B7280] dark:text-[#A1A1AA]">
                          <a
                            href={`https://${w.host}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 hover:underline"
                          >
                            {w.host}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </td>
                        <td className="py-3 pr-4 text-[#6B7280] dark:text-[#A1A1AA]">
                          {w.categoryName || "Uncategorized"}
                        </td>
                        <td className="py-3 pr-4">
                          <StatusBadge status={w.status} />
                        </td>
                        <td className="py-3 pr-4 font-mono text-[#111827] dark:text-[#F9FAFB]">
                          {w.deploymentsCount} {w.latestVersion ? `(v${w.latestVersion})` : ""}
                        </td>
                        <td className="py-3 text-right text-[#6B7280] dark:text-[#A1A1AA]">
                          {w.updatedAtLabel}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredWebsites.length === 0 && (
                  <p className="py-6 text-center text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                    No product microsites match this filter.
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {tab === "cms" && (
            <motion.div
              key="cms"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EXPO }}
              className="rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="h-4 w-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter articles and ingredients..."
                    className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] text-xs text-[#111827] dark:text-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-[#111827] dark:focus:ring-white"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href="/admin/articles/new"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] px-3.5 py-1.5 text-xs font-semibold hover:bg-[#F3F4F6] dark:hover:bg-[#18181B]"
                  >
                    + New Article
                  </Link>
                  <Link
                    href="/admin/ingredients/new"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] dark:bg-white px-3.5 py-1.5 text-xs font-semibold text-white dark:text-[#111827]"
                  >
                    + New Ingredient
                  </Link>
                </div>
              </div>

              <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
                {filteredCms.map((item) => (
                  <div
                    key={`${item.kind}-${item.id}`}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#F3F4F6] dark:bg-[#18181B] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#4B5563] dark:text-[#D4D4D8]">
                          {item.kind}
                        </span>
                        <Link
                          href={`/admin/${item.kind === "article" ? "articles" : "ingredients"}/${item.id}`}
                          className="font-semibold text-[#111827] dark:text-[#F9FAFB] hover:underline truncate"
                        >
                          {item.title}
                        </Link>
                      </div>
                      <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] truncate">
                        /{item.kind === "article" ? "articles" : "ingredients"}/{item.slug}
                        {item.authorName ? ` · ${item.authorName}` : ""}
                        {item.readTime ? ` · ${item.readTime}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <StatusBadge status={item.published ? "PUBLISHED" : "DRAFT"} />
                      <span className="text-[11px] text-[#9CA3AF] dark:text-[#71717A]">
                        {item.updatedAtLabel}
                      </span>
                    </div>
                  </div>
                ))}
                {filteredCms.length === 0 && (
                  <p className="py-6 text-center text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                    No articles or ingredients found.
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {tab === "audit" && (
            <motion.div
              key="audit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EXPO }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4"
            >
              <div className="lg:col-span-7 rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
                    <ScrollText className="h-4 w-4 text-[#6B7280]" />
                    Audit Stream
                  </h2>
                  <div className="relative w-full sm:w-56">
                    <Search className="h-3.5 w-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Filter audit logs..."
                      className="w-full h-8 pl-8 pr-3 rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] text-xs"
                    />
                  </div>
                </div>
                <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
                  {filteredLogs.map((l) => (
                    <div key={l.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-mono font-semibold text-[#111827] dark:text-[#F9FAFB]">
                          {l.action}
                        </p>
                        <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] truncate">
                          {l.userEmail || l.userName || "System"}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono text-[#9CA3AF] dark:text-[#71717A] shrink-0">
                        {l.createdAtLabel}
                      </span>
                    </div>
                  ))}
                  {filteredLogs.length === 0 && (
                    <p className="py-6 text-center text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                      No audit logs match this query.
                    </p>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 rounded-[22px] border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#6B7280]" />
                    Platform Accounts ({counts.totalUsers})
                  </h2>
                  <Link
                    href="/admin/users"
                    className="text-xs font-semibold text-[#111827] dark:text-white hover:underline"
                  >
                    Manage
                  </Link>
                </div>
                <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
                  {users.map((u) => (
                    <div key={u.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#111827] dark:text-[#F9FAFB] truncate">
                          {u.name}
                        </p>
                        <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] truncate">
                          {u.email}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-flex rounded-full bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] px-2 py-0.5 text-[10px] font-mono font-semibold text-[#111827] dark:text-[#F9FAFB]">
                          {u.role}
                        </span>
                        <p className="text-[10px] text-[#9CA3AF] mt-1">{u.createdAtLabel}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
