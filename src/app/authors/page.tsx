import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { normalizeSocialLinks } from "@/lib/seo";
import { SITE_URL } from "@/lib/domain";
import { estimateReadTime } from "@/lib/articles";
import { formatDate } from "@/lib/utils";
import { SeoFaqAccordion } from "@/components/seo/SeoFaqAccordion";
import {
  EditorialPolicyBanner,
  RelatedContentSection,
} from "@/components/seo/BottomSeoSections";
import {
  GlassmorphismProfileCard,
  type SocialIconName,
  type SocialLink,
} from "@/components/ui/profile-card-1";
import { Users } from "lucide-react";

export const metadata = {
  title: "Authors & Clinical Reviewers — Top Supplements Online",
  description:
    "Meet our nutritional biochemists, formulation researchers, and editorial reviewers behind every monograph on Top Supplements Online.",
  alternates: {
    canonical: "/authors",
  },
};

export default async function AuthorsDirectoryPage() {
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  const [authors, latestArticles, latestIngredients] = await Promise.all([
    prisma.author.findMany({
      include: {
        _count: {
          select: {
            articles: { where: { published: true } },
            ingredients: { where: { published: true } },
          },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.article.findMany({
      where: { published: true },
      take: 3,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.ingredient.findMany({
      where: { published: true },
      take: 3,
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const authorsJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Authors & Clinical Reviewers",
      url: `${SITE_URL}/authors`,
      description:
        "Meet the nutritional biochemists, analytical researchers, and editorial contributors behind Top Supplements Online.",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Authors", item: `${SITE_URL}/authors` },
      ],
    },
  ];

  const authorsFaqs = [
    {
      question: "What qualifications do Top Supplements Online contributors hold?",
      answer:
        "Authors and reviewers publish transparently with verified academic credentials, specialized areas of biochemical or formulation expertise, direct contact emails, and links to all monographs they maintain.",
    },
    {
      question: "How is editorial independence maintained across monographs?",
      answer:
        "Contributors review extraction protocols, active assays, and safety boundaries factually without relying on unverified ratings or unauthorized medical marketing language.",
    },
    {
      question: "How can clinicians or researchers contact an editorial author?",
      answer:
        "Each author profile lists a direct email address alongside linked articles, ingredient dossiers, and our central advisory desk on /contact.",
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(authorsJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        <div className="border-b border-[#E5E7EB] dark:border-[#27272A] pb-8 space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] px-3.5 py-1 text-xs font-semibold text-[#4B5563] dark:text-[#D4D4D8]">
            <Users className="h-3.5 w-3.5 text-[#10B981]" />
            <span>Scientific &amp; Editorial Board</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            Research Authors &amp; Experts
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Every monograph and formulation analysis on Top Supplements Online is authored and reviewed by specialists in biochemistry, pharmacognosy, and clinical nutrition.
          </p>
        </div>

        {authors.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-16 text-center space-y-3">
            <Users className="h-10 w-10 text-[#9CA3AF] mx-auto" />
            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              No author profiles published yet
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">
              Check back soon for contributor biographies and research credentials.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
            {authors.map((author) => {
              const socials = normalizeSocialLinks(author.socialLinks);
              const expertiseList = (author.expertise || "")
                .split(/[,;|]/)
                .map((s) => s.trim())
                .filter(Boolean);

              const socialItems: SocialLink[] = [
                ...(author.email
                  ? [
                      {
                        id: "mail",
                        icon: "mail" as SocialIconName,
                        label: author.email,
                        href: `mailto:${author.email}`,
                      },
                    ]
                  : []),
                ...Object.entries(socials).map(([platform, url]) => ({
                  id: platform,
                  icon: platform as SocialIconName,
                  label: platform.charAt(0).toUpperCase() + platform.slice(1),
                  href: url,
                })),
              ];

              const totalPublications =
                author._count.articles + author._count.ingredients;

              return (
                <GlassmorphismProfileCard
                  key={author.id}
                  avatarUrl={author.avatarUrl}
                  name={author.name}
                  title={expertiseList[0] || "Research Contributor"}
                  tags={expertiseList.slice(1)}
                  bio={
                    author.bio ||
                    "Clinical nutrition specialist contributing peer-reviewed formulation dossiers and ingredient research."
                  }
                  socialLinks={socialItems}
                  metaText={
                    totalPublications === 0
                      ? "Editorial contributor"
                      : `${author._count.articles} ${
                          author._count.articles === 1 ? "article" : "articles"
                        }${
                          author._count.ingredients > 0
                            ? ` · ${author._count.ingredients} ${
                                author._count.ingredients === 1
                                  ? "ingredient"
                                  : "ingredients"
                              }`
                            : ""
                        }`
                  }
                  profileHref={`/authors/${author.slug}`}
                  actionButton={{
                    text: "View Profile",
                    href: `/authors/${author.slug}`,
                  }}
                />
              );
            })}
          </div>
        )}

        {/* Bottom Authors Directory Editorial Authority & Cross-Links */}
        <div className="pt-12 border-t border-[#E5E7EB] dark:border-[#27272A] space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-2.5">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                Credential Verification
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                Every contributor lists transparent academic focus areas, direct editorial contact addresses, and attributed research guides—never anonymous AI copy.
              </p>
            </div>
            <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-2.5">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                Review &amp; Fact-Checking
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                Content undergoes periodic review for NRV accuracy, extraction chemistry consistency, and EU Regulation 1924/2006 / Novel Food alignment.
              </p>
            </div>
            <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-2.5">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                Connected Monographs
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                Clicking any contributor opens their complete dossier of published articles, ingredient monographs, and updated dates.
              </p>
            </div>
          </div>

          <SeoFaqAccordion
            heading="Editorial Board & Review FAQs"
            items={authorsFaqs}
          />

          <RelatedContentSection
            heading="Latest Articles by Our Team"
            viewAllHref="/articles"
            viewAllLabel="Browse articles"
            kind="article"
            items={latestArticles.map((art) => ({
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
            heading="Latest Ingredient Monographs"
            viewAllHref="/ingredients"
            viewAllLabel="All ingredients"
            kind="ingredient"
            items={latestIngredients.map((ing) => ({
              id: ing.id,
              title: ing.title,
              href: `/ingredients/${ing.slug}`,
              description: ing.description,
              badge: ing.category || "Ingredient",
              meta: ing.readTime || estimateReadTime(ing.content),
              imageUrl: ing.coverImage || ing.heroImage,
            }))}
          />

          <EditorialPolicyBanner
            updatedAtLabel={formatDate(authors[0]?.updatedAt || new Date())}
            reviewerName={authors[0]?.name}
            reviewerSlug={authors[0]?.slug}
            reviewerExpertise={authors[0]?.expertise}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
