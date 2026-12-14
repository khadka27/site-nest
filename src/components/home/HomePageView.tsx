"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Globe,
  Headphones,
  Layers,
  Leaf,
  Lock,
  Search,
  ShieldCheck,
  Truck,
  UserCheck,
} from "lucide-react";
import HeroSection41, {
  type MenuData,
} from "@/components/ui/shadcn-studio-hero-section-41";
import { NotchedShowcaseCard } from "@/components/ui/notched-showcase-card";
import { getSubdomainHost } from "@/lib/domain";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface HomeProductItem {
  id: string;
  name: string;
  slug: string;
  subdomain: string;
  description: string | null;
  imageUrl: string | null;
  updatedAtYear: string;
  categoryName: string | null;
  latestVersion: number | null;
}

export interface HomeCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  count: number;
}

export interface HomeArticleItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category: string | null;
  readTime: string;
  imageUrl: string | null;
  updatedAtYear: string;
  authorName: string | null;
  authorSlug: string | null;
}

export interface HomeIngredientItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category: string | null;
  imageUrl: string | null;
}

export interface HomeAuthorItem {
  id: string;
  name: string;
  slug: string;
  expertise: string | null;
  bio: string | null;
  avatarUrl: string | null;
}

interface HomePageViewProps {
  products: HomeProductItem[];
  categories: HomeCategoryItem[];
  articles: HomeArticleItem[];
  ingredients: HomeIngredientItem[];
  authors: HomeAuthorItem[];
  heroMenuData: MenuData[];
}

const EU_COUNTRIES = [
  {
    code: "FR",
    flag: "🇫🇷",
    name: "France",
    language: "Français / English",
    currency: "EUR (€)",
    focus: "Magnésium bisglycinate, collagène marin & dossiers cliniques",
    note: "Full EU Regulation 1924/2006 aligned product framing and COA verification support.",
  },
  {
    code: "DE",
    flag: "🇩🇪",
    name: "Germany",
    language: "Deutsch / English",
    currency: "EUR (€)",
    focus: "Magnesiumbisglycinat, Kollagen & standardisierte Extrakte",
    note: "Clear elemental dosage disclosures, NRV % transparency, and additive-free specs.",
  },
  {
    code: "ES",
    flag: "🇪🇸",
    name: "Spain",
    language: "Español / English",
    currency: "EUR (€)",
    focus: "Magnesio bisglicinato, colágeno marino y formulaciones botánicas",
    note: "Category-organized nutritional profiles with batch laboratory validation.",
  },
  {
    code: "NL",
    flag: "🇳🇱",
    name: "Netherlands",
    language: "Nederlands / English",
    currency: "EUR (€)",
    focus: "Magnesium bisglycinaat, collageen poeder & clean nutrition",
    note: "Direct access to testing standards, microsite specs, and practitioner guidance.",
  },
  {
    code: "IT",
    flag: "🇮🇹",
    name: "Italy",
    language: "Italiano / English",
    currency: "EUR (€)",
    focus: "Magnesio bisglicinato, collagene marino & integratori mirati",
    note: "NRV-transparent composition specifications and statutory food supplement warnings.",
  },
  {
    code: "PL",
    flag: "🇵🇱",
    name: "Poland",
    language: "Polski / English",
    currency: "PLN (zł) / EUR",
    focus: "Magnez diglicynian, kolagen morski & suplementy sportowe",
    note: "Batch-verified nutritional dossiers and transparent European wholesale inquiries.",
  },
  {
    code: "BE",
    flag: "🇧🇪",
    name: "Belgium",
    language: "FR / NL / EN",
    currency: "EUR (€)",
    focus: "Chelated minerals, marine peptides & cognitive botanicals",
    note: "Multilingual European compliance readiness and accessible purity documentation.",
  },
  {
    code: "AT",
    flag: "🇦🇹",
    name: "Austria",
    language: "Deutsch / English",
    currency: "EUR (€)",
    focus: "Reine Aminosäuren, Chelat-Mineralien & Adaptogene",
    note: "Zero synthetic binders with third-party heavy metal screening.",
  },
  {
    code: "IE",
    flag: "🇮🇪",
    name: "Ireland",
    language: "English",
    currency: "EUR (€)",
    focus: "Sports recovery, magnesium bisglycinate & vitamin C peptides",
    note: "English-language technical monographs and direct advisory contact.",
  },
];

