import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { getSubdomainHost } from "@/lib/domain";
import AdminLiveDashboard, {
  type AdminCmsRow,
  type AdminMonthlyPoint,
  type AdminTelemetryData,
} from "@/components/admin/AdminLiveDashboard";

export const dynamic = "force-dynamic";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function buildMonthlySeries(
  now: Date,
  deployDates: Date[],
  contentDates: Date[],
  siteDates: Date[]
): AdminMonthlyPoint[] {
  const buckets: AdminMonthlyPoint[] = [];
  const indexByKey = new Map<string, number>();

  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
    indexByKey.set(key, buckets.length);
    buckets.push({
      label: MONTH_NAMES[d.getUTCMonth()] ?? "Jan",
      deployments: 0,
      content: 0,
      sites: 0,
    });
  }

  for (const dt of deployDates) {
    const key = `${dt.getUTCFullYear()}-${dt.getUTCMonth()}`;
    const idx = indexByKey.get(key);
    if (idx !== undefined && buckets[idx]) buckets[idx].deployments += 1;
  }
  for (const dt of contentDates) {
    const key = `${dt.getUTCFullYear()}-${dt.getUTCMonth()}`;
    const idx = indexByKey.get(key);
    if (idx !== undefined && buckets[idx]) buckets[idx].content += 1;
  }
  for (const dt of siteDates) {
    const key = `${dt.getUTCFullYear()}-${dt.getUTCMonth()}`;
    const idx = indexByKey.get(key);
    if (idx !== undefined && buckets[idx]) buckets[idx].sites += 1;
  }

  return buckets;
}

function buildActivityHeatmap(timestamps: Date[]): number[][] {
  // 4 dayparts (0-8, 8-12, 12-16, 16-24 UTC) x 7 days (Mon=0 .. Sun=6)
  const grid = Array.from({ length: 4 }, () => Array.from({ length: 7 }, () => 0));
  for (const dt of timestamps) {
    const utcDay = dt.getUTCDay(); // 0=Sun..6=Sat
    const col = (utcDay + 6) % 7; // Mon=0..Sun=6
    const h = dt.getUTCHours();
    const row = h < 8 ? 0 : h < 12 ? 1 : h < 16 ? 2 : 3;
    grid[row][col] += 1;
  }
  return grid;
}

