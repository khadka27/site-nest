import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { estimateReadTime } from "@/lib/articles";
import { buildAuthorJsonLd, normalizeSocialLinks } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import {
  ArrowLeft,
  Mail,
  Award,
  ArrowUpRight,
  BookOpen,
  Clock,
  Calendar,
  FlaskConical,
  ShieldCheck,
} from "lucide-react";
import { EditorialPolicyBanner } from "@/components/seo/BottomSeoSections";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const author = await prisma.author.findUnique({ where: { slug } });

  if (!author) {
    return { title: "Author Not Found — Top Supplements Online" };
  }

  return {
    title: `${author.name} — Research Author | Top Supplements Online`,
    description:
      author.bio ||
      `${author.name}${author.expertise ? ` — Expert in ${author.expertise}` : ""} on Top Supplements Online.`,
    alternates: {
      canonical: `/authors/${author.slug}`,
    },
  };
}

export default async function AuthorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  const { slug } = await params;
  const author = await prisma.author.findUnique({
    where: { slug },
    include: {
      articles: {
        where: { published: true },
        orderBy: { updatedAt: "desc" },
      },
      ingredients: {
        where: { published: true },
        orderBy: { updatedAt: "desc" },
      },
    },
  });

  if (!author) {
    notFound();
  }

  const socials = normalizeSocialLinks(author.socialLinks);
  const expertiseList = (author.expertise || "")
    .split(/[,;|]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const jsonLd = buildAuthorJsonLd(author);

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Structured Data: ProfilePage + Person JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />

        <div>
          <Link
            href="/authors"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All authors
          </Link>
        </div>

        {/* Author Profile Hero Card */}
        <section className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 sm:p-10">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-3xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] flex items-center justify-center shrink-0 shadow-xs">
              {author.avatarUrl ? (
                <img
                  src={author.avatarUrl}
                  alt={author.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-3xl font-bold text-[#6B7280]">
                  {author.name.slice(0, 1).toUpperCase()}
                </span>
              )}
            </div>

            <div className="flex-1 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                    {author.name}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                    <a
                      href={`mailto:${author.email}`}
                      className="inline-flex items-center gap-1.5 font-medium text-[#111827] dark:text-[#F9FAFB] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#10B981]" />
                      {author.email}
                    </a>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      Updated {formatDate(author.updatedAt)}
                    </span>
                  </div>
                </div>
              </div>

              {expertiseList.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA] flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-[#10B981]" />
                    Expert in
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {expertiseList.map((area) => (
                      <span
                        key={area}
                        className="px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] text-[#111827] dark:text-[#F9FAFB]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {author.bio && (
                <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#D4D4D8] leading-relaxed max-w-3xl">
                  {author.bio}
                </p>
              )}

              {Object.keys(socials).length > 0 && (
                <div className="pt-2 flex flex-wrap items-center gap-2">
                  {Object.entries(socials).map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3.5 py-1.5 text-xs font-semibold capitalize text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors"
                    >
                      {platform}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Authored Research Articles */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#27272A] pb-4">
            <h2 className="text-xl font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#10B981]" />
              Published Research by {author.name}
            </h2>
            <span className="font-mono text-xs text-[#6B7280] dark:text-[#A1A1AA]">
              {author.articles.length}{" "}
              {author.articles.length === 1 ? "article" : "articles"}
            </span>
          </div>

          {author.articles.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-12 text-center text-sm text-[#6B7280] dark:text-[#A1A1AA]">
              No published articles attributed to {author.name} yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {author.articles.map((article) => (
                <Link
                  key={article.id}
                  href={`/articles/${article.slug}`}
                  className="group rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 flex flex-col justify-between hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] transition-all shadow-xs"
                >
                  <div className="space-y-4">
                    <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A]">
                      {article.coverImage || article.heroImage ? (
                        <img
                          src={article.coverImage || article.heroImage || ""}
                          alt={article.title}
                          className="h-full w-full object-cover group-hover:scale-103 transition-transform duration-300"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-[#9CA3AF]">
                          <BookOpen className="h-10 w-10 opacity-40" />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                      <span className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                        {article.category || "Research"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {article.readTime || estimateReadTime(article.content)}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB] leading-snug group-hover:underline underline-offset-4">
                      {article.title}
                    </h3>

                    {article.description && (
                      <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA] line-clamp-3 leading-relaxed">
                        {article.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                    <span>Updated {formatDate(article.updatedAt)}</span>
                    <span className="font-semibold text-[#111827] dark:text-white">
                      Read guide
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Authored Ingredient Monographs */}
        {author.ingredients.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#27272A] pb-4">
              <h2 className="text-xl font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-[#14532D] dark:text-[#84CC16]" />
                Ingredient Monographs by {author.name}
              </h2>
              <span className="font-mono text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                {author.ingredients.length}{" "}
                {author.ingredients.length === 1 ? "monograph" : "monographs"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {author.ingredients.map((ing) => (
                <Link
                  key={ing.id}
                  href={`/ingredients/${ing.slug}`}
                  className="group rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 flex flex-col justify-between hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] transition-all shadow-xs"
                >
                  <div className="space-y-4">
                    <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A]">
                      {ing.coverImage || ing.heroImage ? (
                        <img
                          src={ing.coverImage || ing.heroImage || ""}
                          alt={ing.title}
                          className="h-full w-full object-cover group-hover:scale-103 transition-transform duration-300"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-[#9CA3AF]">
                          <FlaskConical className="h-10 w-10 opacity-40" />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                      <span className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                        {ing.category || "Ingredient Monograph"}
                      </span>
                      <span>{ing.readTime || estimateReadTime(ing.content)}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB] leading-snug group-hover:underline underline-offset-4">
                      {ing.title}
                    </h3>
                    {ing.description && (
                      <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA] line-clamp-3 leading-relaxed">
                        {ing.description}
                      </p>
                    )}
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                    <span>Updated {formatDate(ing.updatedAt)}</span>
                    <span className="font-semibold text-[#111827] dark:text-white">
                      Explore monograph
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Author Editorial Responsibilities & Review Methodology */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 sm:p-7 space-y-3">
            <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#14532D] dark:text-[#84CC16]" />
              Editorial Responsibilities
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
              Contributors on Top Supplements Online author formulation breakdowns, verify botanical standardization methods against assay specifications, and ensure educational mechanisms remain clearly separated from commercial health claims.
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 sm:p-7 space-y-3">
            <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
              Content Review Methodology
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
              Published guides undergo periodic updates when nutrient reference values (NRVs), analytical extraction protocols, or European Novel Food status notices evolve. Reach editorial inquiries at{" "}
              <a
                href={`mailto:${author.email}`}
                className="font-semibold text-[#111827] dark:text-white underline underline-offset-2"
              >
                {author.email}
              </a>
              .
            </p>
          </div>
        </section>

        <EditorialPolicyBanner
          updatedAtLabel={formatDate(author.updatedAt)}
          reviewerName={author.name}
          reviewerSlug={author.slug}
          reviewerExpertise={author.expertise}
        />
      </main>

      <Footer />
    </div>
  );
}