const FITNESS_GOALS = [
  {
    title: "Muscle & Structural Support",
    description:
      "Hydrolyzed Type I & III marine collagen peptides with Vitamin C contributing to normal collagen formation for cartilage and bone function.",
    query: "collagen",
    badge: "Connective & Protein",
  },
  {
    title: "Workout Performance & Hydration",
    description:
      "Clean, unflavored performance nutrition and standardized bioactive compounds prepared without artificial dyes or flow agents.",
    query: "performance",
    badge: "Training & Output",
  },
  {
    title: "Evening Recovery & Muscle Function",
    description:
      "Liposomal magnesium bisglycinate formulated for normal functioning of the nervous system, muscle function, and fatigue reduction.",
    query: "magnesium",
    badge: "Mineral Chelate",
  },
  {
    title: "Daily Cognitive Clarity",
    description:
      "Fruiting-body Hericium erinaceus and standardized botanical adaptogens without caffeine jitters or synthetic stimulants.",
    query: "cognitive",
    badge: "Botanical Focus",
  },
];

const HOME_FAQS = [
  {
    q: "Where can I buy supplements online in Europe?",
    a: "Top Supplements Online provides clean, laboratory-verified botanical supplements and chelated minerals with dedicated product dossiers, transparent ingredient specifications, and regional European guidance across France, Germany, Spain, the Netherlands, Italy, Poland, Belgium, Austria, and Ireland.",
  },
  {
    q: "Which European countries do you cover?",
    a: "Our European storefront roadmap and regional compliance coverage span France, Germany, Spain, the Netherlands, Italy, Poland, Belgium, Austria, and Ireland. Individual formulations also note specific EU Novel Food applicability where relevant.",
  },
  {
    q: "How long does supplement delivery take in Europe?",
    a: "Delivery estimates depend on destination country and dispatch method. Contact our advisory desk for regional fulfillment schedules, EU VAT documentation, and tracked carrier timelines.",
  },
  {
    q: "Are your supplements genuine and third-party tested?",
    a: "Yes. Every production batch is manufactured in cGMP-registered facilities (21 CFR Part 111 standards) and screened independently for identity, potency assays, microbial safety, and heavy metals. Batch Certificates of Analysis (COA) can be requested on every product page.",
  },
  {
    q: "Do you offer shipping and COA details upfront?",
    a: "Yes. Every product dossier lists full active composition, daily serving amounts, Nutrient Reference Values (NRVs), excipient standards, regional availability notices, and direct COA verification requests.",
  },
  {
    q: "Which payment and inquiry methods are supported?",
    a: "For consumer orders, wholesale practitioner inquiries, and clinical documentation requests, reach our team directly via our Contact desk using encrypted email and protected communication workflows.",
  },
  {
    q: "Can I return unopened supplements?",
    a: "Unopened, sealed bottles within the eligible return window are supported under our quality and fulfillment review process. Please check our Terms page or contact customer support with your batch or order reference.",
  },
  {
    q: "How can I choose the right supplement formulation?",
    a: "Browse by category or fitness goal, review the detailed Supplement Facts and Nutrient Reference Values on each product dossier, and read our author-reviewed guides on pharmacokinetics and ingredient forms before deciding.",
  },
];