export default async function AdminDashboardOverview() {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setUTCHours(0, 0, 0, 0);
  const yearAgo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));

  const [
    totalWebsites,
    liveWebsites,
    draftWebsites,
    suspendedWebsites,
    failedWebsites,
    totalDeployments,
    liveDeployments,
    failedDeployments,
    deploymentsToday,
    totalArticles,
    publishedArticles,
    totalIngredients,
    publishedIngredients,
    totalAuthors,
    totalCategories,
    totalUsers,
    totalMedia,
    deployStorageAgg,
    mediaStorageAgg,
    deployTimestamps,
    siteTimestamps,
    articleTimestamps,
    ingredientTimestamps,
    logTimestamps,
    latestWebsites,
    latestDeployments,
    latestArticles,
    latestIngredients,
    latestLogs,
    latestUsers,
  ] = await Promise.all([
    prisma.website.count(),
    prisma.website.count({ where: { status: "LIVE" } }),
    prisma.website.count({ where: { status: "DRAFT" } }),
    prisma.website.count({ where: { status: "SUSPENDED" } }),
    prisma.website.count({ where: { status: "FAILED" } }),
    prisma.deployment.count(),
    prisma.deployment.count({ where: { status: "LIVE" } }),
    prisma.deployment.count({ where: { status: "FAILED" } }),
    prisma.deployment.count({ where: { createdAt: { gte: startOfToday } } }),
    prisma.article.count(),
    prisma.article.count({ where: { published: true } }),
    prisma.ingredient.count(),
    prisma.ingredient.count({ where: { published: true } }),
    prisma.author.count(),
    prisma.category.count(),
    prisma.user.count(),
    prisma.media.count(),
    prisma.deployment.aggregate({ _sum: { fileSize: true }, where: { status: "LIVE" } }),
    prisma.media.aggregate({ _sum: { size: true } }),
    prisma.deployment.findMany({ where: { createdAt: { gte: yearAgo } }, select: { createdAt: true } }),
    prisma.website.findMany({ where: { createdAt: { gte: yearAgo } }, select: { createdAt: true } }),
    prisma.article.findMany({ where: { createdAt: { gte: yearAgo } }, select: { createdAt: true } }),
    prisma.ingredient.findMany({ where: { createdAt: { gte: yearAgo } }, select: { createdAt: true } }),
    prisma.activityLog.findMany({ where: { createdAt: { gte: yearAgo } }, select: { createdAt: true } }),
    prisma.website.findMany({
      take: 25,
      orderBy: { updatedAt: "desc" },
      include: {
        category: { select: { name: true } },
        deployments: { orderBy: { version: "desc" }, take: 1, select: { version: true } },
        _count: { select: { deployments: true } },
      },
    }),
    prisma.deployment.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { website: { select: { id: true, name: true, subdomain: true } } },
    }),
    prisma.article.findMany({
      take: 15,
      orderBy: { updatedAt: "desc" },
      include: {
        author: { select: { name: true } },
        authorProfile: { select: { name: true } },
      },
    }),
    prisma.ingredient.findMany({
      take: 15,
      orderBy: { updatedAt: "desc" },
      include: {
        author: { select: { name: true } },
        authorProfile: { select: { name: true } },
      },
    }),
    prisma.activityLog.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.user.findMany({
      take: 15,
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
  ]);

  const deployDates = deployTimestamps.map((x) => x.createdAt);
  const siteDates = siteTimestamps.map((x) => x.createdAt);
  const contentDates = [
    ...articleTimestamps.map((x) => x.createdAt),
    ...ingredientTimestamps.map((x) => x.createdAt),
  ];
  const allEventDates = [
    ...deployDates,
    ...siteDates,
    ...contentDates,
    ...logTimestamps.map((x) => x.createdAt),
  ];

  const cmsItems: AdminCmsRow[] = [
    ...latestArticles.map((a) => ({
      id: a.id,
      kind: "article" as const,
      title: a.title,
      slug: a.slug,
      category: a.category,
      published: a.published,
      authorName: a.authorProfile?.name ?? a.author?.name ?? null,
      readTime: a.readTime,
      updatedAtLabel: formatDate(a.updatedAt),
      _ts: a.updatedAt.getTime(),
    })),
    ...latestIngredients.map((ing) => ({
      id: ing.id,
      kind: "ingredient" as const,
      title: ing.title,
      slug: ing.slug,
      category: ing.category,
      published: ing.published,
      authorName: ing.authorProfile?.name ?? ing.author?.name ?? null,
      readTime: ing.readTime,
      updatedAtLabel: formatDate(ing.updatedAt),
      _ts: ing.updatedAt.getTime(),
    })),
  ]
    .sort((a, b) => b._ts - a._ts)
    .slice(0, 20)
    .map(({ _ts, ...rest }) => rest);

  const staticBytes = deployStorageAgg._sum.fileSize ?? 0;
  const mediaBytes = mediaStorageAgg._sum.size ?? 0;

  const data: AdminTelemetryData = {
    counts: {
      totalWebsites,
      liveWebsites,
      draftWebsites,
      suspendedWebsites,
      failedWebsites,
      totalDeployments,
      liveDeployments,
      failedDeployments,
      deploymentsToday,
      totalArticles,
      publishedArticles,
      totalIngredients,
      publishedIngredients,
      totalAuthors,
      totalCategories,
      totalUsers,
      totalMedia,
      totalStorageBytes: staticBytes + mediaBytes,
      mediaStorageBytes: mediaBytes,
    },
    monthlySeries: buildMonthlySeries(now, deployDates, contentDates, siteDates),
    heatmap: buildActivityHeatmap(allEventDates),
    websites: latestWebsites.map((w) => ({
      id: w.id,
      name: w.name,
      subdomain: w.subdomain,
      host: getSubdomainHost(w.subdomain),
      status: w.status,
      categoryName: w.category?.name ?? null,
      deploymentsCount: w._count.deployments,
      latestVersion: w.deployments[0]?.version ?? null,
      updatedAtLabel: formatDate(w.updatedAt),
    })),
    deployments: latestDeployments.map((d) => ({
      id: d.id,
      websiteId: d.website.id,
      websiteName: d.website.name,
      subdomain: d.website.subdomain,
      host: getSubdomainHost(d.website.subdomain),
      version: d.version,
      status: d.status,
      fileSize: d.fileSize ?? 0,
      filesCount: d.filesCount ?? 0,
      createdAtLabel: formatDate(d.createdAt),
    })),
    cmsItems,
    logs: latestLogs.map((l) => ({
      id: l.id,
      action: l.action,
      userEmail: l.user?.email ?? null,
      userName: l.user?.name ?? null,
      createdAtLabel: formatDate(l.createdAt),
    })),
    users: latestUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAtLabel: formatDate(u.createdAt),
    })),
  };

  return <AdminLiveDashboard data={data} />;
}
