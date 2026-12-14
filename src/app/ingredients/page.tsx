import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CurvedArticleHero, {
  type CurvedHeroArticleItem,
} from "@/components/articles/CurvedArticleHero";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { formatDate } from "@/lib/utils";
import { estimateReadTime } from "@/lib/articles";
import { FlaskConical, Search } from "lucide-react";

export const metadata = {
  title: "Active Ingredients & Botanical Monographs — SiteNest Botanicals",
  description:
    "Explore bioactive compounds, standardized extracts, chelated minerals, and safety assays documented on SiteNest Botanicals.",
};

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

  const ingredients = await prisma.ingredient.findMany({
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
  });

  const allPublished = await prisma.ingredient.findMany({
    where: { published: true },
    select: { category: true },
  });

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

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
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

            {/* Ingredients Catalog Cards (using Featured Image) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ingredients.map((item) => (
                <Link
                  key={item.id}
                  href={`/ingredients/${item.slug}`}
                  className="group rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 flex flex-col justify-between hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] transition-all shadow-xs"
                >
                  <div className="space-y-4">
                    <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A]">
                      {item.coverImage || item.heroImage ? (
                        <img
                          src={item.coverImage || item.heroImage || ""}
                          alt={item.title}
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
                        {item.category || "Active Botanicals"}
                      </span>
                      <span>{item.readTime || estimateReadTime(item.content)}</span>
                    </div>

                    <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB] leading-snug group-hover:underline underline-offset-4">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA] line-clamp-3 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                    <span>Updated {formatDate(item.updatedAt)}</span>
                    <span className="font-semibold text-[#111827] dark:text-white">
                      View profile
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