export default function HomePageView({
  products,
  categories,
  articles,
  ingredients,
  authors,
  heroMenuData,
}: HomePageViewProps) {
  const [selectedCountry, setSelectedCountry] = useState(EU_COUNTRIES[0]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full overflow-x-clip">
        {/* ============================================================ */}
        {/* 1. COMPACT EUROPEAN TRUST & ANNOUNCEMENT STRIP               */}
        {/* ============================================================ */}
        <div className="w-full bg-[#14532D] text-white border-b border-[#166534]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-medium">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#84CC16]" />
                European Delivery Coverage
              </span>
              <span className="hidden sm:inline opacity-50">·</span>
              <span className="hidden sm:inline">Third-Party Lab Screened</span>
              <span className="hidden md:inline opacity-50">·</span>
              <span className="hidden md:inline">Dedicated Research Microsites</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="opacity-80 hidden sm:inline">Region:</span>
              <a
                href="#europe-delivery"
                className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold transition-colors"
              >
                <span>{selectedCountry.flag}</span>
                <span>{selectedCountry.name}</span>
                <span className="opacity-75">({selectedCountry.currency})</span>
              </a>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* 2. PREVIOUS SYNCHRONIZED BOTANICAL CAROUSEL HERO SECTION     */}
        {/* ============================================================ */}
        <HeroSection41
          hideHeader
          brandName="Top Supplements Online"
          badgeText="Sports nutrition & lab-verified botanical wellness"
          heading="Buy Supplements Online in Europe"
          description="Discover sports nutrition, chelated minerals, peptides, and clean botanical supplements backed by transparent specifications and isolated research dossiers."
          primaryCtaLabel="Shop Supplements"
          secondaryCtaLabel="Explore Categories"
          primaryCtaHref="/products"
          secondaryCtaHref="#categories"
          menudata={heroMenuData}
          searchSlot={
            <div className="space-y-4">
              <form action="/products" method="GET" className="relative flex items-center">
                <Search className="absolute left-4 h-4 w-4 text-[#9CA3AF]" />
                <input
                  type="text"
                  name="search"
                  placeholder="Search magnesium, marine collagen, vitamins..."
                  className="w-full rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] pl-11 pr-28 py-3 text-xs sm:text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none shadow-xs"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 rounded-full bg-[#111827] hover:bg-[#1F2937] text-white dark:bg-white dark:text-[#111827] px-4 py-2 text-xs font-semibold transition-all cursor-pointer"
                >
                  Explore
                </button>
              </form>

              {categories.length > 0 && (
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs">
                  <span className="text-[#6B7280] dark:text-[#9CA3AF] font-medium">
                    Goals:
                  </span>
                  {categories.slice(0, 5).map((c) => (
                    <Link
                      key={c.id}
                      href={`/products?category=${c.slug}`}
                      className="px-3 py-1 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-all font-medium"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          }
        />

        {/* ============================================================ */}
        {/* 3. VERIFIED TRUST INDICATORS BAR                             */}
        {/* ============================================================ */}
        <section
          aria-label="Storefront guarantees"
          className="bg-[#F8FAFC] dark:bg-[#121214] border-b border-[#E2E8F0] dark:border-[#27272A]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {[
                {
                  icon: Truck,
                  title: "European Coverage",
                  desc: "Regional dossiers across key EU markets",
                },
                {
                  icon: ShieldCheck,
                  title: "Lab Assay Verified",
                  desc: "cGMP 21 CFR 111 quality controls",
                },
                {
                  icon: Lock,
                  title: "Privacy-First Security",
                  desc: "GDPR rights & zero third-party ad bloat",
                },
                {
                  icon: Headphones,
                  title: "Clinical Support",
                  desc: "Direct COA & advisory desk access",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14532D]/10 dark:bg-[#84CC16]/15 text-[#14532D] dark:text-[#84CC16]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                        {item.title}
                      </p>
                      <p className="text-[11px] sm:text-xs text-[#64748B] dark:text-[#A1A1AA] leading-snug">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. SHOP SUPPLEMENTS BY CATEGORY                              */}
        {/* ============================================================ */}
        <section
          id="categories"
          className="scroll-mt-20 py-14 sm:py-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                Shop Supplements by Category
              </h2>
              <p className="text-sm text-[#64748B] dark:text-[#A1A1AA]">
                Explore active formulations grouped by nutritional function and clean ingredient class.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#14532D] dark:text-[#84CC16] hover:underline shrink-0"
            >
              <span>Browse all categories</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="group rounded-2xl border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 flex flex-col justify-between gap-5 hover:border-[#14532D]/40 dark:hover:border-[#84CC16]/40 hover:shadow-sm transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8FAFC] dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] text-[#14532D] dark:text-[#84CC16]">
                      <Leaf className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-[#F8FAFC] dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] px-2.5 py-0.5 text-[11px] font-semibold text-[#64748B] dark:text-[#A1A1AA] tabular-nums">
                      {cat.count} {cat.count === 1 ? "formula" : "formulas"}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                    {cat.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#A1A1AA] leading-relaxed">
                    {cat.description ||
                      `Explore assayed ${cat.name.toLowerCase()} supplements with transparent dosage specifications.`}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#27272A] flex items-center justify-between text-xs font-semibold text-[#14532D] dark:text-[#84CC16]">
                  <span>View {cat.name}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 5. BEST SELLING SUPPLEMENTS                                  */}
        {/* ============================================================ */}
        <section className="py-14 sm:py-20 border-t border-[#E2E8F0] dark:border-[#27272A] bg-[#F8FAFC] dark:bg-[#121214]/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2 max-w-2xl">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                  Best Selling Supplements
                </h2>
                <p className="text-sm text-[#64748B] dark:text-[#A1A1AA]">
                  Live laboratory-verified formulations—each linked directly to its Supplement Facts specification and microsite.
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#14532D] dark:text-[#84CC16] hover:underline shrink-0"
              >
                <span>Open full catalog</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {products.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#E2E8F0] dark:border-[#27272A] p-14 text-center text-sm text-[#64748B]">
                Live supplement formulations will appear here once published.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
                {products.map((product) => {
                  const isCordyceps = product.subdomain === "cordyceps" || product.slug === "wild-cordyceps";
                  const tags = [
                    product.categoryName || "Botanical",
                    isCordyceps ? "Non-EU Only" : product.latestVersion ? `v${product.latestVersion}` : "Verified",
                  ].filter(Boolean);

                  return (
                    <NotchedShowcaseCard
                      key={product.id}
                      href={`/products/${product.slug}`}
                      title={product.name}
                      description={product.description}
                      imageUrl={product.imageUrl}
                      topBadge={product.updatedAtYear}
                      tags={tags}
                      fallbackKind="package"
                      liveSite={{
                        href: `/s/${product.subdomain}`,
                        label: getSubdomainHost(product.subdomain),
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 6. SHOP SUPPLEMENTS BY FITNESS GOAL                          */}
        {/* ============================================================ */}
        <section className="py-14 sm:py-20 border-t border-[#E2E8F0] dark:border-[#27272A] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-10">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Shop Supplements by Fitness Goal
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#A1A1AA]">
              Explore targeted nutritional categories structured around daily recovery, training consistency, and mineral balance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FITNESS_GOALS.map((goal) => (
              <Link
                key={goal.title}
                href={`/products?search=${encodeURIComponent(goal.query)}`}
                className="group rounded-2xl border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 flex flex-col justify-between gap-6 hover:border-[#14532D]/40 dark:hover:border-[#84CC16]/40 transition-colors"
              >
                <div className="space-y-3">
                  <span className="inline-block rounded-full bg-[#14532D]/10 dark:bg-[#84CC16]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#14532D] dark:text-[#84CC16]">
                    {goal.badge}
                  </span>
                  <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                    {goal.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#A1A1AA] leading-relaxed">
                    {goal.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] dark:text-[#84CC16] group-hover:underline">
                  <span>Find formulas</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 7. ACTIVE INGREDIENT MONOGRAPHS & BENTO SHOWCASE             */}
        {/* ============================================================ */}
        {ingredients.length > 0 && (
          <section className="py-14 sm:py-20 border-t border-[#E2E8F0] dark:border-[#27272A] bg-[#F8FAFC] dark:bg-[#121214]/40">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div className="space-y-2 max-w-2xl">
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                    Verified Ingredient Monographs
                  </h2>
                  <p className="text-sm text-[#64748B] dark:text-[#A1A1AA]">
                    Deep-dive specifications on chelation ratios, standardized botanical extracts, and purity assays.
                  </p>
                </div>
                <Link
                  href="/ingredients"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#14532D] dark:text-[#84CC16] hover:underline shrink-0"
                >
                  <span>All ingredient profiles</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {ingredients.slice(0, 3).map((ing, i) => (
                  <Link
                    key={ing.id}
                    href={`/ingredients/${ing.slug}`}
                    className={`group rounded-3xl border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 flex flex-col justify-between gap-5 hover:border-[#14532D]/40 dark:hover:border-[#84CC16]/40 transition-colors ${
                      i === 0 ? "md:col-span-1" : ""
                    }`}
                  >
                    <div className="space-y-3">
                      {ing.imageUrl && (
                        <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#F1F5F9] dark:bg-[#18181B]">
                          <img
                            src={ing.imageUrl}
                            alt={ing.title}
                            className="h-full w-full object-cover group-hover:scale-103 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <span className="inline-block text-[11px] font-semibold text-[#14532D] dark:text-[#84CC16]">
                        {ing.category || "Ingredient Dossier"}
                      </span>
                      <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                        {ing.title}
                      </h3>
                      {ing.description && (
                        <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#A1A1AA] line-clamp-2 leading-relaxed">
                          {ing.description}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      <span>Read monograph</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ============================================================ */}
        {/* 8. WHY CHOOSE TOP SUPPLEMENTS ONLINE                         */}
        {/* ============================================================ */}
        <section className="py-14 sm:py-20 border-t border-[#E2E8F0] dark:border-[#27272A] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-10">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Why Choose Top Supplements Online?
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#A1A1AA]">
              Built on clear ingredient disclosure, cGMP quality standards, and honest European regulatory discipline.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: ShieldCheck,
                title: "Verified Batch Quality",
                text: "Independent third-party testing for heavy metals, contaminants, and active standardized content.",
              },
              {
                icon: Layers,
                title: "Zero Synthetic Fillers",
                text: "Formulated without magnesium stearate, silicon dioxide, titanium dioxide, or artificial colorants.",
              },
              {
                icon: Globe,
                title: "Isolated Microsites",
                text: "Every formulation pairs its storefront profile with a fast, distraction-free technical microsite.",
              },
              {
                icon: Award,
                title: "cGMP Facility Standards",
                text: "Manufactured under 21 CFR Part 111 controls with traceable batch documentation on request.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8FAFC] dark:bg-[#121214] p-6 space-y-3"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14532D] text-white dark:bg-[#84CC16] dark:text-[#09090B]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#A1A1AA] leading-relaxed">
                    {card.text}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 9. SUPPLEMENT DELIVERY ACROSS EUROPE (INTERACTIVE PANEL)     */}
        {/* ============================================================ */}
        <section
          id="europe-delivery"
          className="scroll-mt-20 py-14 sm:py-20 border-t border-[#E2E8F0] dark:border-[#27272A] bg-[#F8FAFC] dark:bg-[#121214]/40"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2 mb-10">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                Supplement Delivery Across Europe
              </h2>
              <p className="text-sm text-[#64748B] dark:text-[#A1A1AA]">
                Select a European market to inspect supported terminology, local currency focus, and compliance notes.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {EU_COUNTRIES.map((country) => {
                  const active = selectedCountry.code === country.code;
                  return (
                    <button
                      key={country.code}
                      type="button"
                      onClick={() => setSelectedCountry(country)}
                      className={`min-h-[56px] rounded-2xl border p-3.5 text-left flex items-center gap-3 transition-all cursor-pointer ${
                        active
                          ? "bg-[#14532D] border-[#14532D] text-white dark:bg-[#84CC16] dark:border-[#84CC16] dark:text-[#09090B] shadow-xs"
                          : "bg-white dark:bg-[#121214] border-[#E2E8F0] dark:border-[#27272A] text-[#111827] dark:text-[#F9FAFB] hover:border-[#14532D]/40 dark:hover:border-[#84CC16]/40"
                      }`}
                    >
                      <span className="text-xl leading-none">{country.flag}</span>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold truncate">
                          {country.name}
                        </div>
                        <div
                          className={`text-[10px] truncate ${
                            active
                              ? "text-white/80 dark:text-[#09090B]/75"
                              : "text-[#64748B] dark:text-[#A1A1AA]"
                          }`}
                        >
                          {country.currency}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-5 rounded-3xl border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#27272A] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{selectedCountry.flag}</span>
                    <div>
                      <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                        {selectedCountry.name}
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-[#A1A1AA]">
                        {selectedCountry.language} · {selectedCountry.currency}
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-[#14532D] dark:text-[#84CC16]" />
                </div>

                <div className="space-y-3 text-xs sm:text-sm">
                  <div>
                    <p className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      Regional Search &amp; Product Focus
                    </p>
                    <p className="text-[#64748B] dark:text-[#A1A1AA] mt-0.5 leading-relaxed">
                      {selectedCountry.focus}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      Compliance &amp; Fulfillment Note
                    </p>
                    <p className="text-[#64748B] dark:text-[#A1A1AA] mt-0.5 leading-relaxed">
                      {selectedCountry.note}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    href="/products/magnesium-glycinate"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#14532D] dark:bg-[#84CC16] text-white dark:text-[#09090B] px-4 py-2 text-xs font-semibold"
                  >
                    <span>Explore Magnesium Bisglycinate</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] dark:border-[#27272A] px-4 py-2 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F8FAFC] dark:hover:bg-[#18181B]"
                  >
                    <span>EU Delivery &amp; VAT Inquiry</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 10. EDITORIAL EXPERTS & RESEARCHERS                          */}
        {/* ============================================================ */}
        {authors.length > 0 && (
          <section className="py-14 sm:py-20 border-t border-[#E2E8F0] dark:border-[#27272A] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2 max-w-2xl">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                  Reviewed by Qualified Specialists
                </h2>
                <p className="text-sm text-[#64748B] dark:text-[#A1A1AA]">
                  Verified nutritionists and analytical researchers authoring our product monographs.
                </p>
              </div>
              <Link
                href="/authors"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#14532D] dark:text-[#84CC16] hover:underline shrink-0"
              >
                <span>Meet all researchers</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {authors.map((author) => (
                <Link
                  key={author.id}
                  href={`/authors/${author.slug}`}
                  className="group rounded-3xl border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 flex flex-col justify-between gap-4 hover:border-[#14532D]/40 dark:hover:border-[#84CC16]/40 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl overflow-hidden bg-[#F8FAFC] dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] shrink-0 flex items-center justify-center">
                      {author.avatarUrl ? (
                        <img
                          src={author.avatarUrl}
                          alt={author.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserCheck className="h-5 w-5 text-[#14532D] dark:text-[#84CC16]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] truncate group-hover:underline">
                        {author.name}
                      </h3>
                      {author.expertise && (
                        <p className="text-xs text-[#64748B] dark:text-[#A1A1AA] line-clamp-1">
                          {author.expertise}
                        </p>
                      )}
                    </div>
                  </div>
                  {author.bio && (
                    <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#A1A1AA] line-clamp-3 leading-relaxed">
                      {author.bio}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ============================================================ */}
        {/* 11. SUPPLEMENT GUIDES & NUTRITION TIPS                       */}
        {/* ============================================================ */}
        {articles.length > 0 && (
          <section className="py-14 sm:py-20 border-t border-[#E2E8F0] dark:border-[#27272A] bg-[#F8FAFC] dark:bg-[#121214]/40">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div className="space-y-2 max-w-2xl">
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                    Supplement Guides &amp; Nutrition Tips
                  </h2>
                  <p className="text-sm text-[#64748B] dark:text-[#A1A1AA]">
                    Evidence-led buying guides, chelation comparisons, and daily dosing breakdowns.
                  </p>
                </div>
                <Link
                  href="/articles"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#14532D] dark:text-[#84CC16] hover:underline shrink-0"
                >
                  <span>Browse all guides</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
                {articles.map((article) => (
                  <NotchedShowcaseCard
                    key={article.id}
                    href={`/articles/${article.slug}`}
                    title={article.title}
                    description={article.description}
                    imageUrl={article.imageUrl}
                    topBadge={article.updatedAtYear}
                    tags={[
                      article.category || "Guide",
                      article.readTime,
                      ...(article.authorName ? [article.authorName] : []),
                    ]}
                    fallbackKind="book"
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ============================================================ */}
        {/* 12. HOMEPAGE EUROPEAN SEO CONTENT SECTION                    */}
        {/* ============================================================ */}
        <section className="py-14 sm:py-20 border-t border-[#E2E8F0] dark:border-[#27272A] mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Your Online Supplement Store in Europe
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#64748B] dark:text-[#A1A1AA] leading-relaxed">
              <div className="space-y-4">
                <p>
                  Finding reliable, lab-verified supplements online in Europe begins with full visibility into ingredient identity, standardized extract ratios, and independent purity controls. Top Supplements Online pairs targeted nutritional formulas with dedicated specification dossiers so consumers and practitioners can verify composition before ordering.
                </p>
                <p>
                  Our catalog highlights clean chelated minerals such as{" "}
                  <Link href="/products/magnesium-glycinate" className="font-semibold text-[#14532D] dark:text-[#84CC16] hover:underline">
                    Liposomal Magnesium Glycinate
                  </Link>{" "}
                  for normal muscle and nervous-system function, alongside{" "}
                  <Link href="/products/marine-collagen" className="font-semibold text-[#14532D] dark:text-[#84CC16] hover:underline">
                    Pure Marine Collagen Peptides
                  </Link>{" "}
                  enriched with Vitamin C for normal collagen formation.
                </p>
              </div>
              <div className="space-y-4">
                <p>
                  Every production lot adheres to strict cGMP quality controls without synthetic binders, titanium dioxide, or artificial fillers. Independent screening certificates (COAs) and detailed{" "}
                  <Link href="/ingredients" className="font-semibold text-[#14532D] dark:text-[#84CC16] hover:underline">
                    botanical ingredient monographs
                  </Link>{" "}
                  are readily accessible across desktop and mobile.
                </p>
                <p>
                  Whether you are comparing chelate bioavailability in our{" "}
                  <Link href="/articles" className="font-semibold text-[#14532D] dark:text-[#84CC16] hover:underline">
                    supplement guides
                  </Link>{" "}
                  or requesting regional European shipping &amp; wholesale documentation through{" "}
                  <Link href="/contact" className="font-semibold text-[#14532D] dark:text-[#84CC16] hover:underline">
                    our advisory team
                  </Link>
                  , every claim is grounded in transparent documentation.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 13. FREQUENTLY ASKED QUESTIONS (ACCESSIBLE ACCORDION)        */}
        {/* ============================================================ */}
        <section className="py-14 sm:py-20 border-t border-[#E2E8F0] dark:border-[#27272A] bg-[#F8FAFC] dark:bg-[#121214]/40">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-2 mb-10">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-[#64748B] dark:text-[#A1A1AA]">
                Clear answers regarding supplement authenticity, European availability, COA verification, and ordering.
              </p>
            </div>

            <div className="divide-y divide-[#E2E8F0] dark:divide-[#27272A] rounded-3xl border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-hidden">
              {HOME_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left hover:bg-[#F8FAFC] dark:hover:bg-[#18181B] transition-colors cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-semibold text-[#111827] dark:text-[#F9FAFB]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-300 ${
                          isOpen ? "rotate-180 text-[#14532D] dark:text-[#84CC16]" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: EXPO }}
                          className="overflow-hidden"
                        >
                          <p className="px-6 pb-5 text-sm text-[#64748B] dark:text-[#A1A1AA] leading-relaxed">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
