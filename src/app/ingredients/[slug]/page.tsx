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
import { buildIngredientJsonLd, normalizeSocialLinks } from "@/lib/seo";
import { getSubdomainHost } from "@/lib/domain";
import { formatDate } from "@/lib/utils";
import { SeoFaqAccordion } from "@/components/seo/SeoFaqAccordion";
import {
  EditorialPolicyBanner,
  RelatedContentSection,
} from "@/components/seo/BottomSeoSections";
import {
  ArrowLeft,
  Clock,
  Calendar,
  CheckCircle2,
  ListChecks,
  Mail,
  ArrowUpRight,
  UserCheck,
} from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const ingredient = await prisma.ingredient.findFirst({
    where: { slug, published: true },
  });

  if (!ingredient) {
    return { title: "Ingredient Not Found - Top Supplements Online" };
  }

  return {
    title: `${ingredient.title} - Ingredient Monograph | Top Supplements Online`,
    description: ingredient.description || ingredient.title,
    alternates: {
      canonical: `/ingredients/${ingredient.slug}`,
    },
  };
}

export default async function IngredientDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  const { slug } = await params;

  const ingredient = await prisma.ingredient.findFirst({
    where: { slug, published: true },
    include: {
      author: { select: { name: true } },
      authorProfile: true,
    },
  });

  if (!ingredient) {
    notFound();
  }

  const [relatedProducts, otherIngredients, relatedArticles] =
    await Promise.all([
      prisma.website.findMany({
        where: { status: "LIVE" },
        take: 3,
        orderBy: { updatedAt: "desc" },
        include: { category: true },
      }),
      prisma.ingredient.findMany({
        where: { published: true, NOT: { id: ingredient.id } },
        take: 3,
        orderBy: { updatedAt: "desc" },
      }),
      prisma.article.findMany({
        where: { published: true },
        take: 3,
        orderBy: { updatedAt: "desc" },
      }),
    ]);

  const ingredientFaqs = [
    {
      question: `How do I evaluate ${ingredient.title} quality on a supplement label?`,
      answer: `Check for explicit compound identity (for example, botanical part used or chelated salt form), standardized active percentages rather than raw extract weight alone, and transparent Certificate of Analysis (COA) testing for heavy metals and contaminants.`,
    },
    {
      question: `Who should consult a healthcare professional before taking ${ingredient.title}?`,
      answer: `Individuals who are pregnant, nursing, managing a diagnosed medical condition, or taking prescription medications should consult a qualified healthcare professional before introducing concentrated supplemental compounds.`,
    },
    {
      question: `Does European nutrition law distinguish research from commercial claims?`,
      answer: `Yes. Under European Regulation (EC) No 1924/2006, peer-reviewed mechanistic research cannot be turned into unauthorized medical claims on commercial supplement labels. Every monograph on Top Supplements Online keeps scientific study notes distinct from commercial product wording.`,
    },
  ];

  const { html: processedHtml, headings } = processArticleHeadings(ingredient.content);
  const readTimeDisplay = ingredient.readTime || estimateReadTime(ingredient.content);
  const keyPoints = Array.isArray(ingredient.keyPoints)
    ? (ingredient.keyPoints as unknown as ArticleKeyPoint[])
    : [];
  const heroStyle = (ingredient.heroStyle as HeroStyle) || "editorial-split";
  const heroImg = ingredient.heroImage || ingredient.coverImage;
  const jsonLdSchemas = buildIngredientJsonLd(ingredient);
  const authorSocials = ingredient.authorProfile
    ? normalizeSocialLinks(ingredient.authorProfile.socialLinks)
    : {};

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200 overflow-x-clip">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Auto-Generated Ingredient & FAQPage JSON-LD Structured Data */}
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
            href="/ingredients"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All ingredients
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
              basePath="/ingredients"
              items={[
                {
                  id: ingredient.id,
                  slug: ingredient.slug,
                  title: ingredient.title,
                  description: ingredient.description,
                  category: ingredient.category,
                  readTime: readTimeDisplay,
                  updatedAtLabel: formatDate(ingredient.updatedAt),
                  imageUrl: heroImg,
                  authorName: ingredient.authorProfile?.name || ingredient.author?.name,
                  authorSlug: ingredient.authorProfile?.slug || null,
                },
              ]}
            />
          </section>
        )}

        {heroStyle === "minimal-centered" && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 pb-8 sm:pb-10 text-center space-y-4 sm:space-y-6">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
              {ingredient.category && (
                <span className="px-2.5 py-1 rounded-lg bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] font-semibold text-[#111827] dark:text-[#F9FAFB] leading-snug max-w-full">
                  {ingredient.category}
                </span>
              )}
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                {readTimeDisplay}
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                Updated {formatDate(ingredient.updatedAt)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB] leading-[1.18]">
              {ingredient.title}
            </h1>

            {ingredient.description && (
              <p className="text-sm sm:text-lg text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed max-w-2xl mx-auto">
                {ingredient.description}
              </p>
            )}

            {(ingredient.authorProfile || ingredient.author?.name) && (
              <p className="text-xs font-medium text-[#6B7280] dark:text-[#A1A1AA]">
                Reviewed by{" "}
                {ingredient.authorProfile ? (
                  <Link
                    href={`/authors/${ingredient.authorProfile.slug}`}
                    className="text-[#111827] dark:text-[#F9FAFB] font-semibold underline underline-offset-2"
                  >
                    {ingredient.authorProfile.name}
                  </Link>
                ) : (
                  <span className="text-[#111827] dark:text-[#F9FAFB] font-semibold">
                    {ingredient.author?.name}
                  </span>
                )}
              </p>
            )}

            <div className="pt-1">
              <ArticleShareAskAi
                title={ingredient.title}
                slug={ingredient.slug}
                basePath="/ingredients"
                category={ingredient.category}
                description={ingredient.description}
                centered
              />
            </div>

            {heroImg && (
              <div className="aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-[#F3F4F6] dark:bg-[#18181B]">
                <img
                  src={heroImg}
                  alt={ingredient.title}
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
              basePath="/ingredients"
              items={[
                {
                  id: ingredient.id,
                  slug: ingredient.slug,
                  title: ingredient.title,
                  description: ingredient.description,
                  category: ingredient.category,
                  readTime: readTimeDisplay,
                  updatedAtLabel: formatDate(ingredient.updatedAt),
                  imageUrl: heroImg,
                  authorName: ingredient.authorProfile?.name || ingredient.author?.name,
                  authorSlug: ingredient.authorProfile?.slug || null,
                },
              ]}
            />
          </section>
        )}

        {/* ============================================================ */}
        {/* MAIN INGREDIENT MONOGRAPH BODY + KEY POINTS + FLOATING TOC   */}
        {/* ============================================================ */}
        <section id="article-body" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 lg:pb-20">
          <div className="flex flex-col lg:flex-row lg:items-start gap-10 lg:gap-12">
            <div className="flex-1 min-w-0 max-w-3xl space-y-8 sm:space-y-10">
              {keyPoints.length > 0 && (
                <div className="rounded-2xl sm:rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-5 sm:p-7 space-y-4">
                  <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
                    <ListChecks className="h-4 w-4 text-[#10B981]" />
                    Clinical Specifications &amp; Highlights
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
                    Share or Ask AI About This Ingredient
                  </h3>
                  <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] mt-0.5">
                    Summarize active standardization markers or explore this monograph in ChatGPT, Gemini, Perplexity, Claude, or Grok.
                  </p>
                </div>
                <ArticleShareAskAi
                  title={ingredient.title}
                  slug={ingredient.slug}
                  basePath="/ingredients"
                  category={ingredient.category}
                  description={ingredient.description}
                />
              </div>

              {ingredient.authorProfile && (
                <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 sm:p-7 flex flex-col sm:flex-row gap-5 items-start">
                  <div className="h-16 w-16 rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] flex items-center justify-center shrink-0">
                    {ingredient.authorProfile.avatarUrl ? (
                      <img
                        src={ingredient.authorProfile.avatarUrl}
                        alt={ingredient.authorProfile.name}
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
                          Researched &amp; Reviewed By
                        </p>
                        <Link
                          href={`/authors/${ingredient.authorProfile.slug}`}
                          className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] hover:underline underline-offset-4"
                        >
                          {ingredient.authorProfile.name}
                        </Link>
                      </div>
                      <Link
                        href={`/authors/${ingredient.authorProfile.slug}`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3 py-1 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A]"
                      >
                        Full profile
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>

                    {ingredient.authorProfile.expertise && (
                      <p className="text-xs font-medium text-[#4B5563] dark:text-[#D4D4D8]">
                        Expert in: {ingredient.authorProfile.expertise}
                      </p>
                    )}

                    {ingredient.authorProfile.bio && (
                      <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                        {ingredient.authorProfile.bio}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                      <a
                        href={`mailto:${ingredient.authorProfile.email}`}
                        className="inline-flex items-center gap-1 text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {ingredient.authorProfile.email}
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

            <NotionFloatingToc headings={headings} />
          </div>

          {/* Bottom SEO Internal Linking & Monograph Authority */}
          <div className="mt-14 pt-10 border-t border-[#E5E7EB] dark:border-[#27272A] space-y-12">
            <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold text-[#111827] dark:text-[#F9FAFB]">
                How to Choose a Clean Supplement Form
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs sm:text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                <div className="space-y-1.5">
                  <h3 className="font-bold text-[#111827] dark:text-[#F9FAFB]">
                    1. Standardized Identity
                  </h3>
                  <p>
                    Look for verified plant part disclosure (such as fruiting body over grain mycelium) or exact chelated elemental mineral values rather than opaque proprietary blends.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-bold text-[#111827] dark:text-[#F9FAFB]">
                    2. Zero Flow-Agent Clutter
                  </h3>
                  <p>
                    Clean formulations avoid synthetic excipients like magnesium stearate, silicon dioxide, and artificial colorants whenever manufacturing stability allows.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-bold text-[#111827] dark:text-[#F9FAFB]">
                    3. Independent COA Screening
                  </h3>
                  <p>
                    Confirm third-party ICP-MS heavy-metal screening, microbial clearance, and regional regulatory eligibility (such as EU Novel Food checks) before supplementation.
                  </p>
                </div>
              </div>
            </div>

            <SeoFaqAccordion
              heading={`${ingredient.title} - Frequently Asked Questions`}
              items={ingredientFaqs}
            />

            <RelatedContentSection
              heading="Related Supplement Formulations"
              viewAllHref="/products"
              viewAllLabel="All formulations"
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
              heading="Related Botanical & Nutrient Ingredients"
              viewAllHref="/ingredients"
              viewAllLabel="All ingredients"
              kind="ingredient"
              items={otherIngredients.map((ing) => ({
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
              heading="Related Research Articles & Guides"
              viewAllHref="/articles"
              viewAllLabel="All guides"
              kind="article"
              items={relatedArticles.map((art) => ({
                id: art.id,
                title: art.title,
                href: `/articles/${art.slug}`,
                description: art.description,
                badge: art.category || "Research",
                meta: art.readTime || estimateReadTime(art.content),
                imageUrl: art.coverImage || art.heroImage,
              }))}
            />

            <EditorialPolicyBanner
              updatedAtLabel={formatDate(ingredient.updatedAt)}
              reviewerName={ingredient.authorProfile?.name || ingredient.author?.name}
              reviewerSlug={ingredient.authorProfile?.slug}
              reviewerExpertise={ingredient.authorProfile?.expertise}
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
