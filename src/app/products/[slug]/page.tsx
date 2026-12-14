import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { getSubdomainHost, getSubdomainUrl } from "@/lib/domain";
import { buildProductJsonLd } from "@/lib/seo";
import {
  ExternalLink,
  ArrowLeft,
  ShieldCheck,
  Leaf,
  FlaskConical,
  Award,
  Layers,
  AlertTriangle,
  FileCheck2,
  PackageCheck,
} from "lucide-react";
import { formatBytes, formatDate } from "@/lib/utils";
import { estimateReadTime } from "@/lib/articles";
import { SeoFaqAccordion } from "@/components/seo/SeoFaqAccordion";
import {
  EditorialPolicyBanner,
  RelatedContentSection,
} from "@/components/seo/BottomSeoSections";

const PRODUCT_SPECS: Record<
  string,
  {
    servingSize: string;
    servingsPerContainer: string;
    actives: string;
    nrv: string;
    directions: string;
    availability: string;
    euRestricted?: boolean;
  }
> = {
  "marine-collagen": {
    servingSize: "10.5 g (1 scoop)",
    servingsPerContainer: "30 servings",
    actives: "Hydrolyzed Type I & III Marine Collagen Peptides (10,000 mg), Hyaluronic Acid (100 mg), Vitamin C from Camu Camu (80 mg)",
    nrv: "Vitamin C: 100% NRV",
    directions: "Mix 1 scoop daily into cold water, coffee, or a smoothie.",
    availability: "In stock · cGMP Batch Verified",
  },
  "magnesium-glycinate": {
    servingSize: "2 capsules",
    servingsPerContainer: "60 servings",
    actives: "Elemental Magnesium as fully reacted Magnesium Bisglycinate Chelate in sunflower phospholipid liposomes (250 mg)",
    nrv: "Magnesium: 67% NRV",
    directions: "Take 2 capsules daily with food or 45 minutes prior to rest.",
    availability: "In stock · cGMP Batch Verified",
  },
  "cognitive-adaptogen": {
    servingSize: "2 vegetable capsules",
    servingsPerContainer: "30 servings",
    actives: "Hericium erinaceus 8:1 fruiting-body extract (1,000 mg), Rhodiola rosea root standardized to 3% rosavins (200 mg), L-Theanine (200 mg)",
    nrv: "Botanical actives (no established NRV)",
    directions: "Take 2 capsules in the morning with water.",
    availability: "In stock · Review fruiting-body compliance by country",
  },
  "wild-cordyceps": {
    servingSize: "2 vegetable capsules",
    servingsPerContainer: "30 servings",
    actives: "Cordyceps militaris fruiting-body dual extract standardized to ≥1.5% cordycepin & ≥30% beta-(1,3/1,6)-glucans (1,000 mg)",
    nrv: "Botanical actives (no established NRV)",
    directions: "Take 2 capsules daily with water.",
    availability: "US & Non-EU Markets Only (EU Novel Food restricted)",
    euRestricted: true,
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.website.findFirst({
    where: {
      OR: [{ slug }, { subdomain: slug }],
      status: "LIVE",
    },
  });

  if (!product) {
    return { title: "Product Not Found - Top Supplements Online" };
  }

  return {
    title: `${product.name} - Top Supplements Online`,
    description:
      product.description ||
      `Bioactive botanical formulation: ${product.name}. Featuring its own dedicated research microsite at ${getSubdomainHost(product.subdomain)}.`,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // If an authenticated admin accesses the public product page, redirect to the Admin Portal
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  const { slug } = await params;

  const product = await prisma.website.findFirst({
    where: {
      OR: [{ slug }, { subdomain: slug }],
      status: "LIVE",
    },
    include: {
      category: true,
      owner: { select: { name: true } },
      deployments: {
        where: { status: "LIVE" },
        orderBy: { version: "desc" },
        take: 1,
      },
    },
  });

  if (!product) {
    notFound();
  }

  const [relatedIngredients, relatedArticles, relatedProducts, reviewer] =
    await Promise.all([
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
      prisma.website.findMany({
        where: { status: "LIVE", NOT: { id: product.id } },
        take: 3,
        orderBy: { updatedAt: "desc" },
        include: { category: true },
      }),
      prisma.author.findFirst({
        orderBy: { createdAt: "asc" },
      }),
    ]);

  const latest = product.deployments[0];
  const productJsonLd = buildProductJsonLd(product);
  const specs = PRODUCT_SPECS[product.slug] || {
    servingSize: "See package label",
    servingsPerContainer: "30 servings",
    actives: product.description || `${product.name} standardized botanical preparation`,
    nrv: "Refer to batch COA dossier",
    directions: "Follow suggested daily serving on label; do not exceed recommended intake.",
    availability: "Batch Verified · Request COA for regional availability",
  };

  const productFaqs = [
    {
      question: `How should ${product.name} be taken daily?`,
      answer: `${specs.directions} Each container provides ${specs.servingsPerContainer} (${specs.servingSize} per serving). Do not exceed the stated daily serving unless advised by a healthcare professional.`,
    },
    {
      question: `What active ingredients are standardized inside ${product.name}?`,
      answer: `${specs.actives}. We exclude magnesium stearate, silicon dioxide, titanium dioxide, and artificial binders across every batch.`,
    },
    {
      question: `How can I inspect third-party purity results or batch COAs?`,
      answer: `Every lot undergoes third-party assay verification and heavy-metal screening under cGMP (21 CFR Part 111) controls. Request the Certificate of Analysis for Release v${latest?.version || 1} via our Contact desk.`,
    },
    {
      question: `What is the European delivery & availability guidance for this formula?`,
      answer: `${specs.availability}. Contact our advisory desk for country-specific dispatch eligibility, wholesale documentation, and unopened return conditions.`,
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Auto-Generated Product JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {/* Breadcrumb Navigation */}
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Botanical Catalog
        </Link>

        {/* Product Hero Header */}
        <div className="flex flex-col lg:flex-row gap-8 border-b border-[#E5E7EB] dark:border-[#27272A] pb-8 items-start justify-between">
          <div className="flex flex-col sm:flex-row gap-6 items-start flex-1">
            {product.imageUrl && (
              <div className="w-full sm:w-64 aspect-[4/3] rounded-2xl overflow-hidden bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] shrink-0 shadow-sm relative flex items-center justify-center p-3">
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain" />
                <span className="absolute bottom-2 right-2 text-[10px] font-mono bg-white/90 dark:bg-[#27272A]/90 text-[#4B5563] dark:text-[#D4D4D8] px-2 py-0.5 rounded border border-[#E5E7EB] dark:border-[#3F3F46]">
                  WebP Compressed
                </span>
              </div>
            )}

            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] dark:text-white bg-[#F3F4F6] dark:bg-[#27272A] px-3 py-1 rounded-full border border-[#E5E7EB] dark:border-[#3F3F46]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                  Live Formulation
                </span>
                {product.category && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] bg-white dark:bg-[#18181B] px-3 py-1 rounded-full border border-[#E5E7EB] dark:border-[#27272A]">
                    <Leaf className="h-3.5 w-3.5 text-[#111827] dark:text-white" />
                    {product.category.name}
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                {product.name}
              </h1>

              <div className="flex items-center gap-2 font-mono text-xs sm:text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                <span>Dedicated Product Subdomain:</span>
                <span className="font-bold underline decoration-[#111827]/40 dark:decoration-white/40 text-[#111827] dark:text-white">
                  {getSubdomainHost(product.subdomain)}
                </span>
              </div>

              {product.description && (
                <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed pt-1">
                  {product.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 lg:self-center">
            <a
              href={`/s/${product.subdomain}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] text-white dark:bg-white dark:text-[#111827] dark:hover:bg-[#E5E7EB] px-6 py-3 text-xs sm:text-sm font-semibold transition-all shadow-sm cursor-pointer"
            >
              Open Live Product Subdomain
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Clinical & Formulation Specs Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-4 space-y-1 shadow-sm">
            <div className="flex items-center gap-1.5 text-[#6B7280] dark:text-[#9CA3AF] text-[10px] uppercase font-semibold">
              <FlaskConical className="h-3.5 w-3.5 text-[#111827] dark:text-white" />
              Batch Release
            </div>
            <div className="text-[#111827] dark:text-[#F9FAFB] font-bold text-sm">
              Release v{latest?.version || 1}
            </div>
            <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
              Updated {formatDate(product.updatedAt)}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-4 space-y-1 shadow-sm">
            <div className="flex items-center gap-1.5 text-[#6B7280] dark:text-[#9CA3AF] text-[10px] uppercase font-semibold">
              <Award className="h-3.5 w-3.5 text-[#111827] dark:text-white" />
              Assay Standard
            </div>
            <div className="text-[#111827] dark:text-white font-bold text-sm">
              Third-Party Tested
            </div>
            <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
              Identity &amp; Heavy Metals
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-4 space-y-1 shadow-sm">
            <div className="flex items-center gap-1.5 text-[#6B7280] dark:text-[#9CA3AF] text-[10px] uppercase font-semibold">
              <ShieldCheck className="h-3.5 w-3.5 text-[#111827] dark:text-white" />
              Manufacturing
            </div>
            <div className="text-[#111827] dark:text-[#F9FAFB] font-bold text-sm">
              cGMP 21 CFR 111
            </div>
            <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
              Zero Synthetic Binders
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-4 space-y-1 shadow-sm">
            <div className="flex items-center gap-1.5 text-[#6B7280] dark:text-[#9CA3AF] text-[10px] uppercase font-semibold">
              <Layers className="h-3.5 w-3.5 text-[#111827] dark:text-white" />
              Microsite Bundle
            </div>
            <div className="text-[#111827] dark:text-[#F9FAFB] font-bold text-sm font-mono">
              {latest?.fileSize ? formatBytes(latest.fileSize) : "Static Dossier"}
            </div>
            <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
              Dedicated Subdomain
            </div>
          </div>
        </div>

        {/* Regional Regulatory Notice when applicable */}
        {specs.euRestricted && (
          <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] dark:bg-[#F59E0B]/10 p-5 flex items-start gap-3 text-xs sm:text-sm text-[#92400E] dark:text-[#FCD34D]">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">European Union Novel Food Restriction Notice</p>
              <p className="leading-relaxed opacity-90">
                <em>Cordyceps militaris</em> is subject to European Union Novel Food rules under Regulation (EU) 2015/2283. This formulation is documented for permitted non-EU markets and is not marketed for EU consumer sale without competent authority clearance.
              </p>
            </div>
          </div>
        )}

        {/* Complete Nutrition, Serving & Compliance Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-[#10B981]" />
              Supplement Facts &amp; Specification
            </h2>
            <dl className="divide-y divide-[#E5E7EB] dark:divide-[#27272A] text-xs sm:text-sm">
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="font-semibold text-[#6B7280] dark:text-[#A1A1AA]">Serving Size</dt>
                <dd className="col-span-2 text-[#111827] dark:text-[#F9FAFB] font-medium">{specs.servingSize} ({specs.servingsPerContainer})</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="font-semibold text-[#6B7280] dark:text-[#A1A1AA]">Active Composition</dt>
                <dd className="col-span-2 text-[#111827] dark:text-[#F9FAFB] leading-relaxed">{specs.actives}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="font-semibold text-[#6B7280] dark:text-[#A1A1AA]">Nutrient Reference</dt>
                <dd className="col-span-2 text-[#111827] dark:text-[#F9FAFB]">{specs.nrv}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="font-semibold text-[#6B7280] dark:text-[#A1A1AA]">Suggested Use</dt>
                <dd className="col-span-2 text-[#111827] dark:text-[#F9FAFB]">{specs.directions}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="font-semibold text-[#6B7280] dark:text-[#A1A1AA]">Excipients &amp; Allergens</dt>
                <dd className="col-span-2 text-[#111827] dark:text-[#F9FAFB]">Zero magnesium stearate, silicon dioxide, or artificial colorants. Verify full allergen statement on batch label.</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 flex flex-col justify-between gap-5 text-xs sm:text-sm">
            <div className="space-y-4">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-[#111827] dark:text-white" />
                Availability, COA &amp; Warnings
              </h2>
              <div className="space-y-2.5 text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                <p>
                  <strong className="text-[#111827] dark:text-[#F9FAFB]">Status:</strong> {specs.availability}
                </p>
                <p>
                  <strong className="text-[#111827] dark:text-[#F9FAFB]">Quality &amp; COA Records:</strong> Independent lot chromatography &amp; heavy-metal test certificates are available on request via{" "}
                  <Link href="/contact" className="font-semibold text-[#111827] dark:text-white underline underline-offset-2">
                    our quality desk
                  </Link>
                  .
                </p>
                <p>
                  <strong className="text-[#111827] dark:text-[#F9FAFB]">Statutory Notice:</strong> Food supplements should not be used as a substitute for a varied, balanced diet and healthy lifestyle. Do not exceed the recommended daily dose. Keep out of reach of young children.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between text-xs">
              <Link href="/terms" className="text-[#6B7280] dark:text-[#A1A1AA] hover:underline">
                Terms &amp; Disclaimers
              </Link>
              <Link href="/contact" className="font-semibold text-[#111827] dark:text-white hover:underline">
                Request Batch COA →
              </Link>
            </div>
          </div>
        </div>

        {/* Sandboxed Live Preview of Product Subdomain */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            <span className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
              Live Product Subdomain Sandboxed Preview
            </span>
            <span className="font-mono text-xs text-[#111827] dark:text-white font-semibold">
              {getSubdomainUrl(product.subdomain)}
            </span>
          </div>

          <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] overflow-hidden bg-white dark:bg-[#121214] shadow-sm">
            {/* Browser chrome header bar */}
            <div className="h-10 bg-[#F9FAFB] dark:bg-[#18181B] border-b border-[#E5E7EB] dark:border-[#27272A] flex items-center px-4 gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D1D5DB] dark:bg-[#3F3F46]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#D1D5DB] dark:bg-[#3F3F46]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#D1D5DB] dark:bg-[#3F3F46]" />
              <div className="ml-4 flex-1 max-w-md rounded-lg bg-white dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] px-3.5 py-1 text-xs font-mono text-[#6B7280] dark:text-[#9CA3AF] truncate flex items-center justify-between">
                <span>{getSubdomainUrl(product.subdomain)}</span>
                <span className="text-[10px] text-[#10B981] font-semibold">SSL SECURE</span>
              </div>
            </div>

            {/* Embedded Live Subdomain Preview */}
            <iframe
              src={`/s/${product.subdomain}`}
              title={product.name}
              className="w-full h-[650px] border-none bg-white"
            />
          </div>
        </div>

        {/* Bottom Product SEO & Educational Architecture */}
        <div className="pt-8 border-t border-[#E5E7EB] dark:border-[#27272A] space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-5 max-w-prose">
              <h2 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                About {product.name}
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                {product.description ||
                  `${product.name} is prepared by Top Supplements Online to deliver verified active concentration without synthetic excipients or opaque proprietary blends.`}
              </p>
              <div className="space-y-2">
                <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                  Key Formulation Highlights &amp; Suitability
                </h3>
                <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                  Designed for adults seeking clean-label daily nutritional routines in {product.category?.name || "targeted supplementation"}. Standardized composition ({specs.servingSize}) ensures consistent batch potency, while our isolated product microsite at{" "}
                  <span className="font-mono text-xs text-[#111827] dark:text-[#F9FAFB]">
                    {getSubdomainHost(product.subdomain)}
                  </span>{" "}
                  documents release specifications openly.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-4 text-xs sm:text-sm">
              <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                Manufacturer, Quality &amp; Returns
              </h3>
              <ul className="space-y-2.5 text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                <li>
                  <strong className="text-[#111827] dark:text-[#F9FAFB]">Manufacturer Standard:</strong> Top Supplements Online · cGMP Registered Facilities (21 CFR Part 111)
                </li>
                <li>
                  <strong className="text-[#111827] dark:text-[#F9FAFB]">Testing Protocol:</strong> Independent batch screening for active identity, microbial safety, and heavy metals.
                </li>
                <li>
                  <strong className="text-[#111827] dark:text-[#F9FAFB]">Delivery &amp; Unopened Returns:</strong> Regional dispatch details and sealed-unit return instructions are handled via{" "}
                  <Link href="/contact" className="font-semibold text-[#111827] dark:text-white underline">
                    Customer Advisory
                  </Link>
                  .
                </li>
              </ul>
            </div>
          </div>

          <SeoFaqAccordion
            heading={`${product.name} - Frequently Asked Questions`}
            items={productFaqs}
          />

          <RelatedContentSection
            heading="Related Botanical & Nutrient Ingredients"
            viewAllHref="/ingredients"
            viewAllLabel="All ingredients"
            kind="ingredient"
            items={relatedIngredients.map((ing) => ({
              id: ing.id,
              title: ing.title,
              href: `/ingredients/${ing.slug}`,
              description: ing.description,
              badge: ing.category || "Ingredient Dossier",
              meta: ing.readTime || estimateReadTime(ing.content),
              imageUrl: ing.coverImage || ing.heroImage,
            }))}
          />

          <RelatedContentSection
            heading="Related Educational Articles"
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

          <RelatedContentSection
            heading="Related Formulations"
            viewAllHref="/products"
            viewAllLabel="Full catalog"
            kind="product"
            items={relatedProducts.map((rel) => ({
              id: rel.id,
              title: rel.name,
              href: `/products/${rel.slug}`,
              description: rel.description,
              badge: rel.category?.name || "Formulation",
              meta: getSubdomainHost(rel.subdomain),
              imageUrl: rel.imageUrl,
            }))}
          />

          <EditorialPolicyBanner
            updatedAtLabel={formatDate(product.updatedAt)}
            reviewerName={reviewer?.name || product.owner?.name}
            reviewerSlug={reviewer?.slug}
            reviewerExpertise={reviewer?.expertise}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
