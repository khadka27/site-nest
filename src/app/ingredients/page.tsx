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
import { FlaskConical, Search } from "lucide-react";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const { search, category } = await searchParams;
  const hasFilters = Boolean(search || category);
  return {
    title: "Active Ingredients & Botanical Monographs — Top Supplements Online",
    description:
      "Explore bioactive compounds, standardized extracts, chelated minerals, and safety assays documented on Top Supplements Online.",
    alternates: {
      canonical: "/ingredients",
    },
    ...(hasFilters ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function IngredientsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  const { search, category } = await searchParams;

  const [ingredients, allPublished, relatedProducts, relatedArticles, reviewer] =
    await Promise.all([
      prisma.ingredient.findMany({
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
      prisma.ingredient.findMany({
        where: { published: true },
        select: { category: true },
      }),
      prisma.website.findMany({
        where: { status: "LIVE" },
        take: 3,
        orderBy: { updatedAt: "desc" },
        include: { category: true },
      }),
      prisma.article.findMany({
        where: { published: true },
        take: 3,
        orderBy: { updatedAt: "desc" },
      }),
      prisma.author.findFirst({
        orderBy: { createdAt: "asc" },
      }),
    ]);

  const categories = Array.from(
    new Set(allPublished.map((i) => i.category).filter(Boolean) as string[])
  );

  const featuredSlides: CurvedHeroArticleItem[] = ingredients.slice(0, 3).map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    description: item.description,
    category: item.category,
    readTime: item.readTime || estimateReadTime(item.content),
    updatedAtLabel: formatDate(item.updatedAt),
    imageUrl: item.heroImage || item.coverImage,
    authorName: item.authorProfile?.name || item.author?.name,
    authorSlug: item.authorProfile?.slug || null,
  }));

  const ingredientsJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Active Ingredients & Botanical Monographs",
      url: `${SITE_URL}/ingredients`,
      description:
        "Detailed ingredient monographs covering compound forms, standardization ratios, food sources, safety interactions, and assay verification.",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Ingredients", item: `${SITE_URL}/ingredients` },
      ],
    },
  ];

  const ingredientFaqs = [
    {
      question: "What does active standardization mean on botanical monographs?",
      answer:
        "Standardization measures verified concentrations of marker compounds (such as rosavins in Rhodiola or cordycepin in fruiting bodies) rather than relying solely on crude raw weight, ensuring repeatable batch potency.",
    },
    {
      question: "Why compare chelated mineral forms against standard salts?",
      answer:
        "Organic chelates like magnesium bisglycinate or liposomal phospholipid delivery matrices are chosen for improved gastrointestinal tolerability and predictable elemental mineral composition compared to poorly soluble oxide salts.",
    },
    {
      question: "How does Top Supplements Online handle European Novel Food rules?",
      answer:
        "Every ingredient dossier evaluates pre-1997 consumption history and Regulation (EU) 2015/2283 Novel Food notifications, separating informational scientific literature from legally authorized commercial health claims.",
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(ingredientsJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        {/* Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E5E7EB] dark:border-[#27272A] pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] px-3.5 py-1 text-xs font-semibold text-[#4B5563] dark:text-[#D4D4D8]">
                <FlaskConical className="h-3.5 w-3.5 text-[#10B981]" />
                <span>Bioactive Ingredients Index</span>
              </div>
              <Link
                href="/authors"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3.5 py-1 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors"
              >
                Meet our researchers
              </Link>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Botanical &amp; Nutrient Ingredients
            </h1>
            <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
              Detailed ingredient monographs covering active standardization ratios, pharmacokinetics, and third-party lab verification.
            </p>
          </div>

          <form
            action="/ingredients"
            method="GET"
            className="w-full lg:w-80 shrink-0"
          >
            <div className="relative flex items-center bg-[#F9FAFB] dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] rounded-full p-1 pl-4 focus-within:border-[#111827] dark:focus-within:border-white">
              <Search className="h-4 w-4 text-[#9CA3AF] mr-2 shrink-0" />
              <input
                type="text"
                name="search"
                defaultValue={search || ""}
                placeholder="Search ingredients..."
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
              href="/ingredients"
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                !category
                  ? "bg-[#111827] text-white dark:bg-white dark:text-[#111827]"
                  : "bg-[#F9FAFB] dark:bg-[#121214] text-[#6B7280] dark:text-[#A1A1AA] border border-[#E5E7EB] dark:border-[#27272A] hover:text-[#111827] dark:hover:text-white"
              }`}
            >
              All Ingredients
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/ingredients?category=${encodeURIComponent(cat)}`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  category === cat
                    ? "bg-[#111827] text-white dark:bg-white dark:text-[#111827]"
                    : "bg-[#F9FAFB] dark:bg-[#121214] text-[#6B7280] dark:text-[#A1A1AA] border border-[#E5E7EB] dark:border-[#27272A] hover:text-[#111827] dark:hover:text-white"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>
        )}

        {ingredients.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-16 text-center space-y-3 max-w-xl mx-auto">
            <FlaskConical className="h-9 w-9 text-[#9CA3AF] mx-auto" />
            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              No published ingredients found
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">
              New active ingredient specifications will appear here as soon as they are published.
            </p>
            {(search || category) && (
              <Link
                href="/ingredients"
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
              <CurvedArticleHero
                mode="carousel"
                basePath="/ingredients"
                ctaLabel="Explore Ingredient"
                items={featuredSlides}
              />
            )}

            {/* Ingredients Showcase Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
              {ingredients.map((item) => {
                const readLabel = item.readTime || estimateReadTime(item.content);
                const updatedYear = String(new Date(item.updatedAt).getUTCFullYear());
                const tags = [
                  item.category || "Bioactive",
                  readLabel,
                ].filter(Boolean);

                return (
                  <NotchedShowcaseCard
                    key={item.id}
                    href={`/ingredients/${item.slug}`}
                    title={item.title}
                    description={item.description}
                    imageUrl={item.coverImage || item.heroImage}
                    topBadge={updatedYear}
                    tags={tags}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Ingredient Monograph SEO & Internal Linking */}
        <div className="pt-12 border-t border-[#E5E7EB] dark:border-[#27272A] space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-2.5">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                1. Mechanisms &amp; Forms
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                Each monograph compares chelated salts, phospholipid encapsulation, and fruiting-body extracts against standard raw materials so readers understand absorption kinetics.
              </p>
            </div>
            <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-2.5">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                2. Food Sources &amp; Usage
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                Supplements complement whole-food diets. Every dossier outlines natural dietary sources alongside typical elemental serving ranges and timing guidance.
              </p>
            </div>
            <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-2.5">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                3. Safety &amp; Interactions
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                Monographs clearly note who should exercise caution, medication interaction considerations, and statutory European Novel Food status where relevant.
              </p>
            </div>
          </div>

          <SeoFaqAccordion
            heading="Ingredient Research FAQs"
            items={ingredientFaqs}
          />

          <RelatedContentSection
            heading="Formulations Featuring These Ingredients"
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

          <RelatedContentSection
            heading="Related Buying Guides & Articles"
            viewAllHref="/articles"
            viewAllLabel="All articles"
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
            updatedAtLabel={formatDate(ingredients[0]?.updatedAt || new Date())}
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
