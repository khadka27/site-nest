import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import NotionFloatingToc from "@/components/articles/NotionFloatingToc";
import CurvedArticleHero from "@/components/articles/CurvedArticleHero";
import ArticleShareAskAi from "@/components/articles/ArticleShareAskAi";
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
import { getSubdomainHost } from "@/lib/domain";
import { formatDate } from "@/lib/utils";
import { SeoFaqAccordion } from "@/components/seo/SeoFaqAccordion";
import {
  EditorialPolicyBanner,
  RelatedContentSection,
} from "@/components/seo/BottomSeoSections";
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
    return { title: "Article Not Found - Top Supplements Online" };
  }

  return {
    title: `${article.title} - Top Supplements Online`,
    description: article.description || article.title,
    alternates: {
      canonical: `/articles/${article.slug}`,
    },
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

  const [relatedIngredients, relatedProducts, otherArticles] = await Promise.all([
    prisma.ingredient.findMany({
      where: { published: true },
      take: 3,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.website.findMany({
      where: { status: "LIVE" },
      take: 3,
      orderBy: { updatedAt: "desc" },
      include: { category: true },
    }),
    prisma.article.findMany({
      where: { published: true, NOT: { id: article.id } },
      take: 3,
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const articleFaqs = [
    {
      question: "How does Top Supplements Online review research articles?",
      answer: `Articles are checked by qualified editorial contributors for clear separation between mechanistic research findings and authorized European commercial food-supplement wording, with explicit revision timestamps.`,
    },
    {
      question: "Where can I view specifications for formulations discussed in our guides?",
      answer: `Each active ingredient links directly to our Ingredients Monograph index and to verified product dossiers detailing daily serving sizes, Nutrient Reference Values (NRVs), and batch COA contact procedures.`,
    },
    {
      question: "Is this educational guide intended as medical advice?",
      answer: `No. Editorial monographs are designed for educational clarity regarding nutrition, bioavailable forms, and sourcing transparency. Always consult a qualified clinician regarding individual health needs.`,
    },
  ];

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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8">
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
          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-8 sm:pb-10">
            <CurvedArticleHero
              mode="detail"
              variant="obsidian-split"
              items={[
                {
                  id: article.id,
                  slug: article.slug,
                  title: article.title,
                  description: article.description,
                  category: article.category,
                  readTime: readTimeDisplay,
                  updatedAtLabel: formatDate(article.updatedAt),
                  imageUrl: heroImg,
                  authorName: article.authorProfile?.name || article.author?.name,
                  authorSlug: article.authorProfile?.slug || null,
                },
              ]}
            />
          </section>
        )}

        {heroStyle === "minimal-centered" && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 pb-8 sm:pb-10 text-center space-y-4 sm:space-y-6">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
              {article.category && (
                <span className="px-2.5 py-1 rounded-lg bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] font-semibold text-[#111827] dark:text-[#F9FAFB] leading-snug max-w-full">
                  {article.category}
                </span>
              )}
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                {readTimeDisplay}
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                Updated {formatDate(article.updatedAt)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB] leading-[1.18]">
              {article.title}
            </h1>

            {article.description && (
              <p className="text-sm sm:text-lg text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed max-w-2xl mx-auto">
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

            <div className="pt-1">
              <ArticleShareAskAi
                title={article.title}
                slug={article.slug}
                category={article.category}
                description={article.description}
                centered
              />
            </div>

            {heroImg && (
              <div className="aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-[#F3F4F6] dark:bg-[#18181B]">
                <img
                  src={heroImg}
                  alt={article.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </section>
        )}

        {(heroStyle === "journal-card" || heroStyle === "editorial-split") && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-8 sm:pb-10">
            <CurvedArticleHero
              mode="detail"
              variant={heroStyle === "journal-card" ? "reversed-split" : "curved"}
              items={[
                {
                  id: article.id,
                  slug: article.slug,
                  title: article.title,
                  description: article.description,
                  category: article.category,
                  readTime: readTimeDisplay,
                  updatedAtLabel: formatDate(article.updatedAt),
                  imageUrl: heroImg,
                  authorName: article.authorProfile?.name || article.author?.name,
                  authorSlug: article.authorProfile?.slug || null,
                },
              ]}
            />
          </section>
        )}

        {/* ============================================================ */}
        {/* MAIN ARTICLE BODY + KEY POINTS + NOTION FLOATING TOC         */}
        {/* ============================================================ */}
        <section id="article-body" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 lg:pb-20">
          <div className="flex flex-col lg:flex-row lg:items-start gap-10 lg:gap-12">
            {/* Article Content Column */}
            <div className="flex-1 min-w-0 max-w-3xl space-y-8 sm:space-y-10">
              {/* Key Points / Takeaways Box */}
              {keyPoints.length > 0 && (
                <div className="rounded-2xl sm:rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-5 sm:p-7 space-y-4">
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

              {/* Rich Article Body */}
              <div className="overflow-x-auto">
                <article
                  className="article-prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: processedHtml }}
                />
              </div>

              {/* Bottom Share & Ask AI Callout */}
              <div className="rounded-2xl sm:rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-5 sm:p-6 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                    Share or Ask AI About This Research Guide
                  </h3>
                  <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] mt-0.5">
                    Summarize key takeaways or explore this monograph directly in ChatGPT, Gemini, Perplexity, Claude, or Grok.
                  </p>
                </div>
                <ArticleShareAskAi
                  title={article.title}
                  slug={article.slug}
                  category={article.category}
                  description={article.description}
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

          {/* Bottom SEO Cross-Links & Editorial Policy */}
          <div className="mt-14 pt-10 border-t border-[#E5E7EB] dark:border-[#27272A] space-y-12">
            <EditorialPolicyBanner
              updatedAtLabel={formatDate(article.updatedAt)}
              reviewerName={article.authorProfile?.name || article.author?.name}
              reviewerSlug={article.authorProfile?.slug}
              reviewerExpertise={article.authorProfile?.expertise}
            />

            <SeoFaqAccordion
              heading="Reader &amp; Editorial Questions"
              items={articleFaqs}
            />

            <RelatedContentSection
              heading="Related Ingredient Monographs"
              viewAllHref="/ingredients"
              viewAllLabel="All ingredients"
              kind="ingredient"
              items={relatedIngredients.map((ing) => ({
                id: ing.id,
                title: ing.title,
                href: `/ingredients/${ing.slug}`,
                description: ing.description,
                badge: ing.category || "Ingredient",
                meta: ing.readTime || estimateReadTime(ing.content),
                imageUrl: ing.coverImage || ing.heroImage,
              }))}
            />

            <RelatedContentSection
              heading="Relevant Supplement Formulations"
              viewAllHref="/products"
              viewAllLabel="Browse catalog"
              kind="product"
              items={relatedProducts.map((p) => ({
                id: p.id,
                title: p.name,
                href: `/products/${p.slug}`,
                description: p.description,
                badge: p.category?.name || "Formulation",
                meta: getSubdomainHost(p.subdomain),
                imageUrl: p.imageUrl,
              }))}
            />

            <RelatedContentSection
              heading="Continue Reading"
              viewAllHref="/articles"
              viewAllLabel="All articles"
              kind="article"
              items={otherArticles.map((art) => ({
                id: art.id,
                title: art.title,
                href: `/articles/${art.slug}`,
                description: art.description,
                badge: art.category || "Research",
                meta: art.readTime || estimateReadTime(art.content),
                imageUrl: art.coverImage || art.heroImage,
              }))}
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
