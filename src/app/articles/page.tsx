import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { formatDate } from "@/lib/utils";
import { estimateReadTime } from "@/lib/articles";
import { BookOpen, Clock, Search } from "lucide-react";

export const metadata = {
  title: "Botanical Research Journal & Articles — SiteNest Botanicals",
  description:
    "Clinical monographs, bioavailability guides, and formulation notes covering active botanicals and longevity nutrition.",
};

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

  const articles = await prisma.article.findMany({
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
    },
    orderBy: { updatedAt: "desc" },
  });

  const allPublished = await prisma.article.findMany({
    where: { published: true },
    select: { category: true },
  });

  const categories = Array.from(
    new Set(allPublished.map((a) => a.category).filter(Boolean) as string[])
  );

  const featured = articles[0];
  const rest = articles.slice(1);

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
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
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                !category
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
            {/* Featured Lead Article */}
            {featured && (
              <Link
                href={`/articles/${featured.slug}`}
                className="group grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-5 sm:p-8 hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] transition-all items-center"
              >
                <div className="lg:col-span-6 aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A]">
                  {featured.coverImage || featured.heroImage ? (
                    <img
                      src={featured.coverImage || featured.heroImage || ""}
                      alt={featured.title}
                      className="h-full w-full object-cover group-hover:scale-103 transition-transform duration-300"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-[#9CA3AF]">
                      <BookOpen className="h-12 w-12 opacity-40" />
                    </div>
                  )}
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    {featured.category && (
                      <span className="px-3 py-1 rounded-full bg-white dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] font-semibold text-[#111827] dark:text-[#F9FAFB]">
                        {featured.category}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[#6B7280] dark:text-[#A1A1AA]">
                      <Clock className="h-3.5 w-3.5" />
                      {featured.readTime || estimateReadTime(featured.content)}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB] group-hover:underline decoration-2 underline-offset-4">
                    {featured.title}
                  </h2>

                  {featured.description && (
                    <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed line-clamp-3">
                      {featured.description}
                    </p>
                  )}

                  <div className="pt-2 flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                    <span>Updated {formatDate(featured.updatedAt)}</span>
                    <span className="inline-flex items-center rounded-full bg-[#111827] dark:bg-white text-white dark:text-[#111827] px-4 py-1.5 font-semibold">
                      Read article
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Remaining Articles Grid */}
            {rest.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map((article) => (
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
                        <span>{article.readTime || estimateReadTime(article.content)}</span>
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
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
