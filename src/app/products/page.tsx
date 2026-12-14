import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { SITE_URL } from "@/lib/domain";
import { estimateReadTime } from "@/lib/articles";
import { formatDate } from "@/lib/utils";
import ProductsCatalogView from "@/components/products/ProductsCatalogView";
import { SeoFaqAccordion } from "@/components/seo/SeoFaqAccordion";
import {
  EditorialPolicyBanner,
  RelatedContentSection,
} from "@/components/seo/BottomSeoSections";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const { search, category } = await searchParams;
  const hasFilters = Boolean(search || category);
  return {
    title: "Botanical Products & Bioactive Formulations — Top Supplements Online",
    description:
      "Explore our complete catalog of targeted botanical supplements, adaptogens, and bioactive longevity formulas. Each product features its own dedicated research microsite.",
    alternates: {
      canonical: "/products",
    },
    ...(hasFilters ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ProductsCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  // If an authenticated admin accesses the public catalog, redirect to the Admin Portal
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  const { search, category } = await searchParams;

  const where = {
    status: "LIVE" as const,
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" as const } },
        { description: { contains: search, mode: "insensitive" as const } },
        { subdomain: { contains: search, mode: "insensitive" as const } },
      ],
    }),
    ...(category && {
      category: { slug: category },
    }),
  };

  const [products, categories, relatedIngredients, relatedArticles, reviewer] =
    await Promise.all([
      prisma.website.findMany({
        where,
        include: {
          category: true,
          deployments: {
            where: { status: "LIVE" },
            orderBy: { version: "desc" },
            take: 1,
            select: {
              version: true,
              fileSize: true,
            },
          },
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.category.findMany({
        include: {
          _count: {
            select: { websites: { where: { status: "LIVE" } } },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.ingredient.findMany({
        where: { published: true },
        take: 3,
        orderBy: { updatedAt: "desc" },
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

  const catalogJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Botanical Products & Bioactive Formulations",
      url: `${SITE_URL}/products`,
      description:
        "Lab-verified supplement formulations engineered with chelated minerals, marine peptides, and standardized botanical extracts.",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products` },
      ],
    },
  ];

  const catalogFaqs = [
    {
      question: "How are Top Supplements Online formulations manufactured and tested?",
      answer:
        "Every product in our catalog is produced in cGMP-registered facilities (21 CFR Part 111) without magnesium stearate, silicon dioxide, or artificial colorants. Independent laboratories verify identity, active concentration, microbial clearance, and heavy metals per batch.",
    },
    {
      question: "Are all formulations eligible for European Union sale?",
      answer:
        "Standard nutrients such as Magnesium Bisglycinate and Type I & III Marine Collagen with Vitamin C follow EU authorized nutrition wording. Certain botanicals like Cordyceps militaris carry explicit EU Novel Food restriction notices and are excluded from EU commercial placement unless authorized.",
    },
    {
      question: "Why does each product link to a dedicated microsite?",
      answer:
        "Each formulation maintains both a specification dossier on www.topsupplementsonline.com and an isolated microsite so batch details, assay notes, and dosing tables load clearly without clutter.",
    },
    {
      question: "How do I request a Certificate of Analysis (COA) or wholesale pricing?",
      answer:
        "Visit our Contact desk or select Request Batch COA on any individual product page to receive batch testing documentation, regional dispatch details, and practitioner ordering terms.",
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(catalogJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
        <ProductsCatalogView
          products={products}
          categories={categories}
          initialSearch={search}
          initialCategory={category}
        />

        {/* Bottom Catalog SEO, Quality & Internal Linking Architecture */}
        <div className="pt-12 border-t border-[#E5E7EB] dark:border-[#27272A] space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4 max-w-prose">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                Formulation Standards Across Our Supplement Range
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                Every supplement listed on Top Supplements Online is selected for bioavailable delivery—such as fully reacted magnesium bisglycinate chelates, hydrolyzed marine peptides with vitamin C, and standardized 8:1 botanical fruiting-body extracts.
              </p>
              <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                Instead of relying on generic marketing copy, each product page discloses serving counts, active elemental values, Nutrient Reference Values (NRVs), allergen statements, and clear regional availability notices for European markets.
              </p>
            </div>

            <div className="lg:col-span-5 rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-3 text-xs sm:text-sm">
              <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                Quality, Manufacturer &amp; Fulfillment Summary
              </h3>
              <ul className="space-y-2 text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                <li>
                  <strong className="text-[#111827] dark:text-[#F9FAFB]">Manufacturing:</strong> cGMP Registered Facilities · Clean-label zero synthetic excipients
                </li>
                <li>
                  <strong className="text-[#111827] dark:text-[#F9FAFB]">Testing:</strong> Lot-verified assay checks &amp; ICP-MS heavy-metal screening
                </li>
                <li>
                  <strong className="text-[#111827] dark:text-[#F9FAFB]">Delivery &amp; Returns:</strong>{" "}
                  <Link href="/contact" className="font-semibold text-[#111827] dark:text-white underline">
                    Contact advisory desk
                  </Link>{" "}
                  for regional dispatch &amp; sealed-unit returns
                </li>
              </ul>
            </div>
          </div>

          <SeoFaqAccordion
            heading="Catalog & Formulation FAQs"
            items={catalogFaqs}
          />

          <RelatedContentSection
            heading="Explore Ingredient Monographs"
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
            heading="Research Guides & Buying Education"
            viewAllHref="/articles"
            viewAllLabel="All guides"
            kind="article"
            items={relatedArticles.map((art) => ({
              id: art.id,
              title: art.title,
              href: `/articles/${art.slug}`,
              description: art.description,
              badge: art.category || "Guide",
              meta: art.readTime || estimateReadTime(art.content),
              imageUrl: art.coverImage || art.heroImage,
            }))}
          />

          <EditorialPolicyBanner
            updatedAtLabel={formatDate(products[0]?.updatedAt || new Date())}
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
