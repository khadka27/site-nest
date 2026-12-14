import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CurvedArticleHero, {
  type CurvedHeroArticleItem,
} from "@/components/articles/CurvedArticleHero";
import { NotchedShowcaseCard } from "@/components/ui/notched-showcase-card";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { getSubdomainHost, SITE_URL } from "@/lib/domain";
import { formatDate } from "@/lib/utils";
import { estimateReadTime } from "@/lib/articles";
import { SeoFaqAccordion } from "@/components/seo/SeoFaqAccordion";
import {
  EditorialPolicyBanner,
  RelatedContentSection,
} from "@/components/seo/BottomSeoSections";
import { BookOpen, Search } from "lucide-react";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const { search, category } = await searchParams;
  const hasFilters = Boolean(search || category);
  return {
    title: "Botanical Research Journal & Articles — Top Supplements Online",
    description:
      "Clinical monographs, bioavailability guides, and formulation notes covering active botanicals and longevity nutrition.",
    alternates: {
      canonical: "/articles",
    },
    ...(hasFilters ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  const { search, category } = await searchParams;

  const [articles, allPublished, relatedIngredients, relatedProducts, reviewer] =
    await Promise.all([
      prisma.article.findMany({
        where: {
          published: true,
          ...(category && { category }),
          ...(search && {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }),
        },
        include: {
          author: { select: { name: true } },
          authorProfile: { select: { name: true, slug: true } },
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.article.findMany({
        where: { published: true },
        select: { category: true },
      }),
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
      prisma.author.findFirst({
        orderBy: { createdAt: "asc" },
      }),
    ]);

  const categories = Array.from(
    new Set(allPublished.map((a) => a.category).filter(Boolean) as string[])
  );

  const featuredSlides: CurvedHeroArticleItem[] = articles.slice(0, 3).map((a) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    description: a.description,
    category: a.category,
    readTime: a.readTime || estimateReadTime(a.content),
    updatedAtLabel: formatDate(a.updatedAt),
    imageUrl: a.heroImage || a.coverImage,
    authorName: a.authorProfile?.name || a.author?.name,
    authorSlug: a.authorProfile?.slug || null,
  }));

  const journalJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Botanical Research Journal & Clinical Guides",
      url: `${SITE_URL}/articles`,
      description:
        "Peer-reviewed supplement buying guides, pharmacokinetic protocols, and formulation comparisons.",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Articles", item: `${SITE_URL}/articles` },
      ],
    },
  ];

  const journalFaqs = [
    {
      question: "Who writes and reviews the guides in this Research Journal?",
      answer:
        "Monographs are authored and checked by named contributors with nutritional biochemistry and analytical formulation expertise, whose full profiles and disclosures live on our Authors directory.",
    },
    {
      question: "How are scientific studies cited and updated?",
      answer:
        "Every research article tracks publication and revision timestamps and separates emerging mechanistic science from approved European health-claim guidelines.",
    },
    {
      question: "Where do I find specific supplement dosage and COA documentation?",
      answer:
        "Articles link directly into our Active Ingredients monographs and live Product dossiers, where full serving sizes, NRV data, and batch verification requests are displayed.",
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(journalJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        {/* Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E5E7EB] dark:border-[#27272A] pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] px-3.5 py-1 text-xs font-semibold text-[#4B5563] dark:text-[#D4D4D8]">
                <BookOpen className="h-3.5 w-3.5 text-[#10B981]" />
                <span>Botanical Research Journal</span>
              </div>
              <Link
                href="/authors"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3.5 py-1 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors"
              >
                Meet our authors
              </Link>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Clinical Monographs & Guides
            </h1>
            <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
              In-depth formulation breakdowns, extraction science, and bioavailability research written for clarity.
            </p>
          </div>

          <form
            action="/articles"
            method="GET"
            className="w-full lg:w-80 shrink-0"
          >
            <div className="relative flex items-center bg-[#F9FAFB] dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] rounded-full p-1 pl-4 focus-within:border-[#111827] dark:focus-within:border-white">
              <Search className="h-4 w-4 text-[#9CA3AF] mr-2 shrink-0" />
              <input
                type="text"
                name="search"
                defaultValue={search || ""}
                placeholder="Search articles..."
                className="w-full bg-transparent text-xs sm:text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none"
              />
              {category && <input type="hidden" name="category" value={category} />}
              <button
                type="submit"
                className="rounded-full bg-[#111827] dark:bg-white text-white dark:text-[#111827] px-4 py-1.5 text-xs font-semibold cursor-pointer shrink-0"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Category filter chips */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/articles"
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${!category
                  ? "bg-[#111827] text-white dark:bg-white dark:text-[#111827]"
                  : "bg-[#F9FAFB] dark:bg-[#121214] text-[#6B7280] dark:text-[#A1A1AA] border border-[#E5E7EB] dark:border-[#27272A] hover:text-[#111827] dark:hover:text-white"
                }`}
            >
              All Topics
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/articles?category=${encodeURIComponent(cat)}`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${category === cat
                    ? "bg-[#111827] text-white dark:bg-white dark:text-[#111827]"
                    : "bg-[#F9FAFB] dark:bg-[#121214] text-[#6B7280] dark:text-[#A1A1AA] border border-[#E5E7EB] dark:border-[#27272A] hover:text-[#111827] dark:hover:text-white"
                  }`}
              >
                {cat}
              </Link>
            ))}
          </div>
        )}

        {articles.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-16 text-center space-y-3 max-w-xl mx-auto">
            <BookOpen className="h-9 w-9 text-[#9CA3AF] mx-auto" />
            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              No published articles found
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">
              New research monographs will appear here as soon as they are published.
            </p>
            {(search || category) && (
              <Link
                href="/articles"
                className="inline-block text-xs font-semibold underline text-[#111827] dark:text-white"
              >
                Reset filters
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-10">
            {/* Curved Reference Hero Carousel */}
            {featuredSlides.length > 0 && (
              <CurvedArticleHero mode="carousel" items={featuredSlides} />
            )}

            {/* Articles Catalog Grid */}
            {articles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
                {articles.map((article) => {
                  const readLabel = article.readTime || estimateReadTime(article.content);
                  const updatedYear = String(new Date(article.updatedAt).getUTCFullYear());
                  const tags = [
                    article.category || "Research",
                    readLabel,
                  ].filter(Boolean);

                  return (
                    <NotchedShowcaseCard
                      key={article.id}
                      href={`/articles/${article.slug}`}
                      title={article.title}
                      description={article.description}
                      imageUrl={article.coverImage || article.heroImage}
                      topBadge={updatedYear}
                      tags={tags}
                      fallbackKind="book"
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Bottom Research Journal Editorial Standards & Cross-Links */}
        <div className="pt-12 border-t border-[#E5E7EB] dark:border-[#27272A] space-y-14">
          <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[#111827] dark:text-[#F9FAFB]">
                Editorial Policy &amp; Scientific Attribution
              </h2>
              <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                Health and nutritional content on Top Supplements Online follows strict YMYL editorial clarity: named author attribution, clear distinction between preclinical studies and human trials, and periodic updates aligned with European safety reviews.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <Link
                href="/authors"
                className="inline-flex items-center gap-2 rounded-full bg-[#111827] dark:bg-white text-white dark:text-[#111827] px-5 py-2.5 text-xs font-semibold hover:opacity-90"
              >
                Meet our authors
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]"
              >
                Our standards
              </Link>
            </div>
          </div>

          <SeoFaqAccordion
            heading="Research Journal FAQs"
            items={journalFaqs}
          />

          <RelatedContentSection
            heading="Referenced Ingredient Monographs"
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
            viewAllLabel="View catalog"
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

          <EditorialPolicyBanner
            updatedAtLabel={formatDate(articles[0]?.updatedAt || new Date())}
            reviewerName={reviewer?.name}
            reviewerSlug={reviewer?.slug}
            reviewerExpertise={reviewer?.expertise}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
