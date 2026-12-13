import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import NotionFloatingToc from "@/components/articles/NotionFloatingToc";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import {
  processArticleHeadings,
  estimateReadTime,
  type ArticleKeyPoint,
  type HeroStyle,
} from "@/lib/articles";
import { buildArticleJsonLd, normalizeSocialLinks } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, Clock, Calendar, CheckCircle2, ListChecks, Mail, ArrowUpRight, UserCheck } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await prisma.article.findFirst({
    where: { slug, published: true },
  });

  if (!article) {
    return { title: "Article Not Found — SiteNest Botanicals" };
  }

  return {
    title: `${article.title} — SiteNest Botanicals`,
    description: article.description || article.title,
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  const { slug } = await params;

  const article = await prisma.article.findFirst({
    where: { slug, published: true },
    include: {
      author: { select: { name: true } },
      authorProfile: true,
    },
  });

  if (!article) {
    notFound();
  }

  const { html: processedHtml, headings } = processArticleHeadings(article.content);
  const readTimeDisplay = article.readTime || estimateReadTime(article.content);
  const keyPoints = Array.isArray(article.keyPoints)
    ? (article.keyPoints as unknown as ArticleKeyPoint[])
    : [];
  const heroStyle = (article.heroStyle as HeroStyle) || "editorial-split";
  const heroImg = article.heroImage || article.coverImage;
  const jsonLdSchemas = buildArticleJsonLd(article);
  const authorSocials = article.authorProfile
    ? normalizeSocialLinks(article.authorProfile.socialLinks)
    : {};

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200 overflow-x-clip">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Auto-Generated Article & FAQPage JSON-LD Structured Data */}
        {jsonLdSchemas.map((schema, idx) => (
          <script
            key={idx}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
            }}
          />
        ))}

        {/* Back Breadcrumb */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <Link
            href="/articles"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All articles
          </Link>
        </div>

        {/* ============================================================ */}
        {/* DYNAMIC HERO SECTION (4 DISTINCT CMS LAYOUTS)                */}
        {/* ============================================================ */}
        {heroStyle === "full-bleed-overlay" && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
            <div className="relative rounded-3xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] min-h-[340px] sm:min-h-[420px] flex items-end bg-[#111827]">
              {heroImg && (
                <img
                  src={heroImg}
                  alt={article.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-50"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
              <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-3xl space-y-4 text-white">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {article.category && (
                    <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 font-semibold">
                      {article.category}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-gray-200">
                    <Clock className="h-3.5 w-3.5" />
                    {readTimeDisplay}
                  </span>
                  <span className="inline-flex items-center gap-1 text-gray-200">
                    <Calendar className="h-3.5 w-3.5" />
                    Updated {formatDate(article.updatedAt)}
                  </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                  {article.title}
                </h1>
                {article.description && (
                  <p className="text-sm sm:text-base text-gray-200 leading-relaxed max-w-2xl">
                    {article.description}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {heroStyle === "minimal-centered" && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 text-center space-y-6">
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
              {article.category && (
                <span className="px-3 py-1 rounded-full bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  {article.category}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {readTimeDisplay}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Updated {formatDate(article.updatedAt)}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB] leading-tight">
              {article.title}
            </h1>

            {article.description && (
              <p className="text-base sm:text-lg text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed max-w-2xl mx-auto">
                {article.description}
              </p>
            )}

            {heroImg && (
              <div className="aspect-[16/9] w-full rounded-3xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-[#F3F4F6] dark:bg-[#18181B]">
                <img
                  src={heroImg}
                  alt={article.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </section>
        )}

        {heroStyle === "journal-card" && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
            <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                <div className="flex items-center gap-3">
                  {article.category && (
                    <span className="px-3 py-1 rounded-full bg-white dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      {article.category}
                    </span>
                  )}
                  <span className="font-mono">/{article.slug}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {readTimeDisplay}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Updated {formatDate(article.updatedAt)}
                  </span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB] max-w-4xl">
                {article.title}
              </h1>

              {article.description && (
                <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed max-w-3xl">
                  {article.description}
                </p>
              )}

              {heroImg && (
                <div className="aspect-[21/9] w-full rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B]">
                  <img
                    src={heroImg}
                    alt={article.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>
          </section>
        )}

        {heroStyle === "editorial-split" && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-[#E5E7EB] dark:border-[#27272A] pb-10">
              <div className={heroImg ? "lg:col-span-7 space-y-4" : "lg:col-span-12 space-y-4 max-w-3xl"}>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                  {article.category && (
                    <span className="px-3 py-1 rounded-full bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      {article.category}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {readTimeDisplay}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Updated {formatDate(article.updatedAt)}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB] leading-tight">
                  {article.title}
                </h1>

                {article.description && (
                  <p className="text-base text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed max-w-2xl">
                    {article.description}
                  </p>
                )}

                {(article.authorProfile || article.author?.name) && (
                  <p className="text-xs font-medium text-[#6B7280] dark:text-[#A1A1AA]">
                    Written by{" "}
                    {article.authorProfile ? (
                      <Link
                        href={`/authors/${article.authorProfile.slug}`}
                        className="text-[#111827] dark:text-[#F9FAFB] font-semibold underline underline-offset-2"
                      >
                        {article.authorProfile.name}
                      </Link>
                    ) : (
                      <span className="text-[#111827] dark:text-[#F9FAFB] font-semibold">
                        {article.author?.name}
                      </span>
                    )}
                  </p>
                )}
              </div>

              {heroImg && (
                <div className="lg:col-span-5">
                  <div className="aspect-[4/3] w-full rounded-3xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-[#F3F4F6] dark:bg-[#18181B] shadow-xs">
                    <img
                      src={heroImg}
                      alt={article.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ============================================================ */}
        {/* MAIN ARTICLE BODY + KEY POINTS + NOTION FLOATING TOC         */}
        {/* ============================================================ */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="flex flex-col lg:flex-row lg:items-start gap-10 lg:gap-12">
            {/* Article Content Column */}
            <div className="flex-1 min-w-0 max-w-3xl space-y-10">
              {/* Key Points / Takeaways Box */}
              {keyPoints.length > 0 && (
                <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 sm:p-7 space-y-4">
                  <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
                    <ListChecks className="h-4 w-4 text-[#10B981]" />
                    Key Takeaways
                  </h2>
                  <ul className="space-y-3">
                    {keyPoints.map((kp, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5" />
                        <div className="leading-relaxed">
                          {kp.title && (
                            <span className="font-bold text-[#111827] dark:text-[#F9FAFB] mr-1.5">
                              {kp.title}:
                            </span>
                          )}
                          <span className="text-[#4B5563] dark:text-[#A1A1AA]">
                            {kp.detail}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Optional Cover Image (if distinct from Hero Image) */}
              {article.coverImage && article.heroImage && article.coverImage !== article.heroImage && (
                <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A]">
                  <img
                    src={article.coverImage}
                    alt={article.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              {/* Rich Article Body */}
              <div className="overflow-x-auto">
                <article
                  className="article-prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: processedHtml }}
                />
              </div>

              {/* Attributed Author Profile Card */}
              {article.authorProfile && (
                <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 sm:p-7 flex flex-col sm:flex-row gap-5 items-start">
                  <div className="h-16 w-16 rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] flex items-center justify-center shrink-0">
                    {article.authorProfile.avatarUrl ? (
                      <img
                        src={article.authorProfile.avatarUrl}
                        alt={article.authorProfile.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserCheck className="h-6 w-6 text-[#6B7280]" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2.5 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold text-[#10B981]">
                          Researched & Reviewed By
                        </p>
                        <Link
                          href={`/authors/${article.authorProfile.slug}`}
                          className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] hover:underline underline-offset-4"
                        >
                          {article.authorProfile.name}
                        </Link>
                      </div>
                      <Link
                        href={`/authors/${article.authorProfile.slug}`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3 py-1 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A]"
                      >
                        Full profile
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>

                    {article.authorProfile.expertise && (
                      <p className="text-xs font-medium text-[#4B5563] dark:text-[#D4D4D8]">
                        Expert in: {article.authorProfile.expertise}
                      </p>
                    )}

                    {article.authorProfile.bio && (
                      <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                        {article.authorProfile.bio}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                      <a
                        href={`mailto:${article.authorProfile.email}`}
                        className="inline-flex items-center gap-1 text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {article.authorProfile.email}
                      </a>
                      {Object.entries(authorSocials).map(([platform, url]) => (
                        <a
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#4B5563] dark:text-[#D4D4D8] hover:text-[#111827] dark:hover:text-white"
                        >
                          {platform}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Notion-Style Floating TOC */}
            <NotionFloatingToc headings={headings} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
